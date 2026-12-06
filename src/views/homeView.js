import { icons } from '../icons.js';
import { HSK_LEVELS } from '../router.js';

function renderHeroEmblem() {
  return `
    <svg class="hero-emblem" viewBox="0 0 210 156" fill="none" role="img" aria-label="Họa tiết thư phòng Hán học">
      <rect x="6" y="6" width="198" height="144" rx="6" stroke="#C7932E" stroke-width="1.25" />
      <rect x="14" y="14" width="182" height="128" rx="3" stroke="#DECDB2" stroke-width="1" />
      <path d="M14 34H34V14M176 14V34H196M14 122H34V142M176 142V122H196" stroke="#C7932E" stroke-width="1.25" />
      <rect x="75" y="34" width="60" height="60" rx="4" fill="#A8241C" />
      <rect x="80" y="39" width="50" height="50" rx="2" stroke="#E8C677" stroke-width="1.25" />
      <text
        x="105"
        y="76"
        text-anchor="middle"
        fill="#FFFDF8"
        font-family="'Noto Serif SC', 'Noto Serif', Georgia, serif"
        font-size="34"
        font-weight="700"
      >漢</text>
      <text
        x="105"
        y="120"
        text-anchor="middle"
        fill="#78510B"
        font-family="'Be Vietnam Pro', sans-serif"
        font-size="11.5"
        font-weight="600"
        letter-spacing="1.6"
      >HSK 3.0 · SƠ CẤP</text>
    </svg>
  `;
}

export function renderHomeView() {
  const levelCards = HSK_LEVELS.map(
    (item) => `
      <a class="level-panel" href="#/cap/${item.id}">
        <div>
          <div class="level-panel-top">
            <div>
              <h3 class="level-title">${item.code}</h3>
              <p class="level-stats tabular-nums">${item.lessons} bài · ${item.words} từ</p>
            </div>
            <span class="level-hanzi" aria-hidden="true">${item.hanzi}</span>
          </div>
          <p class="level-desc">${item.summary}</p>
        </div>
        <span class="level-action">
          Mở danh sách bài
          ${icons.arrowRight()}
        </span>
      </a>
    `
  ).join('');

  return `
    <section class="home-hero">
      <div>
        <h1>Ôn thi HSK 1–3 mạch lạc mỗi ngày</h1>
        <p class="hero-lead">
          MT HSK tổng hợp 1.000 từ vựng chuẩn HSK 3.0 chia thành các bài nhỏ 20 từ, kết hợp bảng từ, flashcard, luyện tô chữ Hán và trợ lý AI — mở ra là học ngay, không cần đăng nhập.
        </p>
        <p class="hero-meta">
          Phiên bản dùng nội bộ cho lớp/nhóm: [CẦN ĐIỀN] · Số người dùng: [CẦN ĐIỀN]
        </p>
      </div>
      <div class="hero-emblem-wrap">
        ${renderHeroEmblem()}
      </div>
    </section>

    <section class="section-block" aria-labelledby="levels-heading">
      <div class="section-header">
        <h2 id="levels-heading">Chọn cấp độ HSK</h2>
        <span class="section-note tabular-nums">Tổng 50 bài · 1.000 từ vựng</span>
      </div>
      <div class="level-grid">
        ${levelCards}
      </div>
    </section>

    <section class="section-block" aria-labelledby="tools-heading">
      <div class="section-header">
        <h2 id="tools-heading">Ba công cụ học chính</h2>
        <span class="section-note">Chuyển nhanh tới từng khung màn hình</span>
      </div>
      <div class="tool-index">
        <a class="tool-index-item" href="#/bai-hoc">
          <span class="tool-index-head">
            ${icons.book()}
            Bảng từ &amp; Flashcard
          </span>
          <span class="tool-index-desc">Xem danh sách 20 từ theo bài hoặc lật thẻ ghi nhớ mặt chữ và nghĩa.</span>
        </a>
        <a class="tool-index-item" href="#/luyen-viet">
          <span class="tool-index-head">
            ${icons.pen()}
            Luyện tô chữ mờ
          </span>
          <span class="tool-index-desc">Tập tô chữ Hán trực tiếp bằng chuột trong khung điền tự.</span>
        </a>
        <a class="tool-index-item" href="#/chatbot">
          <span class="tool-index-head">
            ${icons.chat()}
            Chatbot Hỏi đáp &amp; Đóng vai
          </span>
          <span class="tool-index-desc">Giải thích từ vựng, ngữ pháp tiếng Việt và hội thoại theo tình huống.</span>
        </a>
      </div>
    </section>
  `;
}
