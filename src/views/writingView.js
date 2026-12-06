import HanziWriter from 'hanzi-writer';
import { icons } from '../icons.js';
import { buildWritingHref } from '../data/lessons.js';
import { createCanvasPad } from '../writing/canvasPad.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderWritingView(context = null) {
  if (!context || !context.chars || context.chars.length === 0) {
    return `
      <div class="page-head">
        <div>
          <h1>Luyện viết chữ Hán</h1>
          <p class="page-subtitle">
            Tô theo chữ mờ bằng chuột trong ô điền tự để làm quen cấu tạo từng chữ.
          </p>
        </div>
        <a class="btn btn-secondary" href="#/bai-hoc">
          ${icons.arrowLeft()}
          Quay lại Trang bài học
        </a>
      </div>

      <section class="empty-surface" aria-labelledby="writing-empty-title">
        <div class="empty-icon-box">
          ${icons.pen('icon-lg')}
        </div>
        <h2 id="writing-empty-title">Chưa có chữ Hán hợp lệ để luyện viết</h2>
        <p class="empty-desc">
          Từ được chọn không chứa ký tự chữ Hán giản thể. Hãy quay lại Trang bài học để chọn một từ vựng HSK 1–3.
        </p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#/bai-hoc/1/1">
            Mở HSK 1 · Bài 1
            ${icons.arrowRight()}
          </a>
        </div>
      </section>
    `;
  }

  const {
    word,
    chars,
    charIndex = 0,
    level = 1,
    lesson = 1,
    levelCode = 'HSK 1',
    lessonTitle = 'Bài 1',
    lessonWords = [],
    backHref = '#/bai-hoc',
  } = context;

  const safeIndex = Math.min(Math.max(charIndex, 0), chars.length - 1);
  const currentChar = chars[safeIndex];
  const isMultiChar = chars.length > 1;
  const isFirstChar = safeIndex === 0;
  const isLastChar = safeIndex === chars.length - 1;

  const charTabsMarkup = isMultiChar
    ? `
      <div class="writing-char-picker">
        <span class="writing-picker-label tabular-nums">
          Tách từng chữ trong từ (${safeIndex + 1}/${chars.length}):
        </span>
        <div class="writing-char-tabs" role="group" aria-label="Chọn chữ Hán trong từ ghép">
          ${chars
            .map(
              (ch, idx) => `
                <button
                  type="button"
                  class="writing-char-tab"
                  data-select-char="${idx}"
                  aria-pressed="${idx === safeIndex}"
                  aria-label="Tập tô chữ thứ ${idx + 1}: ${escapeHtml(ch)}"
                >
                  <span class="writing-char-tab-num tabular-nums">${idx + 1}</span>
                  <span class="writing-char-tab-hanzi" lang="zh-Hans">${escapeHtml(ch)}</span>
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    `
    : `
      <p class="writing-single-label tabular-nums">
        Từ đơn gồm 1 chữ Hán · Đang tô chữ <strong lang="zh-Hans">${escapeHtml(currentChar)}</strong>
      </p>
    `;

  const quickWordsMarkup =
    lessonWords.length > 0
      ? `
        <section class="writing-quick-section" aria-labelledby="writing-quick-heading">
          <div class="writing-quick-head">
            <h2 id="writing-quick-heading" class="writing-quick-title">
              Chọn nhanh từ trong ${escapeHtml(levelCode)} · ${escapeHtml(lessonTitle)}
            </h2>
            <span class="section-note tabular-nums">${lessonWords.length} từ</span>
          </div>
          <div class="writing-word-list">
            ${lessonWords
              .map((item) => {
                const isActive = item.hanzi === word.hanzi;
                return `
                  <a
                    class="writing-word-chip"
                    href="${buildWritingHref({ hanzi: item.hanzi, level, lesson })}"
                    ${isActive ? 'aria-current="true"' : ''}
                  >
                    <span class="writing-chip-hanzi" lang="zh-Hans">${escapeHtml(item.hanzi)}</span>
                    <span class="writing-chip-pinyin">${escapeHtml(item.pinyin)}</span>
                  </a>
                `;
              })
              .join('')}
          </div>
        </section>
      `
      : '';

  return `
    <div class="page-head">
      <div>
        <h1>Luyện viết chữ Hán</h1>
        <p class="page-subtitle">
          Kéo chuột tô trực tiếp lên chữ in mờ trong ô điền tự và bấm &ldquo;Viết lại&rdquo; bất cứ lúc nào.
        </p>
      </div>
      <a class="btn btn-secondary" href="${escapeHtml(backHref)}">
        ${icons.arrowLeft()}
        Quay lại ${escapeHtml(levelCode)} · ${escapeHtml(lessonTitle)}
      </a>
    </div>

    <section class="writing-studio" aria-label="Khung luyện tô chữ Hán">
      <div class="writing-board-column">
        <div
          class="tianzige-board"
          data-tianzige-board
          data-active-char="${escapeHtml(currentChar)}"
        >
          <svg class="tianzige-svg" viewBox="0 0 300 300" fill="none" aria-hidden="true">
            <line x1="150" y1="0" x2="150" y2="300" stroke="#C7AD85" stroke-width="1" stroke-dasharray="6 6" />
            <line x1="0" y1="150" x2="300" y2="150" stroke="#C7AD85" stroke-width="1" stroke-dasharray="6 6" />
            <line x1="0" y1="0" x2="300" y2="300" stroke="#DECDB2" stroke-width="1" stroke-dasharray="4 6" />
            <line x1="300" y1="0" x2="0" y2="300" stroke="#DECDB2" stroke-width="1" stroke-dasharray="4 6" />
          </svg>
          <div class="hanzi-outline-layer" data-hanzi-target aria-hidden="true"></div>
          <span class="hanzi-fallback-ghost" data-hanzi-fallback lang="zh-Hans" aria-hidden="true" hidden>
            ${escapeHtml(currentChar)}
          </span>
          <canvas
            class="writing-canvas"
            data-writing-canvas
            aria-label="Vùng tô chữ Hán ${escapeHtml(currentChar)} bằng chuột"
          ></canvas>
        </div>

        <div class="writing-board-actions">
          <button type="button" class="btn btn-primary" data-writing-clear>
            ${icons.refresh()}
            Viết lại
          </button>
          ${
            isMultiChar
              ? `
                <button
                  type="button"
                  class="btn btn-secondary"
                  data-char-prev
                  ${isFirstChar ? 'disabled' : ''}
                >
                  ${icons.arrowLeft()}
                  Chữ trước
                </button>
                <button
                  type="button"
                  class="btn btn-secondary"
                  data-char-next
                  ${isLastChar ? 'disabled' : ''}
                >
                  Chữ sau
                  ${icons.arrowRight()}
                </button>
              `
              : ''
          }
        </div>
        <p class="writing-status-note" data-writing-status role="status" aria-live="polite"></p>
      </div>

      <div class="writing-info">
        <div class="writing-word-head">
          <span class="writing-word-hanzi" lang="zh-Hans">${escapeHtml(word.hanzi)}</span>
          ${
            word.pinyin
              ? `<span class="writing-word-pinyin">${escapeHtml(word.pinyin)}</span>`
              : ''
          }
          ${
            word.hanViet
              ? `<span class="writing-word-hanviet">Hán Việt: ${escapeHtml(word.hanViet)}</span>`
              : ''
          }
        </div>
        ${
          word.meaning
            ? `<p class="writing-word-meaning">${escapeHtml(word.meaning)}</p>`
            : ''
        }

        ${charTabsMarkup}

        <div class="writing-guide">
          <p class="writing-guide-text">
            Giữ chuột trái và kéo trực tiếp lên nét mờ màu giấy để tập viết tự do. Bấm <strong>Viết lại</strong> để xóa sạch nét mực cũ trong ô điền tự.
          </p>
        </div>
      </div>
    </section>

    ${quickWordsMarkup}
  `;
}

export function bindWritingViewEvents(container, { onCharIndexChange } = {}) {
  const boardEl = container.querySelector('[data-tianzige-board]');
  const targetEl = container.querySelector('[data-hanzi-target]');
  const fallbackEl = container.querySelector('[data-hanzi-fallback]');
  const canvasEl = container.querySelector('[data-writing-canvas]');
  const clearBtn = container.querySelector('[data-writing-clear]');
  const statusEl = container.querySelector('[data-writing-status]');

  if (!boardEl || !targetEl || !canvasEl) {
    return () => {};
  }

  let destroyed = false;
  const activeChar = boardEl.dataset.activeChar || '';
  const pad = createCanvasPad(canvasEl);

  const setStatus = (msg) => {
    if (statusEl && !destroyed) {
      statusEl.textContent = msg;
    }
  };

  if (activeChar) {
    setStatus('Đang tải nét chữ mờ...');
    targetEl.innerHTML = '';

    try {
      HanziWriter.create(targetEl, activeChar, {
        width: 300,
        height: 300,
        padding: 18,
        showCharacter: false,
        showOutline: true,
        outlineColor: '#d4c3aa',
        onLoadCharDataSuccess() {
          if (destroyed) return;
          if (fallbackEl) {
            fallbackEl.hidden = true;
          }
          setStatus('');
        },
        onLoadCharDataError() {
          if (destroyed) return;
          targetEl.innerHTML = '';
          if (fallbackEl) {
            fallbackEl.hidden = false;
          }
          setStatus('Không tải được nét mẫu từ mạng; đang dùng chữ mờ dự phòng để bạn tiếp tục tập tô.');
        },
      });
    } catch {
      if (fallbackEl) {
        fallbackEl.hidden = false;
      }
      setStatus('Đang dùng chữ mờ dự phòng để bạn tiếp tục tập tô.');
    }
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      pad.clear();
    });
  }

  container.querySelectorAll('[data-select-char]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.selectChar);
      onCharIndexChange?.(idx, `[data-select-char="${idx}"]`);
    });
  });

  const prevCharBtn = container.querySelector('[data-char-prev]');
  if (prevCharBtn) {
    prevCharBtn.addEventListener('click', () => {
      onCharIndexChange?.('prev', '[data-char-prev]');
    });
  }

  const nextCharBtn = container.querySelector('[data-char-next]');
  if (nextCharBtn) {
    nextCharBtn.addEventListener('click', () => {
      onCharIndexChange?.('next', '[data-char-next]');
    });
  }

  return () => {
    destroyed = true;
    pad.destroy();
    targetEl.innerHTML = '';
  };
}
