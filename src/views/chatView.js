import { icons } from '../icons.js';

export function renderChatView(mode = 'qa') {
  const isRoleplay = mode === 'roleplay';

  const heading = isRoleplay
    ? 'Khung hội thoại đóng vai chưa kết nối AI'
    : 'Khung hỏi đáp ngữ pháp & từ vựng chưa kết nối AI';

  const description = isRoleplay
    ? 'Ở chế độ Đóng vai, bạn sẽ chọn một tình huống giao tiếp HSK 1–3 để luyện đối đáp với trợ lý AI. Mỗi câu trả lời của trợ lý sẽ có đủ chữ Hán kèm pinyin để tiện theo dõi.'
    : 'Ở chế độ Hỏi đáp, bạn có thể đặt câu hỏi về từ vựng hoặc ngữ pháp (ví dụ: “了 dùng thế nào?”) và nhận lời giải thích bằng tiếng Việt kèm câu ví dụ tiếng Trung.';

  return `
    <div class="page-head">
      <div>
        <h1>Trợ lý AI tiếng Trung</h1>
        <p class="page-subtitle">
          Hai chế độ hỗ trợ học HSK 1–3: Hỏi đáp tiếng Việt và Đóng vai hội thoại bằng chữ.
        </p>
      </div>
      <div class="segmented-control" role="group" aria-label="Chế độ Chatbot">
        <button
          type="button"
          class="segment-btn"
          data-chat-mode="qa"
          aria-pressed="${!isRoleplay}"
        >
          ${icons.chat()}
          Hỏi đáp
        </button>
        <button
          type="button"
          class="segment-btn"
          data-chat-mode="roleplay"
          aria-pressed="${isRoleplay}"
        >
          ${icons.roleplay()}
          Đóng vai
        </button>
      </div>
    </div>

    <section class="empty-surface" aria-labelledby="chat-empty-title">
      <div class="empty-icon-box">
        ${isRoleplay ? icons.roleplay('icon-lg') : icons.chat('icon-lg')}
      </div>
      <h2 id="chat-empty-title">${heading}</h2>
      <p class="empty-desc">${description}</p>
      <p class="empty-desc">
        Form nhập tin nhắn và kết nối máy chủ Express gọi Gemini API sẽ được triển khai ở Lát 5. API key sẽ chỉ lưu ở phía máy chủ và không lộ ra trình duyệt.
      </p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#/">
          ${icons.arrowLeft()}
          Quay lại Trang chủ
        </a>
        <a class="btn btn-secondary" href="#/bai-hoc">
          Mở khung Trang bài học
        </a>
      </div>
    </section>
  `;
}

export function bindChatViewEvents(container, onModeChange) {
  const buttons = container.querySelectorAll('[data-chat-mode]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      onModeChange(btn.dataset.chatMode);
    });
  });
}
