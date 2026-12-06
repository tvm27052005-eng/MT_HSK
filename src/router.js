// Điều hướng 5 màn hình bằng hash routing (#/, #/cap/1, #/bai-hoc, #/luyen-viet, #/chatbot)

export const HSK_LEVELS = [
  {
    id: 1,
    code: 'HSK 1',
    hanzi: '一级',
    lessons: 15,
    words: 300,
    summary: 'Từ vựng nền tảng chuẩn HSK 3.0, chia 20 từ mỗi bài để làm quen chữ Hán và pinyin.',
  },
  {
    id: 2,
    code: 'HSK 2',
    hanzi: '二级',
    lessons: 10,
    words: 200,
    summary: 'Mở rộng vốn từ giao tiếp hằng ngày, nối tiếp trực tiếp sau cấp độ HSK 1.',
  },
  {
    id: 3,
    code: 'HSK 3',
    hanzi: '三级',
    lessons: 25,
    words: 500,
    summary: 'Củng cố từ vựng sơ–trung cấp cho mục tiêu đạt chứng chỉ HSK 3 chuẩn mới.',
  },
];

export function parseRoute(hash = window.location.hash) {
  const cleaned = hash.replace(/^#/, '').trim() || '/';
  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;

  if (normalized === '/' || normalized === '/trang-chu') {
    return { name: 'home', path: '/', params: {} };
  }

  const levelMatch = normalized.match(/^\/cap\/([1-3])$/);
  if (levelMatch) {
    return {
      name: 'lessons',
      path: normalized,
      params: { level: Number(levelMatch[1]) },
    };
  }

  if (normalized === '/cap') {
    return { name: 'lessons', path: '/cap/1', params: { level: 1 } };
  }

  if (normalized === '/bai-hoc') {
    return { name: 'lesson', path: '/bai-hoc', params: {} };
  }

  if (normalized === '/luyen-viet') {
    return { name: 'writing', path: '/luyen-viet', params: {} };
  }

  if (normalized === '/chatbot') {
    return { name: 'chat', path: '/chatbot', params: {} };
  }

  return { name: 'not-found', path: normalized, params: {} };
}

export function createRouter(onRouteChange) {
  function handleChange() {
    const route = parseRoute(window.location.hash);
    onRouteChange(route);
  }

  window.addEventListener('hashchange', handleChange);

  return {
    start() {
      if (!window.location.hash) {
        window.history.replaceState(null, '', '#/');
      }
      handleChange();
    },
    navigate(path) {
      window.location.hash = `#${path}`;
    },
  };
}
