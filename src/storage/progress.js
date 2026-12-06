// Lưu tiến độ đánh dấu "Đã học" và bài học gần nhất trong localStorage

const LEARNED_STORAGE_KEY = 'mt_hsk_learned_lessons_v1';
const LAST_LESSON_STORAGE_KEY = 'mt_hsk_last_lesson_v1';

const memoryFallback = {
  learned: {},
  lastLesson: { level: 1, lesson: 1 },
};

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function makeLessonKey(level, lesson) {
  return `${Number(level)}-${Number(lesson)}`;
}

export function getLearnedMap() {
  const storage = getStorage();
  if (!storage) {
    return { ...memoryFallback.learned };
  }

  try {
    const raw = storage.getItem(LEARNED_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}

function saveLearnedMap(map) {
  memoryFallback.learned = { ...map };
  const storage = getStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(LEARNED_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Bỏ qua nếu trình duyệt chặn ghi localStorage
  }
}

export function isLessonLearned(level, lesson) {
  const map = getLearnedMap();
  return Boolean(map[makeLessonKey(level, lesson)]);
}

export function toggleLessonLearned(level, lesson) {
  const key = makeLessonKey(level, lesson);
  const map = getLearnedMap();
  const nextValue = !map[key];

  if (nextValue) {
    map[key] = true;
  } else {
    delete map[key];
  }

  saveLearnedMap(map);
  return nextValue;
}

export function countLearnedInLevel(level, totalLessons) {
  const map = getLearnedMap();
  let count = 0;

  for (let i = 1; i <= totalLessons; i += 1) {
    if (map[makeLessonKey(level, i)]) {
      count += 1;
    }
  }

  return count;
}

export function getLastOpenedLesson() {
  const storage = getStorage();
  if (!storage) {
    return { ...memoryFallback.lastLesson };
  }

  try {
    const raw = storage.getItem(LAST_LESSON_STORAGE_KEY);
    if (!raw) {
      return { level: 1, lesson: 1 };
    }
    const parsed = JSON.parse(raw);
    const level = Number(parsed?.level);
    const lesson = Number(parsed?.lesson);
    if (Number.isInteger(level) && level >= 1 && level <= 3 && Number.isInteger(lesson) && lesson >= 1) {
      return { level, lesson };
    }
    return { level: 1, lesson: 1 };
  } catch {
    return { level: 1, lesson: 1 };
  }
}

export function saveLastOpenedLesson(level, lesson) {
  const payload = { level: Number(level), lesson: Number(lesson) };
  memoryFallback.lastLesson = payload;

  const storage = getStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(LAST_LESSON_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Bỏ qua nếu trình duyệt chặn ghi localStorage
  }
}
