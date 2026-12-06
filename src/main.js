import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';

import { icons } from './icons.js';
import { createRouter } from './router.js';
import { renderHomeView } from './views/homeView.js';
import { renderLessonListView } from './views/lessonListView.js';
import { bindLessonViewEvents, renderLessonView } from './views/lessonView.js';
import { renderWritingView } from './views/writingView.js';
import { bindChatViewEvents, renderChatView } from './views/chatView.js';

const NAV_ITEMS = [
  { id: 'home', label: 'Trang chủ', href: '#/', icon: icons.home },
  { id: 'lessons', label: 'Danh sách bài', href: '#/cap/1', icon: icons.list },
  { id: 'lesson', label: 'Bài học', href: '#/bai-hoc', icon: icons.book },
  { id: 'writing', label: 'Luyện viết', href: '#/luyen-viet', icon: icons.pen },
  { id: 'chat', label: 'Chatbot', href: '#/chatbot', icon: icons.chat },
];

const uiState = {
  lessonMode: 'table',
  chatMode: 'qa',
  currentRoute: null,
};

function renderShell() {
  const navMarkup = NAV_ITEMS.map(
    (item) => `
      <a class="nav-link" href="${item.href}" data-nav-id="${item.id}">
        ${item.icon()}
        <span>${item.label}</span>
      </a>
    `
  ).join('');

  return `
    <div class="heritage-rule" aria-hidden="true"></div>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand-link" href="#/" aria-label="MT HSK — Về trang chủ">
          <span class="brand-seal" aria-hidden="true">MT</span>
          <span class="brand-name">MT HSK</span>
        </a>
        <nav class="primary-nav" aria-label="Điều hướng chính">
          ${navMarkup}
        </nav>
      </div>
    </header>
    <main id="main-content" class="main-content" tabindex="-1"></main>
    <footer class="site-footer">
      <div class="footer-inner">
        <div>
          <span class="footer-brand">MT HSK</span>
          <span> · Ôn thi tiếng Trung HSK 1–3 (chuẩn 3.0) · Nhóm nội bộ: [CẦN ĐIỀN]</span>
        </div>
        <div class="footer-credit">
          Nguồn từ điển: CC-CEDICT &amp; CVDICT · Giấy phép
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noopener noreferrer"
          >CC BY-SA 4.0</a>
        </div>
      </div>
    </footer>
  `;
}

function renderNotFoundView(path) {
  return `
    <section class="empty-surface" aria-labelledby="not-found-title">
      <div class="empty-icon-box">
        ${icons.home('icon-lg')}
      </div>
      <h1 id="not-found-title">Không tìm thấy màn hình này</h1>
      <p class="empty-desc">
        Đường dẫn <code>${path.replace(/[<>&"]/g, '')}</code> chưa tồn tại trong MT HSK. Bạn có thể quay về Trang chủ để chọn cấp độ HSK 1–3.
      </p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#/">
          ${icons.arrowLeft()}
          Về Trang chủ
        </a>
      </div>
    </section>
  `;
}

const appRoot = document.getElementById('app');
appRoot.innerHTML = renderShell();

const mainEl = document.getElementById('main-content');

function updateActiveNav(routeName) {
  const links = appRoot.querySelectorAll('[data-nav-id]');
  links.forEach((link) => {
    if (link.dataset.navId === routeName) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function renderCurrentView(route) {
  uiState.currentRoute = route;
  updateActiveNav(route.name);

  let html = '';
  let pageTitle = 'MT HSK — Ôn thi tiếng Trung HSK 1–3';

  switch (route.name) {
    case 'home':
      html = renderHomeView();
      pageTitle = 'MT HSK — Trang chủ';
      break;
    case 'lessons':
      html = renderLessonListView(route.params);
      pageTitle = `MT HSK — Danh sách bài HSK ${route.params.level}`;
      break;
    case 'lesson':
      html = renderLessonView(uiState.lessonMode);
      pageTitle = 'MT HSK — Trang bài học';
      break;
    case 'writing':
      html = renderWritingView();
      pageTitle = 'MT HSK — Luyện viết chữ Hán';
      break;
    case 'chat':
      html = renderChatView(uiState.chatMode);
      pageTitle = 'MT HSK — Trợ lý AI tiếng Trung';
      break;
    default:
      html = renderNotFoundView(route.path);
      pageTitle = 'MT HSK — Không tìm thấy trang';
      break;
  }

  document.title = pageTitle;
  mainEl.innerHTML = `<div class="view-container">${html}</div>`;

  if (route.name === 'lesson') {
    bindLessonViewEvents(mainEl, (nextMode) => {
      if (nextMode !== uiState.lessonMode) {
        uiState.lessonMode = nextMode;
        renderCurrentView(route);
      }
    });
  } else if (route.name === 'chat') {
    bindChatViewEvents(mainEl, (nextMode) => {
      if (nextMode !== uiState.chatMode) {
        uiState.chatMode = nextMode;
        renderCurrentView(route);
      }
    });
  }
}

const router = createRouter(renderCurrentView);
router.start();
