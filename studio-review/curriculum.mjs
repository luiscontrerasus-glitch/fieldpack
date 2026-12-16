export const curriculumVersion = 1;
export const maxLessons = 30;
const fields = { unit: 48, title: 90, concept: 1200, example: 2000, question: 900, answer: 1400 };
const idPattern = /^[a-z][a-z0-9-]{0,49}$/;

function plain(value, label, limit) {
  if (typeof value !== 'string' || !value.trim() || value.length > limit) {
    throw new Error(`${label} must contain 1–${limit} characters.`);
  }
  return value.trim();
}

function cleanTable(table) {
  if (!table) return undefined;
  const { caption, headers, rows } = table;
  if (!Array.isArray(headers) || headers.length < 2 || headers.length > 6 || !Array.isArray(rows)
    || !rows.length || rows.length > 12 || rows.some((row) => !Array.isArray(row) || row.length !== headers.length)) {
    throw new Error('A worked-example table must be rectangular, with 2–6 columns and 1–12 rows.');
  }
  return { caption: plain(caption, 'Table caption', 90), headers: headers.map((cell) => plain(cell, 'Column heading', 64)),
    rows: rows.map((row) => row.map((cell) => plain(typeof cell === 'number' ? String(cell) : cell, 'Table cell', 64))) };
}

export function readCurriculum(data, allowEmpty = false) {
  if (!data || data.version !== curriculumVersion || !Array.isArray(data.lessons)
    || data.lessons.length > maxLessons || (!allowEmpty && !data.lessons.length)) {
    throw new Error(`Use a version ${curriculumVersion} Fieldpack curriculum with 1–${maxLessons} lessons.`);
  }
  const seen = new Set();
  const lessons = data.lessons.map((raw, index) => {
    const label = `Lesson ${index + 1}`;
    if (!raw || typeof raw.id !== 'string' || !idPattern.test(raw.id) || seen.has(raw.id)) throw new Error(`${label} has an invalid or duplicate ID.`);
    if (!Array.isArray(raw.prerequisites) || raw.prerequisites.some((id) => !seen.has(id))) {
      throw new Error(`${label} needs a missing or later lesson. Prerequisites must appear earlier in the file.`);
    }
    seen.add(raw.id);
    if (!Number.isInteger(raw.value) || raw.value < 1 || raw.value > 99) throw new Error(`${label} needs 1–99 priority points.`);
    const text = Object.fromEntries(Object.entries(fields).map(([key, limit]) => [key, plain(raw[key], `${label} ${key}`, limit)]));
    let quiz;
    if (raw.quiz) {
      const { choices, correct } = raw.quiz;
      if (!Array.isArray(choices) || choices.length !== 3 || ![0, 1, 2].includes(correct)) throw new Error(`${label} needs three choices and one correct answer.`);
      const safe = choices.map((choice) => plain(choice, `${label} choice`, 160));
      if (new Set(safe.map((choice) => choice.toLowerCase())).size !== safe.length) throw new Error(`${label} choices must be different.`);
      quiz = { choices: safe, correct };
    }
    return { id: raw.id, prerequisites: [...new Set(raw.prerequisites)], value: raw.value, ...text, quiz, table: cleanTable(raw.table) };
  });
  return { title: plain(data.title, 'Curriculum title', 90), label: 'Teacher curriculum', lessons,
    goals: { balanced: 'Teacher priorities' }, defaultGoal: 'balanced', targets: {} };
}

export function curriculumDocument(title, lessons) {
  return { version: curriculumVersion, title, lessons };
}
