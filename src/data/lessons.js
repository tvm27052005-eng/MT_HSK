import hsk1Data from './hsk1.json' with { type: 'json' };
import hsk2Data from './hsk2.json' with { type: 'json' };
import hsk3Data from './hsk3.json' with { type: 'json' };
import { HSK_LEVELS } from '../router.js';

const DATASET_BY_LEVEL = {
  1: hsk1Data,
  2: hsk2Data,
  3: hsk3Data,
};

export const WORDS_PER_LESSON = 20;

export function getLevelMeta(level) {
  return HSK_LEVELS.find((item) => item.id === Number(level)) || null;
}

export function getLessonsForLevel(level) {
  const meta = getLevelMeta(level);
  if (!meta) {
    return [];
  }

  const dataset = DATASET_BY_LEVEL[meta.id];
  const lessonMap = new Map();

  if (dataset && Array.isArray(dataset.lessons)) {
    dataset.lessons.forEach((item) => {
      lessonMap.set(Number(item.lesson), item);
    });
  }

  const list = [];
  for (let lessonNumber = 1; lessonNumber <= meta.lessons; lessonNumber += 1) {
    const raw = lessonMap.get(lessonNumber);
    const words = raw && Array.isArray(raw.words) ? raw.words : [];
    const rangeStart = (lessonNumber - 1) * WORDS_PER_LESSON + 1;
    const rangeEnd = Math.min(lessonNumber * WORDS_PER_LESSON, meta.words);

    list.push({
      level: meta.id,
      lesson: lessonNumber,
      title: raw?.title || `Bài ${lessonNumber}`,
      rangeLabel: `Từ ${rangeStart}–${rangeEnd}`,
      wordCount: words.length,
      isReady: words.length > 0,
      preview: words.slice(0, 5).map((word) => word.hanzi),
      words,
    });
  }

  return list;
}

export function getLessonDetail(level, lessonNumber) {
  const meta = getLevelMeta(level);
  const num = Number(lessonNumber);

  if (!meta || !Number.isInteger(num) || num < 1 || num > meta.lessons) {
    return null;
  }

  const allLessons = getLessonsForLevel(meta.id);
  const lessonData = allLessons[num - 1];

  return {
    ...lessonData,
    levelCode: meta.code,
    totalLessons: meta.lessons,
    prevLesson: num > 1 ? num - 1 : null,
    nextLesson: num < meta.lessons ? num + 1 : null,
  };
}

export function extractHanziChars(text) {
  return Array.from(String(text || '')).filter((ch) => /\p{Script=Han}/u.test(ch));
}

export function buildWritingHref({ hanzi, level, lesson } = {}) {
  const search = new URLSearchParams();
  if (hanzi) {
    search.set('word', hanzi);
  }
  if (level) {
    search.set('level', String(level));
  }
  if (lesson) {
    search.set('lesson', String(lesson));
  }
  const qs = search.toString();
  return qs ? `#/luyen-viet?${qs}` : '#/luyen-viet';
}

export function findWordEntry(hanzi, { level, lesson } = {}) {
  const target = String(hanzi || '').trim();
  if (!target) {
    return null;
  }

  if (level && lesson) {
    const detail = getLessonDetail(level, lesson);
    if (detail?.isReady) {
      const matched = detail.words.find((item) => item.hanzi === target);
      if (matched) {
        return {
          word: matched,
          level: detail.level,
          lesson: detail.lesson,
          levelCode: detail.levelCode,
          lessonTitle: detail.title,
          lessonWords: detail.words,
        };
      }
    }
  }

  for (const lvl of HSK_LEVELS) {
    const lessons = getLessonsForLevel(lvl.id);
    for (const item of lessons) {
      if (!item.isReady) continue;
      const matched = item.words.find((w) => w.hanzi === target);
      if (matched) {
        return {
          word: matched,
          level: item.level,
          lesson: item.lesson,
          levelCode: lvl.code,
          lessonTitle: item.title,
          lessonWords: item.words,
        };
      }
    }
  }

  return null;
}

export function getDefaultWritingContext({ level = 1, lesson = 1 } = {}) {
  const preferred = getLessonDetail(level, lesson);
  const detail = preferred?.isReady ? preferred : getLessonDetail(1, 1);

  if (!detail || !detail.isReady || detail.words.length === 0) {
    return null;
  }

  return {
    word: detail.words[0],
    level: detail.level,
    lesson: detail.lesson,
    levelCode: detail.levelCode,
    lessonTitle: detail.title,
    lessonWords: detail.words,
  };
}
