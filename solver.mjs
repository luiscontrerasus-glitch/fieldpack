import { lessons, scoreLesson } from './lessons.mjs';
import { bytes, indexEntry, indexOverhead, lessonHTML, overhead } from './packet.mjs';

export const shellSize = overhead + indexOverhead;

export function createSolver(curriculum) {
  const closures = [];
  const items = curriculum.map((lesson, index) => {
    const dependencies = lesson.prerequisites.map((id) => {
      const position = curriculum.findIndex((candidate) => candidate.id === id);
      if (position < 0 || position >= index) throw new Error(`Invalid prerequisite for ${lesson.id}`);
      return position;
    });
    const bit = 1 << index;
    closures.push(dependencies.reduce((mask, at) => mask | closures[at], bit));
    return { ...lesson, bit, dependencies, size: bytes(lessonHTML(lesson) + indexEntry(lesson)) };
  });
  const fullSize = shellSize + items.reduce((sum, item) => sum + item.size, 0);
  const cache = new Map();

  function measure(mask, goal, multiplier) {
    const selected = items.filter((item) => mask & item.bit);
    return { mask, selected, size: shellSize + selected.reduce((sum, item) => sum + item.size, 0),
      score: selected.reduce((sum, item) => sum + scoreLesson(item, goal, multiplier), 0) };
  }

  const better = (a, b) => a.score > b.score || (a.score === b.score && a.size < b.size);
  const requiredMask = (id) => id ? closures[items.findIndex((item) => item.id === id)] : 0;

  function frontier(goal, id, multiplier) {
    const key = `${goal}/${id}/${multiplier}`;
    if (cache.has(key)) return cache.get(key);
    const candidates = [];
    const initial = requiredMask(id);
    function enumerate(index, mask) {
      if (index === items.length) {
        candidates.push(measure(mask, goal, multiplier));
        return;
      }
      const { bit } = items[index];
      enumerate(index + 1, mask);
      const required = closures[index] ^ bit;
      if (!(mask & bit) && (mask & required) === required) enumerate(index + 1, mask | bit);
    }
    enumerate(0, initial);
    candidates.sort((a, b) => a.size - b.size || b.score - a.score || a.mask - b.mask);
    let best = -1;
    const efficient = candidates.filter(({ score }) => {
      if (score <= best) return false;
      best = score;
      return true;
    });
    cache.set(key, efficient);
    return efficient;
  }

  function optimize(budget, goal, id = '', multiplier = 3) {
    return frontier(goal, id, multiplier).findLast((candidate) => candidate.size <= budget) ?? null;
  }

  function syllabusOrder(budget, goal, id = '', multiplier = 3) {
    let current = measure(requiredMask(id), goal, multiplier);
    if (current.size > budget) return null;
    for (const item of items) {
      const next = measure(current.mask | item.bit, goal, multiplier);
      if (next.size > budget) break;
      current = next;
    }
    return current;
  }

  function fill(budget, goal, mask, multiplier) {
    let current = measure(mask, goal, multiplier);
    if (current.size > budget) return null;
    while (true) {
      let best;
      let ratio = 0;
      for (const closure of closures) {
        const next = current.mask | closure;
        if (next === current.mask) continue;
        const candidate = measure(next, goal, multiplier);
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

  const greedy = (budget, goal, id = '', multiplier = 3) => fill(budget, goal, requiredMask(id), multiplier);
  function multiStart(budget, goal, id = '', multiplier = 3) {
    const required = requiredMask(id);
    let best = fill(budget, goal, required, multiplier);
    if (!best) return null;
    for (const closure of closures) {
      const result = fill(budget, goal, required | closure, multiplier);
      if (result && better(result, best)) best = result;
    }
    return best;
  }

  return { items, fullSize, optimize, syllabusOrder, greedy, multiStart,
    minimumPacket: (id, goal) => measure(requiredMask(id), goal, 3) };
}

export const { items, fullSize, optimize, syllabusOrder, greedy, multiStart, minimumPacket } = createSolver(lessons);
