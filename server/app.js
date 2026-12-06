import express from 'express';
import { MAX_MESSAGE_LENGTH, ROLEPLAY_SCENARIOS, findScenarioById } from './chatConfig.js';
import { ChatServiceError, generateChatReply } from './geminiService.js';

export function createApp({ generateReply = generateChatReply } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      configured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
    });
  });

  app.post('/api/chat', async (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        error: 'Dữ liệu gửi lên không hợp lệ.',
        code: 'INVALID_BODY',
      });
    }

    const mode = body.mode === 'roleplay' ? 'roleplay' : body.mode === 'qa' ? 'qa' : null;
    if (!mode) {
      return res.status(400).json({
        error: 'Chế độ trò chuyện không hợp lệ (chỉ hỗ trợ Hỏi đáp hoặc Đóng vai).',
        code: 'INVALID_MODE',
      });
    }

    const startScenario = Boolean(body.startScenario);
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (!rawMessage && !(mode === 'roleplay' && startScenario)) {
      return res.status(400).json({
        error: 'Vui lòng nhập nội dung câu hỏi hoặc lời thoại trước khi gửi.',
        code: 'EMPTY_MESSAGE',
      });
    }

    if (rawMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: `Tin nhắn tối đa ${MAX_MESSAGE_LENGTH} ký tự để đảm bảo phản hồi ổn định.`,
        code: 'MESSAGE_TOO_LONG',
      });
    }

    let scenarioId = null;
    if (mode === 'roleplay') {
      const requestedId = typeof body.scenarioId === 'string' ? body.scenarioId.trim() : '';
      const scenario = requestedId ? findScenarioById(requestedId) : ROLEPLAY_SCENARIOS[0];
      if (!scenario) {
        return res.status(400).json({
          error: 'Tình huống đóng vai được chọn không hợp lệ.',
          code: 'INVALID_SCENARIO',
        });
      }
      scenarioId = scenario.id;
    }

    try {
      const reply = await generateReply({
        mode,
        scenarioId,
        message: rawMessage,
        history: Array.isArray(body.history) ? body.history : [],
        startScenario,
      });

      return res.json({
        reply,
        mode,
        scenarioId,
      });
    } catch (error) {
      if (error instanceof ChatServiceError) {
        return res.status(error.status).json({
          error: error.message,
          code: error.code,
        });
      }

      return res.status(500).json({
        error: 'Máy chủ gặp sự cố khi xử lý yêu cầu. Bạn vui lòng thử lại sau.',
        code: 'INTERNAL_ERROR',
      });
    }
  });

  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        error: 'Định dạng JSON gửi lên không hợp lệ.',
        code: 'MALFORMED_JSON',
      });
    }
    return next(err);
  });

  return app;
}
