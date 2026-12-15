import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { goals, scoreLesson } from '../site/lessons.mjs';
import { bytes, overhead, packetHTML } from '../site/packet.mjs';
import { fullSize, greedy, items, optimize, syllabusOrder } from '../site/solver.mjs';

// Independent oracle walks every bitmask and checks the direct prerequisites.
const valid = [];
for (let mask = 0; mask < 2 ** items.length; mask += 1) {
  const selected = items.filter((_, index) => mask & (1 << index));
  const ids = new Set(selected.map(({ id }) => id));
  if (selected.every(({ prerequisites }) => prerequisites.every((id) => ids.has(id)))) {
    valid.push({ selected, size: bytes(packetHTML(selected)) });
  }
}

const max = Math.ceil(fullSize / 250) * 250;
const budgets = Array.from({ length: (max - 3000) / 250 + 1 }, (_, index) => 3000 + index * 250);
const rows = [];
for (const goal of Object.keys(goals)) {
  assert.equal(optimize(overhead - 1, goal), null);
  assert.equal(optimize(overhead, goal).selected.length, 0);
  const results = valid.map((packet) => ({
    size: packet.size, score: packet.selected.reduce((sum, lesson) => sum + scoreLesson(lesson, goal), 0),
  }));
  const writeAt = new Set(budgets);
  let previous = 0;
  for (let budget = overhead; budget <= max; budget += 1) {
    const exact = optimize(budget, goal);
    const oracle = results.filter(({ size }) => size <= budget).sort((a, b) => b.score - a.score || a.size - b.size)[0];
    assert.equal(exact.score, oracle.score);
    assert.equal(exact.size, oracle.size);
    assert.ok(exact.score >= previous);
    previous = exact.score;
    if (!writeAt.has(budget)) continue;

    const baseline = [greedy(budget, goal), syllabusOrder(budget, goal)];
    for (const result of [exact, ...baseline]) {
      const ids = new Set(result.selected.map(({ id }) => id));
      assert.ok(result.selected.every(({ prerequisites }) => prerequisites.every((id) => ids.has(id))));
      assert.equal(bytes(packetHTML(result.selected)), result.size);
      assert.ok(result.size <= budget && result.score <= exact.score);
    }
    rows.push([goal, budget, exact.size, exact.selected.length, exact.score, ...baseline.map(({ score }) => score)]);
  }
}

const file = new URL('../submission/evaluation.csv', import.meta.url);
if (process.argv.includes('--write')) {
  await writeFile(file, ['goal,budget_bytes,export_bytes,lessons,exact_points,greedy_points,syllabus_points', ...rows.map((row) => row.join(','))].join('\n') + '\n');
}

console.log(`Verified ${valid.length} valid subsets, ${4 * (max - overhead + 1)} oracle comparisons, ${rows.length} baseline scenarios.`);
for (const [label, index] of [['greedy', 5], ['syllabus', 6]]) {
  const gaps = rows.map((row) => row[4] - row[index]);
  console.log(`${label}: exact beat ${gaps.filter((gap) => gap > 0).length}, tied ${gaps.filter((gap) => gap === 0).length}, total point gain ${gaps.reduce((sum, gap) => sum + gap)}, largest gap ${Math.max(...gaps)}.`);
}
console.log(`Full packet: ${fullSize} B.`);
