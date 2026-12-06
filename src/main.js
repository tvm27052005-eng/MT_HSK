import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';

import { icons } from './icons.js';
import { createRouter } from './router.js';
import { stopAudio } from './audio/player.js';
import { sendChatMessage } from './chat/chatClient.js';
import {
  extractHanziChars,
  findWordEntry,
  getDefaultWritingContext,
  getLessonDetail,
} from './data/lessons.js';
import {
  getLastOpenedLesson,
  isLessonLearned,
  saveLastOpenedLesson,
  toggleLessonLearned,
} from './storage/progress.js';
import { renderHomeView } from './views/homeView.js';
import {
  bindLessonListViewEvents,
  renderLessonListView,
} from './views/lessonListView.js';
import { bindLessonViewEvents, renderLessonView } from './views/lessonView.js';
import {
  bindWritingViewEvents,
  renderWritingView,
} from './views/writingView.js';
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
  activeLessonKey: null,
  cardIndex: 0,
  isFlipped: false,
  activeWritingKey: null,
  writingCharIndex: 0,
  cleanupViewEvents: null,
  chat: {
    scenarioId: 'restaurant',
    isLoading: false,
    error: '',
    draft: '',
    histories: {
      qa: [],
      roleplay: [],
    },
  },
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

function resolveActiveLesson(params) {
  if (params?.level && params?.lesson) {
    const detail = getLessonDetail(params.level, params.lesson);
    if (detail) {
      saveLastOpenedLesson(detail.level, detail.lesson);
      return detail;
    }
  }

  const last = getLastOpenedLesson();
  return getLessonDetail(last.level, last.lesson) || getLessonDetail(1, 1);
}

function resolveWritingContext(params) {
  const last = getLastOpenedLesson();
  const preferredLevel = params?.level || last.level || 1;
  const preferredLesson = params?.lesson || last.lesson || 1;

  let entry = null;
  if (params?.word) {
    entry = findWordEntry(params.word, {
      level: params.level,
      lesson: params.lesson,
    });

    if (!entry) {
      const customChars = extractHanziChars(params.word);
      const fallbackLesson =
        getLessonDetail(preferredLevel, preferredLesson)?.isReady
          ? getLessonDetail(preferredLevel, preferredLesson)
          : getLessonDetail(1, 1);

      if (customChars.length > 0) {
        return {
          word: {
            hanzi: params.word,
            pinyin: '',
            hanViet: '',
            meaning: '',
          },
          chars: customChars,
          level: fallbackLesson?.level || 1,
          lesson: fallbackLesson?.lesson || 1,
          levelCode: fallbackLesson?.levelCode || 'HSK 1',
          lessonTitle: fallbackLesson?.title || 'Bài 1',
          lessonWords: fallbackLesson?.words || [],
          backHref: `#/bai-hoc/${fallbackLesson?.level || 1}/${fallbackLesson?.lesson || 1}`,
        };
      }
    }
  }

  if (!entry) {
    entry = getDefaultWritingContext({
      level: preferredLevel,
      lesson: preferredLesson,
    });
  }

  if (!entry) {
    return null;
  }

  const chars = extractHanziChars(entry.word.hanzi);
  return {
    ...entry,
    chars,
    backHref: `#/bai-hoc/${entry.level}/${entry.lesson}`,
  };
}

function renderCurrentView(route, options = {}) {
  const { animate = true, restoreFocusSelector = null } = options;

  stopAudio();

  if (typeof uiState.cleanupViewEvents === 'function') {
    uiState.cleanupViewEvents();
    uiState.cleanupViewEvents = null;
  }

  uiState.currentRoute = route;
  updateActiveNav(route.name);

  let html = '';
  let pageTitle = 'MT HSK — Ôn thi tiếng Trung HSK 1–3';
  let lessonDetail = null;
  let writingContext = null;

  switch (route.name) {
    case 'home':
      html = renderHomeView();
      pageTitle = 'MT HSK — Trang chủ';
      break;
    case 'lessons':
      html = renderLessonListView(route.params);
      pageTitle = `MT HSK — Danh sách bài HSK ${route.params.level}`;
      break;
    case 'lesson': {
      lessonDetail = resolveActiveLesson(route.params);
      const lessonKey = lessonDetail
        ? `${lessonDetail.level}-${lessonDetail.lesson}`
        : null;

      if (lessonKey !== uiState.activeLessonKey) {
        uiState.activeLessonKey = lessonKey;
        uiState.cardIndex = 0;
        uiState.isFlipped = false;
      }

      const maxIndex = Math.max(0, (lessonDetail?.words.length || 1) - 1);
      if (uiState.cardIndex > maxIndex) {
        uiState.cardIndex = 0;
        uiState.isFlipped = false;
      }

      html = renderLessonView({
        detail: lessonDetail,
        mode: uiState.lessonMode,
        cardIndex: uiState.cardIndex,
        isFlipped: uiState.isFlipped,
        learned: lessonDetail
          ? isLessonLearned(lessonDetail.level, lessonDetail.lesson)
          : false,
      });
      pageTitle = lessonDetail
        ? `MT HSK — ${lessonDetail.levelCode} · ${lessonDetail.title}`
        : 'MT HSK — Trang bài học';
      break;
    }
    case 'writing': {
      writingContext = resolveWritingContext(route.params);
      const writingKey = writingContext
        ? `${writingContext.level}-${writingContext.lesson}-${writingContext.word.hanzi}`
        : null;

      if (writingKey !== uiState.activeWritingKey) {
        uiState.activeWritingKey = writingKey;
        uiState.writingCharIndex = 0;
      }

      const maxCharIdx = Math.max(0, (writingContext?.chars.length || 1) - 1);
      if (uiState.writingCharIndex > maxCharIdx) {
        uiState.writingCharIndex = 0;
      }

      html = renderWritingView(
        writingContext
          ? { ...writingContext, charIndex: uiState.writingCharIndex }
          : null
      );
      pageTitle = writingContext
        ? `MT HSK — Luyện viết: ${writingContext.word.hanzi}`
        : 'MT HSK — Luyện viết chữ Hán';
      break;
    }
    case 'chat':
      html = renderChatView({
        mode: uiState.chatMode,
        scenarioId: uiState.chat.scenarioId,
        messages: uiState.chat.histories[uiState.chatMode],
        isLoading: uiState.chat.isLoading,
        error: uiState.chat.error,
        draft: uiState.chat.draft,
      });
      pageTitle = 'MT HSK — Trợ lý AI tiếng Trung';
      break;
    default:
      html = renderNotFoundView(route.path);
      pageTitle = 'MT HSK — Không tìm thấy trang';
      break;
  }

  document.title = pageTitle;
  const containerClass = animate ? 'view-container' : 'view-container-static';
  mainEl.innerHTML = `<div class="${containerClass}">${html}</div>`;

  if (restoreFocusSelector) {
    const focusEl = mainEl.querySelector(restoreFocusSelector);
    if (focusEl && typeof focusEl.focus === 'function') {
      focusEl.focus({ preventScroll: true });
    }
  }

  if (route.name === 'lessons') {
    bindLessonListViewEvents(mainEl, (level, lesson) => {
      toggleLessonLearned(level, lesson);
      renderCurrentView(route, {
        animate: false,
        restoreFocusSelector: `[data-toggle-learned="${level}-${lesson}"]`,
      });
    });
  } else if (route.name === 'lesson' && lessonDetail) {
    const totalWords = lessonDetail.words.length;
    uiState.cleanupViewEvents = bindLessonViewEvents(mainEl, {
      isFlashcardReady: uiState.lessonMode === 'flashcard' && totalWords > 0,
      onModeChange(nextMode) {
        if (nextMode !== uiState.lessonMode) {
          uiState.lessonMode = nextMode;
          uiState.isFlipped = false;
          renderCurrentView(route, {
            animate: false,
            restoreFocusSelector: `[data-lesson-mode="${nextMode}"]`,
          });
        }
      },
      onToggleLearned() {
        toggleLessonLearned(lessonDetail.level, lessonDetail.lesson);
        renderCurrentView(route, {
          animate: false,
          restoreFocusSelector: '[data-lesson-learned]',
        });
      },
      onFlip(sourceSelector = null) {
        if (totalWords === 0) return;
        uiState.isFlipped = !uiState.isFlipped;
        renderCurrentView(route, {
          animate: false,
          restoreFocusSelector: sourceSelector,
        });
      },
      onPrev(sourceSelector = null) {
        if (totalWords === 0 || uiState.cardIndex <= 0) return;
        uiState.cardIndex -= 1;
        uiState.isFlipped = false;
        renderCurrentView(route, {
          animate: false,
          restoreFocusSelector: sourceSelector,
        });
      },
      onNext(sourceSelector = null) {
        if (totalWords === 0 || uiState.cardIndex >= totalWords - 1) return;
        uiState.cardIndex += 1;
        uiState.isFlipped = false;
        renderCurrentView(route, {
          animate: false,
          restoreFocusSelector: sourceSelector,
        });
      },
    });
  } else if (route.name === 'writing' && writingContext) {
    const totalChars = writingContext.chars.length;
    uiState.cleanupViewEvents = bindWritingViewEvents(mainEl, {
      onCharIndexChange(nextTarget, sourceSelector = null) {
        let nextIndex = uiState.writingCharIndex;
        if (nextTarget === 'prev') {
          nextIndex = Math.max(0, uiState.writingCharIndex - 1);
        } else if (nextTarget === 'next') {
          nextIndex = Math.min(totalChars - 1, uiState.writingCharIndex + 1);
        } else if (Number.isInteger(nextTarget)) {
          nextIndex = Math.min(Math.max(nextTarget, 0), totalChars - 1);
        }

        if (nextIndex !== uiState.writingCharIndex) {
          uiState.writingCharIndex = nextIndex;
          renderCurrentView(route, {
            animate: false,
            restoreFocusSelector: sourceSelector,
          });
        }
      },
    });
  } else if (route.name === 'chat') {
    const rerenderChat = (focusSelector = null) => {
      if (uiState.currentRoute?.name === 'chat') {
        renderCurrentView(uiState.currentRoute, {
          animate: false,
          restoreFocusSelector: focusSelector,
        });
      }
    };

    const runChatRequest = async ({ message = '', startScenario = false } = {}) => {
      if (uiState.chat.isLoading) {
        return;
      }

      const activeMode = uiState.chatMode;
      const activeScenarioId = uiState.chat.scenarioId;
      const targetHistory = uiState.chat.histories[activeMode];
      const historySnapshot = targetHistory.map((item) => ({ ...item }));

      if (message) {
        targetHistory.push({ role: 'user', text: message });
        uiState.chat.draft = '';
      }

      uiState.chat.isLoading = true;
      uiState.chat.error = '';
      rerenderChat();

      try {
        const result = await sendChatMessage({
          mode: activeMode,
          scenarioId: activeScenarioId,
          message,
          history: historySnapshot,
          startScenario,
        });
        targetHistory.push({ role: 'assistant', text: result.reply });
      } catch (err) {
        uiState.chat.error =
          err?.message || 'Hiện chưa thể kết nối trợ lý AI. Bạn vui lòng thử lại.';
      } finally {
        uiState.chat.isLoading = false;
        rerenderChat('[data-chat-input]');
      }
    };

    bindChatViewEvents(mainEl, {
      onModeChange(nextMode) {
        if (uiState.chat.isLoading || nextMode === uiState.chatMode) {
          return;
        }
        uiState.chatMode = nextMode;
        uiState.chat.error = '';
        rerenderChat(`[data-chat-mode="${nextMode}"]`);
      },
      onScenarioChange(nextScenarioId) {
        if (uiState.chat.isLoading || nextScenarioId === uiState.chat.scenarioId) {
          return;
        }
        uiState.chat.scenarioId = nextScenarioId;
        uiState.chat.histories.roleplay = [];
        uiState.chat.error = '';
        uiState.chat.draft = '';
        rerenderChat(`[data-scenario-id="${nextScenarioId}"]`);
      },
      onStartRoleplay() {
        runChatRequest({ startScenario: true });
      },
      onSuggestionClick(question) {
        runChatRequest({ message: question });
      },
      onReset() {
        if (uiState.chat.isLoading) {
          return;
        }
        uiState.chat.histories[uiState.chatMode] = [];
        uiState.chat.error = '';
        uiState.chat.draft = '';
        rerenderChat('[data-chat-input]');
      },
      onDismissError() {
        uiState.chat.error = '';
        rerenderChat('[data-chat-input]');
      },
      onDraftChange(value) {
        uiState.chat.draft = value;
      },
      onSubmit(rawText) {
        const trimmed = String(rawText || '').trim();
        if (!trimmed) {
          uiState.chat.error = 'Vui lòng nhập nội dung câu hỏi hoặc lời thoại trước khi gửi.';
          rerenderChat('[data-chat-input]');
          return;
        }
        runChatRequest({ message: trimmed });
      },
    });
  }
}

const router = createRouter(renderCurrentView);
router.start();
