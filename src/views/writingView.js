import { icons } from '../icons.js';

export function renderWritingView() {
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

    <section class="writing-studio" aria-labelledby="writing-empty-title">
      <div class="tianzige-placeholder" role="img" aria-label="Khung ô điền tự giữ chỗ">
        <svg class="tianzige-svg" viewBox="0 0 280 280" fill="none" aria-hidden="true">
          <line x1="140" y1="0" x2="140" y2="280" stroke="#C7AD85" stroke-width="1" stroke-dasharray="6 6" />
          <line x1="0" y1="140" x2="280" y2="140" stroke="#C7AD85" stroke-width="1" stroke-dasharray="6 6" />
          <line x1="0" y1="0" x2="280" y2="280" stroke="#DECDB2" stroke-width="1" stroke-dasharray="4 6" />
          <line x1="280" y1="0" x2="0" y2="280" stroke="#DECDB2" stroke-width="1" stroke-dasharray="4 6" />
        </svg>
        <span class="tianzige-ghost-char" aria-hidden="true">永</span>
      </div>

      <div class="writing-info">
        <h2 id="writing-empty-title">Vùng tô chữ mờ chưa được kích hoạt</h2>
        <p class="empty-desc">
          Ở Lát 1, màn hình này chỉ hiển thị khung bố cục ô điền tự. Tính năng chọn từ để tách từng chữ Hán, vẽ nét mực bằng chuột (Hanzi Writer) và xóa nét vẽ sẽ được nối vào ở Lát 3.
        </p>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" disabled>
            ${icons.refresh()}
            Viết lại
          </button>
          <a class="btn btn-primary" href="#/cap/1">
            Chọn cấp độ HSK
            ${icons.arrowRight()}
          </a>
        </div>
      </div>
    </section>
  `;
}
