// Cấu hình tình huống đóng vai, giới hạn tin nhắn và system prompt cho 2 chế độ Chatbot HSK 1–3

export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_HISTORY_TURNS = 16;

export const ROLEPLAY_SCENARIOS = [
  {
    id: 'restaurant',
    title: 'Gọi món ở nhà hàng',
    summary: 'Bạn là khách; trợ lý đóng vai nhân viên phục vụ (hỏi món, đồ uống, thanh toán).',
    aiRole: 'nhân viên phục vụ tại một quán ăn Trung Quốc thân thiện',
    openingHint: 'Chào khách, mời xem thực đơn và hỏi khách muốn ăn uống gì.',
  },
  {
    id: 'shopping',
    title: 'Mua sắm & hỏi giá',
    summary: 'Bạn đi mua đồ; trợ lý đóng vai người bán hàng (hỏi kích cỡ, màu sắc, giá cả).',
    aiRole: 'nhân viên bán hàng ở cửa hàng tại Trung Quốc',
    openingHint: 'Chào khách và hỏi khách hôm nay muốn tìm mua gì.',
  },
  {
    id: 'directions',
    title: 'Hỏi đường đi lại',
    summary: 'Bạn hỏi đường đến nhà ga hoặc trường học; trợ lý đóng vai người dân địa phương.',
    aiRole: 'người dân địa phương nhiệt tình chỉ đường',
    openingHint: 'Chào bạn và hỏi bạn đang muốn đi đâu để chỉ đường giúp.',
  },
  {
    id: 'greeting',
    title: 'Làm quen bạn mới',
    summary: 'Trò chuyện làm quen tên, quốc tịch, sở thích và việc học tiếng Trung.',
    aiRole: 'sinh viên Trung Quốc lần đầu gặp bạn học người Việt Nam',
    openingHint: 'Chào bạn mới, tự giới thiệu tên và hỏi tên hoặc quê quán của bạn.',
  },
];

export function findScenarioById(scenarioId) {
  return ROLEPLAY_SCENARIOS.find((item) => item.id === scenarioId) || null;
}

export function buildSystemInstruction({ mode, scenario }) {
  if (mode === 'roleplay') {
    const activeScenario = scenario || ROLEPLAY_SCENARIOS[0];
    return [
      `Bạn là trợ lý luyện hội thoại tiếng Trung trình độ HSK 1–3 (chuẩn HSK 3.0) trên trang MT HSK.`,
      `Tình huống hiện tại: "${activeScenario.title}". Vai của bạn: ${activeScenario.aiRole}.`,
      `Quy tắc bắt buộc cho MỌI câu trả lời:`,
      `1. Chỉ dùng từ vựng và mẫu câu ngắn gọn, tự nhiên phù hợp trình độ HSK 1–3 bằng chữ Hán giản thể.`,
      `2. LUÔN trình bày chữ Hán giản thể ở dòng trên và ngay bên dưới ghi dòng Pinyin có dấu thanh đầy đủ (ví dụ:\n你好！请问你想吃什么？\nNǐ hǎo! Qǐngwèn nǐ xiǎng chī shénme?)`,
      `3. Có thể thêm chú thích tiếng Việt thật ngắn trong ngoặc nếu thật cần thiết, không giảng giải dài dòng, và kết thúc bằng 1 câu hỏi ngắn để người học đối đáp tiếp.`,
      `4. Không tự ý sửa lỗi ngữ pháp dài dòng hay đề xuất bài học khác ngoài tình huống đang đóng vai.`,
    ].join('\n');
  }

  return [
    `Bạn là trợ lý ôn thi tiếng Trung HSK 1–3 (chuẩn HSK 3.0) của MT HSK dành cho học sinh, sinh viên Việt Nam.`,
    `Quy tắc trả lời ở chế độ Hỏi đáp:`,
    `1. Giải thích từ vựng, cách dùng từ hoặc điểm ngữ pháp bằng tiếng Việt súc tích, dễ hiểu và đúng trọng tâm HSK 1–3.`,
    `2. Luôn kèm 1–2 câu ví dụ tiếng Trung giản thể trình độ HSK 1–3, mỗi ví dụ có đủ 3 phần: chữ Hán, pinyin có dấu thanh đầy đủ và nghĩa tiếng Việt.`,
    `3. Không bịa thông tin ngoài HSK 1–3; nếu câu hỏi không rõ hoặc ngoài phạm vi ôn thi HSK 1–3, hãy lịch sự hướng dẫn người học hỏi lại ngắn gọn hơn.`,
    `4. Không tự ý chấm điểm hay gợi ý lộ trình học cá nhân hóa.`,
  ].join('\n');
}

export function normalizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) {
    return [];
  }

  const cleaned = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') {
      continue;
    }
    const role = item.role === 'assistant' || item.role === 'model' ? 'model' : item.role === 'user' ? 'user' : null;
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, MAX_MESSAGE_LENGTH) : '';
    if (!role || !text) {
      continue;
    }
    cleaned.push({ role, text });
  }

  return cleaned.slice(-MAX_HISTORY_TURNS);
}

export function buildGeminiContents({ mode, scenario, history = [], message = '', startScenario = false }) {
  const normalizedHistory = normalizeHistory(history);
  const contents = normalizedHistory.map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.text }],
  }));

  if (mode === 'roleplay' && startScenario && !message) {
    const activeScenario = scenario || ROLEPLAY_SCENARIOS[0];
    contents.push({
      role: 'user',
      parts: [
        {
          text: `Hãy bắt đầu tình huống "${activeScenario.title}". ${activeScenario.openingHint} Nhớ viết chữ Hán giản thể kèm pinyin đầy đủ.`,
        },
      ],
    });
    return contents;
  }

  contents.push({
    role: 'user',
    parts: [{ text: message }],
  });

  return contents;
}
