import { lessons, scoreLesson } from './lessons.mjs';
import { bytes, lessonHTML, overhead } from './packet.mjs';

export const items = lessons.map((lesson, index) => {
  const dependencies = lesson.prerequisites.map((id) => {
    const position = lessons.findIndex((candidate) => candidate.id === id);
    if (position < 0 || position >= index) throw new Error(`Invalid prerequisite for ${lesson.id}`);
    return position;
  });
  return { ...lesson, bit: 1 << index, dependencies, size: bytes(lessonHTML(lesson)) };
});

export const fullSize = overhead + items.reduce((sum, item) => sum + item.size, 0);
const closures = [];
for (const item of items) {
  closures.push(item.dependencies.reduce((mask, index) => mask | closures[index], item.bit));
}

function enumerate(index, mask, size, visit) {
  if (index === items.length) {
    visit(mask, size);
    return;
  }
  const item = items[index];
  enumerate(index + 1, mask, size, visit);
  const required = closures[index] ^ item.bit;
  if ((mask & required) === required) enumerate(index + 1, mask | item.bit, size + item.size, visit);
}

const cache = new Map();
function frontier(goal) {
  if (cache.has(goal)) return cache.get(goal);
  const candidates = [];
  enumerate(0, 0, overhead, (mask, size) => candidates.push(measure(mask, goal, size)));
  candidates.sort((a, b) => a.size - b.size || b.score - a.score || a.mask - b.mask);
  let best = -1;
  const efficient = candidates.filter(({ score }) => {
    if (score <= best) return false;
    best = score;
    return true;
  });
  cache.set(goal, efficient);
  return efficient;
}

function measure(mask, goal, knownSize) {
  const selected = items.filter((item) => mask & item.bit);
  return {
    mask, selected,
    size: knownSize ?? overhead + selected.reduce((sum, item) => sum + item.size, 0),
    score: selected.reduce((sum, item) => sum + scoreLesson(item, goal), 0),
  };
}

export function optimize(budget, goal) {
  return frontier(goal).findLast((candidate) => candidate.size <= budget) ?? null;
}

export function syllabusOrder(budget, goal) {
  let mask = 0;
  let size = overhead;
  for (const item of items) {
    if (size + item.size > budget) break;
    size += item.size;
    mask |= item.bit;
  }
  return budget >= overhead ? measure(mask, goal, size) : null;
}

export function greedy(budget, goal) {
  if (budget < overhead) return null;
  let current = measure(0, goal);
  while (true) {
    let best;
    let ratio = 0;
    for (const closure of closures) {
      const mask = current.mask | closure;
      if (mask === current.mask) continue;
      const candidate = measure(mask, goal);
      const density = (candidate.score - current.score) / (candidate.size - current.size);
      if (candidate.size <= budget && density > ratio) {
        best = candidate;
        ratio = density;
      }
    }
    if (!best) return current;
    current = best;
  }
}
