import { icons } from '../icons.js';
import { HSK_LEVELS } from '../router.js';

export function renderLessonListView({ level = 1 } = {}) {
  const current = HSK_LEVELS.find((item) => item.id === level) || HSK_LEVELS[0];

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

  return `
    <div class="page-head">
      <div>
        <h1>Danh sách bài — ${current.code}</h1>
        <p class="page-subtitle tabular-nums">
          ${current.lessons} bài học · ${current.words} từ vựng chuẩn HSK 3.0 (20 từ mỗi bài)
        </p>
      </div>
      <nav class="segmented-control" aria-label="Chuyển cấp độ HSK">
        ${switcher}
      </nav>
    </div>

    <section class="empty-surface" aria-labelledby="lessons-empty-title">
      <div class="empty-icon-box">
        ${icons.list('icon-lg')}
      </div>
      <h2 id="lessons-empty-title">Danh sách ${current.lessons} bài của ${current.code} chưa được nạp dữ liệu</h2>
      <p class="empty-desc">
        Màn hình này hiện đang ở khung giữ chỗ của Lát 1. Khi hoàn thiện các lát tiếp theo, từng bài học (Bài 1 đến Bài ${current.lessons}) sẽ hiển thị tại đây cùng nút đánh dấu &ldquo;Đã học&rdquo; lưu trực tiếp trên trình duyệt.
      </p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#/bai-hoc">
          Mở khung Trang bài học
          ${icons.arrowRight()}
        </a>
        <a class="btn btn-secondary" href="#/">
          ${icons.arrowLeft()}
          Quay lại Trang chủ
        </a>
      </div>
    </section>
  `;
}
