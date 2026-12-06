// Giao tiếp với máy chủ Express /api/chat (không chứa API key ở phía trình duyệt)

export const ROLEPLAY_SCENARIOS = [
  {
    id: 'restaurant',
    title: 'Gọi món ở nhà hàng',
    summary: 'Bạn là khách; trợ lý đóng vai nhân viên phục vụ (hỏi món, đồ uống, thanh toán).',
  },
  {
    id: 'shopping',
    title: 'Mua sắm & hỏi giá',
    summary: 'Bạn đi mua đồ; trợ lý đóng vai người bán hàng (hỏi kích cỡ, màu sắc, giá cả).',
  },
  {
    id: 'directions',
    title: 'Hỏi đường đi lại',
    summary: 'Bạn hỏi đường đến nhà ga hoặc trường học; trợ lý đóng vai người dân địa phương.',
  },
  {
    id: 'greeting',
    title: 'Làm quen bạn mới',
    summary: 'Trò chuyện làm quen tên, quốc tịch, sở thích và việc học tiếng Trung.',
  },
];

export const QA_SUGGESTIONS = [
  '了 dùng thế nào?',
  'Phân biệt 二 và 两 khi đếm số',
  'Cách dùng 在 để nói đang làm một việc',
];

const REQUEST_TIMEOUT_MS = 35000;

export async function sendChatMessage({
  mode = 'qa',
  scenarioId = 'restaurant',
  message = '',
  history = [],
  startScenario = false,
} = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mode,
        scenarioId: mode === 'roleplay' ? scenarioId : undefined,
        message,
        history,
        startScenario,
      }),
      signal: controller.signal,
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const serverMessage =
        typeof data?.error === 'string' && data.error.trim()
          ? data.error.trim()
          : 'Không thể kết nối tới trợ lý AI lúc này. Bạn vui lòng thử lại sau.';
      const err = new Error(serverMessage);
      err.status = response.status;
      err.code = data?.code || 'REQUEST_FAILED';
      throw err;
    }

    if (!data || typeof data.reply !== 'string' || !data.reply.trim()) {
      throw new Error('Trợ lý AI chưa trả về câu trả lời hợp lệ. Vui lòng thử gửi lại.');
    }

    return {
      reply: data.reply.trim(),
      mode: data.mode || mode,
      scenarioId: data.scenarioId || null,
    };
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Yêu cầu phản hồi quá lâu. Vui lòng kiểm tra mạng và thử gửi lại.');
    }
    if (error instanceof TypeError) {
      throw new Error(
        'Chưa kết nối được với máy chủ API (/api/chat). Hãy chắc chắn bạn đã chạy lệnh "npm run server".'
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
