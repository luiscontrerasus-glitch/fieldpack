import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { curricula, lessons, originalCount, scoreLesson } from '../site/lessons.mjs';
import { bytes, packetHTML } from '../site/packet.mjs';
import { createSolver } from '../site/solver.mjs';

// Fixed budgets span shell-only to complete packets with the interactive progress reader.
const budgets = Array.from({ length: 31 }, (_, index) => 4000 + index * 500);
// Reproduce the published benchmark using its 4,197-byte shared reader.
// The current reader adds the same fixed shell cost to every packet.
const readerDelta = bytes(packetHTML([])) - 4197;
const rows = [];
const catalog = [
  ['original-14', { ...curricula.algebra, lessons: lessons.slice(0, originalCount) }],
  ['branched-19', curricula.algebra],
  ['proportion-10', curricula.proportion],
];

function legalSubsets(curriculum) {
  const bits = new Map(curriculum.map(({ id }, index) => [id, 1 << index]));
  const checks = curriculum.map(({ id, prerequisites }) => [bits.get(id), prerequisites.map((item) => bits.get(item))]);
  const valid = [];
  // Independent oracle checks every subset against direct dependencies and serializes the whole file.
  for (let mask = 0; mask < 2 ** curriculum.length; mask += 1) {
    if (!checks.every(([bit, required]) => !(mask & bit) || required.every((need) => mask & need))) continue;
    valid.push(curriculum.filter(({ id }) => mask & bits.get(id)));
  }
  return valid;
}

for (const [name, { lessons: curriculum, title, goals, targets }] of catalog) {
  const solver = createSolver(curriculum, title);
  const valid = legalSubsets(curriculum).map((selected) => ({ selected, size: bytes(packetHTML(selected, title)) }));
  assert.equal(bytes(packetHTML(curriculum, title)), solver.fullSize);
  console.log(`${name}: ${valid.length} legal subsets; full file ${solver.fullSize} bytes`);

  for (const multiplier of [3, 1]) {
    const profiles = multiplier === 3 ? Object.keys(goals) : ['balanced'];
    const cases = [...profiles.map((goal) => [goal, '']), ...Object.entries(targets).map(([goal, id]) => [multiplier === 3 ? goal : 'balanced', id])];
    for (const [goal, target] of cases) {
      const possible = curriculum.reduce((sum, lesson) => sum + scoreLesson(lesson, goal, multiplier), 0);
      const oracle = valid.filter(({ selected }) => !target || selected.some(({ id }) => id === target)).map((result) => ({ ...result,
        score: result.selected.reduce((sum, lesson) => sum + scoreLesson(lesson, goal, multiplier), 0),
      })).sort((a, b) => b.score - a.score || a.size - b.size);
      const boundary = oracle.reduce((value, result) => Math.min(value, result.size), Infinity);
      assert.equal(solver.optimize(boundary - 1, goal, target, multiplier), null);
      assert.equal(solver.optimize(boundary, goal, target, multiplier).size, boundary);
      for (const originalBudget of budgets) {
        const budget = originalBudget + readerDelta;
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
          assert.equal(bytes(packetHTML(result.selected, title)), result.size);
          assert.ok(result.size <= budget && result.score <= exact.score);
        }
        assert.ok(!exact || alternatives[1].score >= alternatives[0].score);
        rows.push([name, multiplier, goal, target, originalBudget, possible, exact && exact.size - readerDelta, exact?.selected.length, exact?.score, ...alternatives.map((result) => result?.score)]);
      }
    }
  }
}

const header = 'curriculum,goal_multiplier,goal,required_lesson,budget_bytes,possible_points,export_bytes,lessons,exact_points,greedy_points,multistart_points,syllabus_points';
if (process.argv.includes('--write')) await writeFile(new URL('../submission/evaluation.csv', import.meta.url), [header, ...rows.map((row) => row.join(','))].join('\n') + '\n');

for (const [name] of catalog) {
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

// Independently combine legal subsets of the two disconnected units.
const scaleTitle = 'Combined curriculum';
const algebra = legalSubsets(curricula.algebra.lessons);
const proportion = legalSubsets(curricula.proportion.lessons);
const combined = createSolver([...curricula.algebra.lessons, ...curricula.proportion.lessons], scaleTitle);
const scaleBudgets = Array.from({ length: 27 }, (_, index) => 4000 + index * 1000);
const scaleRows = [];
for (const [goal, target] of [['balanced', ''], ['systems', 'plans'], ['applied', 'compare-sale']]) {
  const reference = [];
  for (const left of algebra) for (const right of proportion) {
    const selected = [...left, ...right];
    if (target && !selected.some(({ id }) => id === target)) continue;
    reference.push({ size: bytes(packetHTML(selected, scaleTitle)),
      score: selected.reduce((sum, item) => sum + scoreLesson(item, goal), 0) });
  }
  reference.sort((a, b) => b.score - a.score || a.size - b.size);
  const { transitions, peakStates } = combined.searchStats(goal, target);
  for (const originalBudget of scaleBudgets) {
    const budget = originalBudget + readerDelta;
    const expected = reference.find(({ size }) => size <= budget);
    const actual = combined.optimize(budget, goal, target);
    assert.equal(actual?.score, expected?.score);
    assert.equal(actual?.size, expected?.size);
    scaleRows.push([goal, target, originalBudget, reference.length, transitions, peakStates, actual && actual.size - readerDelta, actual?.score]);
  }
  console.log([goal, reference.length + ' legal subsets', transitions + ' DP transitions', peakStates + ' peak retained states'].join(' · '));
}
if (process.argv.includes('--write')) {
  const scaleHeader = 'goal,required_lesson,budget_bytes,legal_subsets,dp_transitions,dp_peak_retained_states,exact_bytes,exact_points';
  await writeFile(new URL('../submission/scaling.csv', import.meta.url), [scaleHeader, ...scaleRows.map((row) => row.join(','))].join('\n') + '\n');
}
