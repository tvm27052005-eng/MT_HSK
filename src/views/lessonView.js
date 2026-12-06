import { icons } from '../icons.js';
import { playAudio } from '../audio/player.js';
import { buildWritingHref } from '../data/lessons.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderAudioIconButton({ audioUrl, text, label, small = false }) {
  if (!audioUrl && !text) {
    return '';
  }

  return `
    <button
      type="button"
      class="audio-icon-btn ${small ? 'audio-icon-btn-sm' : ''}"
      data-play-audio
      data-audio-url="${escapeHtml(audioUrl || '')}"
      data-audio-text="${escapeHtml(text || '')}"
      aria-label="${escapeHtml(label)}"
      title="${escapeHtml(label)}"
    >
      ${icons.volume(small ? 'icon-xs' : 'icon')}
    </button>
  `;
}

function renderExampleMarkup(example, variant = 'table', { includeAudio = false } = {}) {
  if (!example) {
    return '';
  }

  if (typeof example === 'string') {
    return `<span class="${variant}-example-zh" lang="zh-Hans">${escapeHtml(example)}</span>`;
  }

  const audioBtn =
    includeAudio && (example.audio || example.zh)
      ? renderAudioIconButton({
          audioUrl: example.audio,
          text: example.zh,
          label: `Nghe câu ví dụ: ${example.zh}`,
          small: true,
        })
      : '';

  const zh = example.zh
    ? includeAudio
      ? `<span class="table-example-head"><span class="${variant}-example-zh" lang="zh-Hans">${escapeHtml(example.zh)}</span>${audioBtn}</span>`
      : `<span class="${variant}-example-zh" lang="zh-Hans">${escapeHtml(example.zh)}</span>`
    : '';
  const pinyin = example.pinyin
    ? `<span class="${variant}-example-pinyin">${escapeHtml(example.pinyin)}</span>`
    : '';
  const vi = example.vi
    ? `<span class="${variant}-example-vi">${escapeHtml(example.vi)}</span>`
    : '';

  return `${zh}${pinyin}${vi}`;
}

function renderVocabTable(detail) {
  const rows = detail.words
    .map(
      (word, index) => `
        <tr>
          <td class="vocab-col-index tabular-nums">${index + 1}</td>
          <td class="vocab-col-hanzi">
            <div class="vocab-hanzi-cell">
              <span class="vocab-hanzi-text" lang="zh-Hans">${escapeHtml(word.hanzi)}</span>
              ${renderAudioIconButton({
                audioUrl: word.audio,
                text: word.hanzi,
                label: `Nghe phát âm từ ${word.hanzi}`,
              })}
            </div>
          </td>
          <td class="vocab-col-pinyin">${escapeHtml(word.pinyin)}</td>
          <td class="vocab-col-hanviet">${escapeHtml(word.hanViet)}</td>
          <td class="vocab-col-meaning">${escapeHtml(word.meaning)}</td>
          <td class="vocab-col-example">${renderExampleMarkup(word.example, 'table', { includeAudio: true })}</td>
          <td class="vocab-col-write">
            <a
              class="btn btn-secondary btn-sm write-link-btn"
              href="${buildWritingHref({ hanzi: word.hanzi, level: detail.level, lesson: detail.lesson })}"
              aria-label="Luyện viết từ ${escapeHtml(word.hanzi)}"
            >
              ${icons.pen('icon-xs')}
              Luyện viết
            </a>
          </td>
        </tr>
      `
    )
    .join('');

  return `
    <p class="audio-feedback" data-audio-status role="status" aria-live="polite" hidden></p>
    <section class="vocab-table-surface" aria-label="Bảng từ vựng bài học">
      <div class="vocab-table-scroll">
        <table class="vocab-table">
          <thead>
            <tr>
              <th scope="col" class="vocab-col-index">#</th>
              <th scope="col" class="vocab-col-hanzi">Chữ Hán</th>
              <th scope="col" class="vocab-col-pinyin">Pinyin</th>
              <th scope="col" class="vocab-col-hanviet">Hán Việt</th>
              <th scope="col" class="vocab-col-meaning">Nghĩa tiếng Việt</th>
              <th scope="col" class="vocab-col-example">Câu ví dụ</th>
              <th scope="col" class="vocab-col-write">Luyện viết</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderFlashcardView(detail, cardIndex, isFlipped) {
  const words = detail.words;
  const total = words.length;
  const safeIndex = Math.min(Math.max(cardIndex, 0), total - 1);
  const word = words[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === total - 1;
  const positionText = `${safeIndex + 1}/${total}`;
  const exampleText = typeof word.example === 'string' ? word.example : word.example?.zh || '';
  const exampleAudio = typeof word.example === 'object' ? word.example?.audio || '' : '';
  const writeHref = buildWritingHref({
    hanzi: word.hanzi,
    level: detail.level,
    lesson: detail.lesson,
  });

  const cardInner = isFlipped
    ? `
      <span class="flashcard-face-header">
        <span class="flashcard-face-label">Mặt sau · Giải nghĩa &amp; ví dụ</span>
        <span class="flashcard-face-num tabular-nums">${positionText}</span>
      </span>
      <span class="flashcard-back-body">
        <span class="flashcard-back-top">
          <span class="flashcard-back-hanzi" lang="zh-Hans">${escapeHtml(word.hanzi)}</span>
          <span class="flashcard-back-phonetics">
            <span class="flashcard-back-pinyin">${escapeHtml(word.pinyin)}</span>
            <span class="flashcard-back-hanviet">Hán Việt: ${escapeHtml(word.hanViet)}</span>
          </span>
        </span>
        <span class="flashcard-back-meaning">${escapeHtml(word.meaning)}</span>
        <span class="flashcard-back-example">
          <span class="flashcard-example-label">Ví dụ</span>
          ${renderExampleMarkup(word.example, 'card')}
        </span>
      </span>
      <span class="flashcard-face-footer">Bấm vào thẻ để quay lại mặt chữ Hán</span>
    `
    : `
      <span class="flashcard-face-header">
        <span class="flashcard-face-label">Mặt trước · Chữ Hán</span>
        <span class="flashcard-face-num tabular-nums">${positionText}</span>
      </span>
      <span class="flashcard-front-body">
        <span class="flashcard-hanzi" lang="zh-Hans">${escapeHtml(word.hanzi)}</span>
      </span>
      <span class="flashcard-face-footer">Bấm vào thẻ để lật xem pinyin, Hán Việt, nghĩa và ví dụ</span>
    `;

  return `
    <section class="flashcard-workspace" aria-label="Học từ vựng bằng Flashcard">
      <div class="flashcard-meta-bar">
        <span class="flashcard-counter tabular-nums" aria-live="polite">Thẻ ${positionText}</span>
        <div class="flashcard-audio-actions">
          <button
            type="button"
            class="btn btn-secondary btn-sm audio-action-btn"
            data-play-audio
            data-audio-url="${escapeHtml(word.audio || '')}"
            data-audio-text="${escapeHtml(word.hanzi)}"
            aria-label="Nghe phát âm từ ${escapeHtml(word.hanzi)}"
          >
            ${icons.volume('icon-xs')}
            Nghe từ
          </button>
          ${
            isFlipped && (exampleAudio || exampleText)
              ? `
                <button
                  type="button"
                  class="btn btn-secondary btn-sm audio-action-btn"
                  data-play-audio
                  data-audio-url="${escapeHtml(exampleAudio)}"
                  data-audio-text="${escapeHtml(exampleText)}"
                  aria-label="Nghe câu ví dụ của từ ${escapeHtml(word.hanzi)}"
                >
                  ${icons.volume('icon-xs')}
                  Nghe ví dụ
                </button>
              `
              : ''
          }
          <a
            class="btn btn-secondary btn-sm"
            href="${writeHref}"
            aria-label="Luyện viết từ ${escapeHtml(word.hanzi)}"
          >
            ${icons.pen('icon-xs')}
            Luyện viết
          </a>
        </div>
      </div>

      <p class="audio-feedback" data-audio-status role="status" aria-live="polite" hidden></p>

      <button
        type="button"
        class="flashcard-card ${isFlipped ? 'is-flipped' : ''}"
        data-flashcard-flip
        aria-pressed="${isFlipped}"
        aria-label="${isFlipped ? `Thẻ ${positionText}: mặt sau của từ ${word.hanzi}, bấm để xem mặt trước` : `Thẻ ${positionText}: chữ Hán ${word.hanzi}, bấm để lật mặt sau`}"
      >
        ${cardInner}
      </button>

      <div class="flashcard-controls">
        <button
          type="button"
          class="btn btn-secondary"
          data-flashcard-prev
          ${isFirst ? 'disabled' : ''}
        >
          ${icons.arrowLeft()}
          Trước
        </button>
        <button
          type="button"
          class="btn btn-primary"
          data-flashcard-flip-btn
        >
          ${icons.flip()}
          ${isFlipped ? 'Xem chữ Hán' : 'Lật thẻ'}
        </button>
        <button
          type="button"
          class="btn btn-secondary"
          data-flashcard-next
          ${isLast ? 'disabled' : ''}
        >
          Sau
          ${icons.arrowRight()}
        </button>
      </div>
      <p class="flashcard-shortcut-note">Mẹo: bấm thẻ hoặc phím Cách để lật · Phím ← / → để chuyển từ</p>
    </section>
  `;
}

function renderPendingLessonBody(detail) {
  return `
    <section class="empty-surface" aria-labelledby="lesson-pending-title">
      <div class="empty-icon-box">
        ${icons.book('icon-lg')}
      </div>
      <h2 id="lesson-pending-title">${escapeHtml(detail.levelCode)} · ${escapeHtml(detail.title)} chưa nạp dữ liệu từ vựng</h2>
      <p class="empty-desc">
        Ở Lát 2, hệ thống cung cấp dữ liệu mẫu kèm âm thanh cho <strong>HSK 1 · Bài 1</strong> và <strong>HSK 1 · Bài 2</strong> (20 từ/bài). Dữ liệu thật của toàn bộ 50 bài HSK 1–3 sẽ được trích xuất vào ở Lát 4.
      </p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#/bai-hoc/1/1">
          Mở HSK 1 · Bài 1
          ${icons.arrowRight()}
        </a>
        <a class="btn btn-secondary" href="#/cap/${detail.level}">
          ${icons.arrowLeft()}
          Về Danh sách bài ${escapeHtml(detail.levelCode)}
        </a>
      </div>
    </section>
  `;
}

export function renderLessonView({
  detail,
  mode = 'table',
  cardIndex = 0,
  isFlipped = false,
  learned = false,
} = {}) {
  if (!detail) {
    return `
      <section class="empty-surface" aria-labelledby="lesson-missing-title">
        <div class="empty-icon-box">
          ${icons.book('icon-lg')}
        </div>
        <h1 id="lesson-missing-title">Không tìm thấy bài học</h1>
        <p class="empty-desc">
          Bài học bạn chọn không nằm trong danh mục HSK 1–3. Hãy quay lại Danh sách bài để chọn một bài hợp lệ.
        </p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#/cap/1">
            Mở Danh sách bài HSK 1
            ${icons.arrowRight()}
          </a>
        </div>
      </section>
    `;
  }

  const isFlashcard = mode === 'flashcard';
  let bodyMarkup = '';

  if (!detail.isReady) {
    bodyMarkup = renderPendingLessonBody(detail);
  } else if (isFlashcard) {
    bodyMarkup = renderFlashcardView(detail, cardIndex, isFlipped);
  } else {
    bodyMarkup = renderVocabTable(detail);
  }

  const prevLessonMarkup = detail.prevLesson
    ? `<a class="btn btn-secondary btn-sm" href="#/bai-hoc/${detail.level}/${detail.prevLesson}">${icons.arrowLeft()} Bài ${detail.prevLesson}</a>`
    : '';
  const nextLessonMarkup = detail.nextLesson
    ? `<a class="btn btn-secondary btn-sm" href="#/bai-hoc/${detail.level}/${detail.nextLesson}">Bài ${detail.nextLesson} ${icons.arrowRight()}</a>`
    : '';

  return `
    <div class="page-head">
      <div>
        <h1>${escapeHtml(detail.levelCode)} · ${escapeHtml(detail.title)}</h1>
        <p class="page-subtitle tabular-nums">
          ${escapeHtml(detail.rangeLabel)} · ${
            detail.isReady
              ? `${detail.wordCount} từ vựng chuẩn HSK 3.0 · Có phát âm`
              : 'Chờ nạp dữ liệu (Lát 4)'
          }
        </p>
      </div>
      <div class="segmented-control" role="group" aria-label="Chế độ xem bài học">
        <button
          type="button"
          class="segment-btn"
          data-lesson-mode="table"
          aria-pressed="${!isFlashcard}"
        >
          ${icons.table()}
          Bảng từ
        </button>
        <button
          type="button"
          class="segment-btn"
          data-lesson-mode="flashcard"
          aria-pressed="${isFlashcard}"
        >
          ${icons.cards()}
          Flashcard
        </button>
      </div>
    </div>

    <div class="lesson-toolbar">
      <div class="lesson-toolbar-group">
        <a class="btn btn-secondary btn-sm" href="#/cap/${detail.level}">
          ${icons.arrowLeft()}
          Danh sách bài ${escapeHtml(detail.levelCode)}
        </a>
        ${prevLessonMarkup}
        ${nextLessonMarkup}
      </div>
      <button
        type="button"
        class="learned-toggle"
        data-lesson-learned
        aria-pressed="${learned}"
        aria-label="${learned ? `Bỏ đánh dấu đã học ${detail.title} ${detail.levelCode}` : `Đánh dấu đã học ${detail.title} ${detail.levelCode}`}"
      >
        <span class="learned-check-box" aria-hidden="true">
          ${learned ? icons.check('icon-xs') : ''}
        </span>
        <span>Đã học</span>
      </button>
    </div>

    ${bodyMarkup}
  `;
}

export function bindLessonViewEvents(container, handlers) {
  const {
    isFlashcardReady = false,
    onModeChange,
    onToggleLearned,
    onFlip,
    onPrev,
    onNext,
  } = handlers;

  const statusEl = container.querySelector('[data-audio-status]');
  const updateAudioStatus = (message) => {
    if (!statusEl) return;
    if (message) {
      statusEl.textContent = message;
      statusEl.hidden = false;
    } else {
      statusEl.textContent = '';
      statusEl.hidden = true;
    }
  };

  container.querySelectorAll('[data-play-audio]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      playAudio({
        audioUrl: btn.dataset.audioUrl || '',
        fallbackText: btn.dataset.audioText || '',
        buttonEl: btn,
        onStatus: updateAudioStatus,
      });
    });
  });

  container.querySelectorAll('[data-lesson-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onModeChange(btn.dataset.lessonMode);
    });
  });

  const learnedBtn = container.querySelector('[data-lesson-learned]');
  if (learnedBtn) {
    learnedBtn.addEventListener('click', () => {
      onToggleLearned();
    });
  }

  const cardBtn = container.querySelector('[data-flashcard-flip]');
  if (cardBtn) {
    cardBtn.addEventListener('click', () => {
      onFlip('[data-flashcard-flip]');
    });
  }

  const flipBtn = container.querySelector('[data-flashcard-flip-btn]');
  if (flipBtn) {
    flipBtn.addEventListener('click', () => {
      onFlip('[data-flashcard-flip-btn]');
    });
  }

  const prevBtn = container.querySelector('[data-flashcard-prev]');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      onPrev('[data-flashcard-prev]');
    });
  }

  const nextBtn = container.querySelector('[data-flashcard-next]');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      onNext('[data-flashcard-next]');
    });
  }

  if (!isFlashcardReady) {
    return () => {};
  }

  function handleKeyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onNext('[data-flashcard-next]');
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onPrev('[data-flashcard-prev]');
    } else if (event.code === 'Space') {
      if (tag === 'BUTTON' || tag === 'A') {
        return;
      }
      event.preventDefault();
      onFlip('[data-flashcard-flip]');
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };
}
