import { icons } from '../icons.js';
import { QA_SUGGESTIONS, ROLEPLAY_SCENARIOS } from '../chat/chatClient.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderScenarioBar(scenarioId, isLoading, hasMessages) {
  const activeScenario =
    ROLEPLAY_SCENARIOS.find((item) => item.id === scenarioId) || ROLEPLAY_SCENARIOS[0];

  const buttons = ROLEPLAY_SCENARIOS.map(
    (item) => `
      <button
        type="button"
        class="chat-scenario-btn"
        data-scenario-id="${escapeHtml(item.id)}"
        aria-pressed="${item.id === activeScenario.id}"
        ${isLoading ? 'disabled' : ''}
      >
        ${escapeHtml(item.title)}
      </button>
    `
  ).join('');

  return `
    <section class="chat-scenario-bar" aria-label="Chọn tình huống đóng vai HSK 1–3">
      <div class="chat-scenario-top">
        <span class="chat-scenario-label">Tình huống đóng vai:</span>
        <div class="chat-scenario-list" role="group" aria-label="Danh sách tình huống">
          ${buttons}
        </div>
        ${
          hasMessages
            ? `
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                data-chat-reset
                ${isLoading ? 'disabled' : ''}
              >
                ${icons.refresh('icon-xs')}
                Làm mới hội thoại
              </button>
            `
            : ''
        }
      </div>
      <p class="chat-scenario-summary">${escapeHtml(activeScenario.summary)}</p>
    </section>
  `;
}

function renderEmptyMessages({ mode, scenarioId, isLoading }) {
  if (mode === 'roleplay') {
    const activeScenario =
      ROLEPLAY_SCENARIOS.find((item) => item.id === scenarioId) || ROLEPLAY_SCENARIOS[0];

    return `
      <div class="chat-empty-state">
        <div class="empty-icon-box">
          ${icons.roleplay('icon-lg')}
        </div>
        <h2>Đóng vai: ${escapeHtml(activeScenario.title)}</h2>
        <p class="empty-desc">
          Trợ lý AI sẽ đối đáp bằng tiếng Trung giản thể trình độ HSK 1–3 và luôn kèm pinyin có dấu để bạn tiện theo dõi. Bạn có thể bấm nút bên dưới để trợ lý mở lời trước, hoặc tự gõ câu chào của mình.
        </p>
        <div class="btn-row">
          <button
            type="button"
            class="btn btn-primary"
            data-start-roleplay
            ${isLoading ? 'disabled' : ''}
          >
            ${icons.roleplay()}
            Bắt đầu đóng vai
          </button>
        </div>
      </div>
    `;
  }

  const suggestionButtons = QA_SUGGESTIONS.map(
    (question) => `
      <button
        type="button"
        class="chat-suggestion-btn"
        data-chat-suggestion="${escapeHtml(question)}"
        ${isLoading ? 'disabled' : ''}
      >
        ${escapeHtml(question)}
      </button>
    `
  ).join('');

  return `
    <div class="chat-empty-state">
      <div class="empty-icon-box">
        ${icons.chat('icon-lg')}
      </div>
      <h2>Hỏi đáp từ vựng &amp; ngữ pháp HSK 1–3</h2>
      <p class="empty-desc">
        Đặt câu hỏi bằng tiếng Việt (hoặc gõ trực tiếp từ tiếng Trung cần hỏi) để nhận giải thích ngắn gọn kèm câu ví dụ có pinyin và nghĩa.
      </p>
      <div class="chat-suggestions" aria-label="Câu hỏi gợi ý">
        ${suggestionButtons}
      </div>
    </div>
  `;
}

function renderMessageList({ mode, scenarioId, messages, isLoading }) {
  if (messages.length === 0 && !isLoading) {
    return renderEmptyMessages({ mode, scenarioId, isLoading });
  }

  const itemsMarkup = messages
    .map((msg) => {
      const isUser = msg.role === 'user';
      return `
        <article class="chat-msg ${isUser ? 'chat-msg-user' : 'chat-msg-assistant'}">
          <div class="chat-msg-role">${isUser ? 'Bạn' : 'Trợ lý MT HSK'}</div>
          <div class="chat-msg-text">${escapeHtml(msg.text)}</div>
        </article>
      `;
    })
    .join('');

  const loadingMarkup = isLoading
    ? `
      <div class="chat-msg chat-msg-assistant chat-msg-loading" role="status" aria-live="polite">
        <div class="chat-msg-role">Trợ lý MT HSK</div>
        <div class="chat-loading-line">
          <span class="chat-loading-dot" aria-hidden="true"></span>
          <span>Trợ lý đang soạn câu trả lời...</span>
        </div>
      </div>
    `
    : '';

  return `${itemsMarkup}${loadingMarkup}`;
}

export function renderChatView({
  mode = 'qa',
  scenarioId = 'restaurant',
  messages = [],
  isLoading = false,
  error = '',
  draft = '',
} = {}) {
  const isRoleplay = mode === 'roleplay';
  const hasMessages = messages.length > 0;
  const placeholder = isRoleplay
    ? 'Nhập lời thoại bằng tiếng Trung hoặc pinyin (nhấn Enter để gửi)...'
    : 'Nhập câu hỏi ngữ pháp hoặc từ vựng HSK 1–3 (ví dụ: 了 dùng thế nào?)...';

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
          ${isLoading ? 'disabled' : ''}
        >
          ${icons.chat()}
          Hỏi đáp
        </button>
        <button
          type="button"
          class="segment-btn"
          data-chat-mode="roleplay"
          aria-pressed="${isRoleplay}"
          ${isLoading ? 'disabled' : ''}
        >
          ${icons.roleplay()}
          Đóng vai
        </button>
      </div>
    </div>

    ${isRoleplay ? renderScenarioBar(scenarioId, isLoading, hasMessages) : ''}

    <section class="chat-workspace" aria-label="${isRoleplay ? 'Khung hội thoại đóng vai' : 'Khung hỏi đáp tiếng Trung'}">
      ${
        !isRoleplay && hasMessages
          ? `
            <div class="chat-workspace-bar">
              <span class="chat-workspace-note tabular-nums">${messages.length} tin nhắn trong phiên</span>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                data-chat-reset
                ${isLoading ? 'disabled' : ''}
              >
                ${icons.refresh('icon-xs')}
                Làm mới hội thoại
              </button>
            </div>
          `
          : ''
      }

      ${
        error
          ? `
            <div class="chat-error-banner" role="alert">
              <div class="chat-error-content">
                ${icons.alert()}
                <span>${escapeHtml(error)}</span>
              </div>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                data-chat-dismiss-error
              >
                Đóng
              </button>
            </div>
          `
          : ''
      }

      <div class="chat-messages" data-chat-messages>
        ${renderMessageList({ mode, scenarioId, messages, isLoading })}
      </div>

      <form class="chat-composer" data-chat-form>
        <label class="sr-only" for="chat-input-box">Nội dung tin nhắn gửi trợ lý AI</label>
        <textarea
          id="chat-input-box"
          class="chat-input"
          data-chat-input
          rows="2"
          maxlength="1000"
          placeholder="${escapeHtml(placeholder)}"
          ${isLoading ? 'disabled' : ''}
        >${escapeHtml(draft)}</textarea>
        <button
          type="submit"
          class="btn btn-primary chat-send-btn"
          data-chat-send
          ${isLoading ? 'disabled' : ''}
        >
          ${icons.send()}
          <span>${isLoading ? 'Đang gửi...' : 'Gửi'}</span>
        </button>
      </form>
    </section>
  `;
}

export function bindChatViewEvents(container, handlers) {
  if (typeof handlers === 'function') {
    container.querySelectorAll('[data-chat-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handlers(btn.dataset.chatMode);
      });
    });
    return;
  }

  const {
    onModeChange,
    onScenarioChange,
    onStartRoleplay,
    onSuggestionClick,
    onReset,
    onDismissError,
    onDraftChange,
    onSubmit,
  } = handlers;

  const messagesEl = container.querySelector('[data-chat-messages]');
  if (messagesEl) {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  container.querySelectorAll('[data-chat-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onModeChange?.(btn.dataset.chatMode);
    });
  });

  container.querySelectorAll('[data-scenario-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onScenarioChange?.(btn.dataset.scenarioId);
    });
  });

  const startBtn = container.querySelector('[data-start-roleplay]');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      onStartRoleplay?.();
    });
  }

  container.querySelectorAll('[data-chat-suggestion]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSuggestionClick?.(btn.dataset.chatSuggestion);
    });
  });

  const resetBtn = container.querySelector('[data-chat-reset]');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      onReset?.();
    });
  }

  const dismissBtn = container.querySelector('[data-chat-dismiss-error]');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      onDismissError?.();
    });
  }

  const inputEl = container.querySelector('[data-chat-input]');
  const formEl = container.querySelector('[data-chat-form]');

  if (inputEl) {
    inputEl.addEventListener('input', () => {
      onDraftChange?.(inputEl.value);
    });

    inputEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        formEl?.requestSubmit();
      }
    });
  }

  if (formEl) {
    formEl.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = inputEl ? inputEl.value : '';
      onSubmit?.(text);
    });
  }
}
