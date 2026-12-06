import { icons } from '../icons.js';
import { HSK_LEVELS } from '../router.js';
import { getLessonsForLevel } from '../data/lessons.js';
import {
  countLearnedInLevel,
  getLearnedMap,
  makeLessonKey,
} from '../storage/progress.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function padLessonNumber(num) {
  return String(num).padStart(2, '0');
}

export function renderLessonListView({ level = 1 } = {}) {
  const current = HSK_LEVELS.find((item) => item.id === level) || HSK_LEVELS[0];
  const lessons = getLessonsForLevel(current.id);
  const learnedMap = getLearnedMap();
  const learnedCount = countLearnedInLevel(current.id, current.lessons);
  const readyCount = lessons.filter((item) => item.isReady).length;

  const switcher = HSK_LEVELS.map(
    (item) => `
      <a
        class="segment-btn tabular-nums"
        href="#/cap/${item.id}"
        ${item.id === current.id ? 'aria-current="page"' : ''}
      >
        ${item.code} (${item.lessons} bài)
      </a>
    `
  ).join('');

  const dataNotice =
    readyCount < lessons.length
      ? `
        <div class="status-strip" role="note">
          <p class="status-strip-text">
            ${
              readyCount > 0
                ? `Hiện đã nạp sẵn dữ liệu mẫu cho <strong>${readyCount} bài đầu của ${current.code}</strong> (20 từ/bài). Các bài còn lại sẽ được nạp đủ 50 bài từ nguồn HSK 3.0 ở Lát 4; bạn vẫn có thể tích &ldquo;Đã học&rdquo; ngay lúc này.`
                : `Dữ liệu từ vựng của <strong>${current.code}</strong> sẽ được trích xuất đầy đủ ở Lát 4. Hiện bạn có thể học thử Bài 1 và Bài 2 của HSK 1 hoặc đánh dấu tiến độ tại đây.`
            }
          </p>
          ${
            readyCount === 0
              ? `<a class="btn btn-secondary btn-sm" href="#/bai-hoc/1/1">Học thử HSK 1 · Bài 1 ${icons.arrowRight()}</a>`
              : ''
          }
        </div>
      `
      : '';

  const rowsMarkup = lessons
    .map((item) => {
      const key = makeLessonKey(item.level, item.lesson);
      const isLearned = Boolean(learnedMap[key]);
      const previewMarkup = item.isReady
        ? `<span class="lesson-preview-hanzi" lang="zh-Hans">${escapeHtml(item.preview.join(' · '))}</span>`
        : `<span class="lesson-preview-pending">Chờ nạp dữ liệu (Lát 4)</span>`;

      const openBtnClass = item.isReady
        ? 'btn btn-primary btn-sm'
        : 'btn btn-secondary btn-sm';
      const openBtnLabel = item.isReady ? 'Vào học' : 'Xem khung';

      return `
        <li class="lesson-row ${isLearned ? 'is-learned' : ''} ${item.isReady ? '' : 'is-pending'}">
          <div class="lesson-row-main">
            <span class="lesson-index tabular-nums" aria-hidden="true">${padLessonNumber(item.lesson)}</span>
            <div class="lesson-row-info">
              <div class="lesson-row-title-line">
                <a class="lesson-title-link" href="#/bai-hoc/${item.level}/${item.lesson}">
                  ${escapeHtml(item.title)}
                </a>
                <span class="lesson-range tabular-nums">${escapeHtml(item.rangeLabel)}</span>
                ${
                  item.isReady
                    ? `<span class="lesson-ready-tag tabular-nums">${item.wordCount} từ</span>`
                    : ''
                }
              </div>
              <div class="lesson-row-preview">
                ${previewMarkup}
              </div>
            </div>
          </div>
          <div class="lesson-row-actions">
            <button
              type="button"
              class="learned-toggle"
              data-toggle-learned="${key}"
              data-level="${item.level}"
              data-lesson="${item.lesson}"
              aria-pressed="${isLearned}"
              aria-label="${isLearned ? `Bỏ đánh dấu đã học ${item.title} ${current.code}` : `Đánh dấu đã học ${item.title} ${current.code}`}"
            >
              <span class="learned-check-box" aria-hidden="true">
                ${isLearned ? icons.check('icon-xs') : ''}
              </span>
              <span>Đã học</span>
            </button>
            <a class="${openBtnClass}" href="#/bai-hoc/${item.level}/${item.lesson}">
              ${openBtnLabel}
              ${icons.arrowRight()}
            </a>
          </div>
        </li>
      `;
    })
    .join('');

  return `
    <div class="page-head">
      <div>
        <h1>Danh sách bài — ${current.code}</h1>
        <p class="page-subtitle tabular-nums">
          ${current.lessons} bài học · ${current.words} từ vựng chuẩn HSK 3.0 · Đã đánh dấu học: ${learnedCount} / ${current.lessons} bài
        </p>
      </div>
      <nav class="segmented-control" aria-label="Chuyển cấp độ HSK">
        ${switcher}
      </nav>
    </div>

    ${dataNotice}

    <section class="lesson-ledger" aria-label="Mục lục bài học ${current.code}">
      <ol class="lesson-ledger-list">
        ${rowsMarkup}
      </ol>
    </section>
  `;
}

export function bindLessonListViewEvents(container, onToggleLearned) {
  const buttons = container.querySelectorAll('[data-toggle-learned]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const level = Number(btn.dataset.level);
      const lesson = Number(btn.dataset.lesson);
      onToggleLearned(level, lesson);
    });
  });
}
