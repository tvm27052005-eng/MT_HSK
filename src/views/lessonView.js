import { icons } from '../icons.js';

export function renderLessonView(mode = 'table') {
  const isFlashcard = mode === 'flashcard';

  const bodyMarkup = isFlashcard
    ? `
      <section class="flashcard-empty-surface" aria-labelledby="flashcard-empty-title">
        <span class="flashcard-counter-placeholder tabular-nums">Chế độ Flashcard · 0 / 20</span>
        <div class="flashcard-ghost-hanzi" aria-hidden="true">汉字</div>
        <h2 id="flashcard-empty-title">Chưa có thẻ từ để lật</h2>
        <p class="empty-desc">
          Khung Flashcard đã sẵn sàng cho mặt trước (chữ Hán) và mặt sau (pinyin, âm Hán Việt, nghĩa tiếng Việt, ví dụ). Dữ liệu thẻ và thao tác lật/chuyển từ sẽ được ghép ở Lát 2.
        </p>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" disabled>
            ${icons.arrowLeft()}
            Từ trước
          </button>
          <button type="button" class="btn btn-primary" disabled>
            Lật thẻ
          </button>
          <button type="button" class="btn btn-secondary" disabled>
            Từ sau
            ${icons.arrowRight()}
          </button>
        </div>
      </section>
    `
    : `
      <section class="empty-surface" aria-labelledby="table-empty-title">
        <div class="empty-icon-box">
          ${icons.table('icon-lg')}
        </div>
        <h2 id="table-empty-title">Chưa có bảng từ vựng cho bài học này</h2>
        <p class="empty-desc">
          Tại đây sẽ hiển thị bảng 20 từ vựng của bài đang chọn với đủ 5 cột: Chữ Hán, Pinyin có dấu thanh, âm Hán Việt, nghĩa tiếng Việt và câu ví dụ, kèm nút chuyển sang Luyện viết cho từng từ.
        </p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#/cap/1">
            Xem Danh sách bài
            ${icons.arrowRight()}
          </a>
          <a class="btn btn-secondary" href="#/luyen-viet">
            ${icons.pen()}
            Mở khung Luyện viết
          </a>
        </div>
      </section>
    `;

  return `
    <div class="page-head">
      <div>
        <h1>Trang bài học</h1>
        <p class="page-subtitle">
          Chọn kiểu xem Bảng từ hoặc Flashcard cho từng bài 20 từ vựng.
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
    ${bodyMarkup}
  `;
}

export function bindLessonViewEvents(container, onModeChange) {
  const buttons = container.querySelectorAll('[data-lesson-mode]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      onModeChange(btn.dataset.lessonMode);
    });
  });
}
