import { lessons, scoreLesson } from './lessons.mjs';
import { bytes, indexEntry, lessonHTML, packetHTML } from './packet.mjs';

export class SearchLimitError extends Error {}

export function createSolver(curriculum, title = 'Linear relationships') {
  const shellSize = bytes(packetHTML([], title));
  const closures = [];
  const items = curriculum.map((lesson, index) => {
    const dependencies = lesson.prerequisites.map((id) => {
      const position = curriculum.findIndex((candidate) => candidate.id === id);
      if (position < 0 || position >= index) throw new Error(`Invalid prerequisite for ${lesson.id}`);
      return position;
    });
    const bit = 1n << BigInt(index);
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
  const requiredMask = (id) => id ? closures[items.findIndex((item) => item.id === id)] : 0n;
  const bySize = (a, b) => a.size - b.size || b.score - a.score || Number(a.mask > b.mask) - Number(a.mask < b.mask);
  const direct = items.map((item) => item.dependencies.reduce((mask, at) => mask | items[at].bit, 0n));
  const liveAfter = [];
  let live = 0n;
  for (let index = items.length - 1; index >= 0; index -= 1) {
    liveAfter[index] = live;
    live |= direct[index];
  }

  function prune(candidates) {
    candidates.sort(bySize);
    let best = -1;
    return candidates.filter(({ score }) => {
      if (score <= best) return false;
      best = score;
      return true;
    });
  }

  function frontier(goal, id, multiplier) {
    const key = `${goal}/${id}/${multiplier}`;
    if (cache.has(key)) return cache.get(key);
    const initial = requiredMask(id);
    let states = [{ mask: 0n, size: shellSize, score: 0 }];
    let transitions = 0;
    let peakStates = 1;
    for (const [index, item] of items.entries()) {
      const groups = new Map();
      const priority = scoreLesson(item, goal, multiplier);
      function add(state) {
        if (transitions >= 140000) throw new SearchLimitError('This curriculum is too interconnected to optimize in the studio.');
        const signature = state.mask & liveAfter[index];
        if (!groups.has(signature)) groups.set(signature, []);
        groups.get(signature).push(state);
        transitions += 1;
      }
      for (const state of states) {
        if (!(initial & item.bit)) add(state);
        if ((state.mask & direct[index]) === direct[index]) {
          add({ mask: state.mask | item.bit, size: state.size + item.size, score: state.score + priority });
        }
      }
      states = [...groups.values()].flatMap(prune);
      peakStates = Math.max(peakStates, states.length);
    }
    const efficient = { states, transitions, peakStates };
    cache.set(key, efficient);
    return efficient;
  }

  function optimize(budget, goal, id = '', multiplier = 3) {
    const result = frontier(goal, id, multiplier).states.findLast((candidate) => candidate.size <= budget);
    return result ? { ...result, selected: items.filter(({ bit }) => result.mask & bit) } : null;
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
    minimumPacket: (id, goal) => measure(requiredMask(id), goal, 3),
    searchStats: (goal, id = '', multiplier = 3) => {
      const { transitions, peakStates } = frontier(goal, id, multiplier);
      return { transitions, peakStates };
    } };
}

export const { items, fullSize, optimize, syllabusOrder, greedy, multiStart, minimumPacket } = createSolver(lessons);
