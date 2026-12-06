import { GoogleGenAI } from '@google/genai';
import { buildGeminiContents, buildSystemInstruction, findScenarioById } from './chatConfig.js';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export class ChatServiceError extends Error {
  constructor(status, message, code = 'CHAT_ERROR') {
    super(message);
    this.name = 'ChatServiceError';
    this.status = status;
    this.code = code;
  }
}

export function mapGeminiError(error) {
  if (error instanceof ChatServiceError) {
    return error;
  }

  const status = Number(error?.status || error?.statusCode || error?.code);
  const rawMessage = String(error?.message || error || '').toLowerCase();

  if (
    status === 429 ||
    rawMessage.includes('resource_exhausted') ||
    rawMessage.includes('quota') ||
    rawMessage.includes('rate limit') ||
    rawMessage.includes('too many requests')
  ) {
    return new ChatServiceError(
      429,
      'Trợ lý AI tạm thời chạm giới hạn lượt gọi miễn phí của Gemini. Bạn vui lòng chờ khoảng 1 phút rồi gửi lại nhé.',
      'RATE_LIMIT'
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    rawMessage.includes('api key not valid') ||
    rawMessage.includes('api_key_invalid') ||
    rawMessage.includes('unauthenticated') ||
    rawMessage.includes('permission_denied')
  ) {
    return new ChatServiceError(
      401,
      'Khóa Gemini API chưa hợp lệ hoặc chưa có quyền truy cập. Vui lòng kiểm tra lại GEMINI_API_KEY trong tệp .env phía máy chủ.',
      'INVALID_API_KEY'
    );
  }

  if (status === 404 || rawMessage.includes('not found')) {
    return new ChatServiceError(
      502,
      'Mô hình Gemini đang cấu hình hiện không khả dụng. Vui lòng kiểm tra lại biến GEMINI_MODEL phía máy chủ.',
      'MODEL_UNAVAILABLE'
    );
  }

  return new ChatServiceError(
    502,
    'Hiện chưa kết nối được với dịch vụ AI. Bạn vui lòng thử lại sau ít phút.',
    'UPSTREAM_ERROR'
  );
}

export async function generateChatReply({
  mode = 'qa',
  scenarioId = 'restaurant',
  message = '',
  history = [],
  startScenario = false,
} = {}) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new ChatServiceError(
      503,
      'Máy chủ chưa được cấu hình GEMINI_API_KEY. Hãy điền khóa vào tệp .env phía máy chủ rồi khởi động lại.',
      'MISSING_API_KEY'
    );
  }

  const scenario = mode === 'roleplay' ? findScenarioById(scenarioId) : null;
  const systemInstruction = buildSystemInstruction({ mode, scenario });
  const contents = buildGeminiContents({
    mode,
    scenario,
    history,
    message,
    startScenario,
  });

  const requestedModel = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  const config = {
    systemInstruction,
    temperature: mode === 'roleplay' ? 0.7 : 0.4,
    maxOutputTokens: 700,
  };

  try {
    const ai = new GoogleGenAI({ apiKey });
    let response;

    try {
      response = await ai.models.generateContent({
        model: requestedModel,
        contents,
        config,
      });
    } catch (firstError) {
      const mapped = mapGeminiError(firstError);
      if (mapped.code === 'MODEL_UNAVAILABLE' && requestedModel !== DEFAULT_MODEL) {
        response = await ai.models.generateContent({
          model: DEFAULT_MODEL,
          contents,
          config,
        });
      } else {
        throw firstError;
      }
    }

    const reply = typeof response?.text === 'string' ? response.text.trim() : '';
    if (!reply) {
      throw new ChatServiceError(
        502,
        'Trợ lý AI chưa trả về nội dung phù hợp. Bạn vui lòng diễn đạt lại câu hỏi nhé.',
        'EMPTY_RESPONSE'
      );
    }

    return reply;
  } catch (error) {
    throw mapGeminiError(error);
  }
}
