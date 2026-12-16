import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { goals, lessons, originalCount, scoreLesson, targets } from '../site/lessons.mjs';
import { bytes, packetHTML } from '../site/packet.mjs';
import { createSolver } from '../site/solver.mjs';

// Fixed budgets span short and near-complete packets, in 250-byte increments.
const budgets = Array.from({ length: 35 }, (_, index) => 3500 + index * 250);
const rows = [];
for (const [name, curriculum] of [['original-14', lessons.slice(0, originalCount)], ['branched-19', lessons]]) {
  const solver = createSolver(curriculum);
  const bits = new Map(curriculum.map(({ id }, index) => [id, 1 << index]));
  const checks = curriculum.map(({ id, prerequisites }) => [bits.get(id), prerequisites.map((item) => bits.get(item))]);
  const valid = [];
  // Independent oracle checks every subset against direct dependencies and serializes the whole file.
  for (let mask = 0; mask < 2 ** curriculum.length; mask += 1) {
    if (!checks.every(([bit, required]) => !(mask & bit) || required.every((need) => mask & need))) continue;
    const selected = curriculum.filter(({ id }) => mask & bits.get(id));
    valid.push({ mask, selected, size: bytes(packetHTML(selected)) });
  }
  assert.equal(bytes(packetHTML(curriculum)), solver.fullSize);
  console.log(`${name}: ${valid.length} legal subsets; full file ${solver.fullSize} bytes`);

  for (const multiplier of [3, 1]) {
    const profiles = multiplier === 3 ? Object.keys(goals) : ['balanced'];
    const cases = [...profiles.map((goal) => [goal, '']), ...Object.entries(targets).map(([goal, id]) => [multiplier === 3 ? goal : 'balanced', id])];
    for (const [goal, target] of cases) {
      const possible = curriculum.reduce((sum, lesson) => sum + scoreLesson(lesson, goal, multiplier), 0);
      const oracle = valid.filter(({ mask }) => !target || (mask & bits.get(target))).map((result) => ({ ...result,
        score: result.selected.reduce((sum, lesson) => sum + scoreLesson(lesson, goal, multiplier), 0),
      })).sort((a, b) => b.score - a.score || a.size - b.size);
      const boundary = oracle.reduce((value, result) => Math.min(value, result.size), Infinity);
      assert.equal(solver.optimize(boundary - 1, goal, target, multiplier), null);
      assert.equal(solver.optimize(boundary, goal, target, multiplier).size, boundary);
      for (const budget of budgets) {
        const exact = solver.optimize(budget, goal, target, multiplier);
        const expected = oracle.find(({ size }) => size <= budget);
        assert.equal(exact?.score, expected?.score);
        assert.equal(exact?.size, expected?.size);
        const alternatives = ['greedy', 'multiStart', 'syllabusOrder'].map((key) => solver[key](budget, goal, target, multiplier));
        for (const result of [exact, ...alternatives]) {
          assert.equal(!!result, !!expected);
          if (!result) continue;
          const ids = new Set(result.selected.map(({ id }) => id));
          assert.ok(!target || ids.has(target));
          assert.ok(result.selected.every(({ prerequisites }) => prerequisites.every((id) => ids.has(id))));
          assert.equal(bytes(packetHTML(result.selected)), result.size);
          assert.ok(result.size <= budget && result.score <= exact.score);
        }
        assert.ok(!exact || alternatives[1].score >= alternatives[0].score);
        rows.push([name, multiplier, goal, target, budget, possible, exact?.size, exact?.selected.length, exact?.score, ...alternatives.map((result) => result?.score)]);
      }
    }
  }
}

const header = 'curriculum,goal_multiplier,goal,required_lesson,budget_bytes,possible_points,export_bytes,lessons,exact_points,greedy_points,multistart_points,syllabus_points';
if (process.argv.includes('--write')) await writeFile(new URL('../submission/evaluation.csv', import.meta.url), [header, ...rows.map((row) => row.join(','))].join('\n') + '\n');

for (const name of ['original-14', 'branched-19']) {
  for (const multiplier of [3, 1]) {
    const group = rows.filter((row) => row[0] === name && row[1] === multiplier);
    const feasible = group.filter((row) => row[8] !== undefined);
    console.log(`${name} ${multiplier}x: ${feasible.length}/${group.length} feasible.`);
    for (const [label, index] of [['greedy', 9], ['multi-start', 10], ['syllabus', 11]]) {
      const gaps = feasible.map((row) => (row[8] - row[index]) / row[5] * 100);
      const wins = gaps.filter((gap) => gap > 0).length;
      console.log(`${label}: ${wins} wins, ${gaps.length - wins} ties, mean ${(gaps.reduce((a, b) => a + b, 0) / gaps.length).toFixed(2)} pp, max ${Math.max(...gaps).toFixed(2)} pp, >= 5 pp: ${gaps.filter((gap) => gap >= 5).length}`);
    }
  }
}
console.log(`${rows.length} total benchmark scenarios.`);
