// Trình phát âm cho từ vựng & câu ví dụ: ưu tiên file MP3 từ .apkg, tự dự phòng Web Speech API (zh-CN)

let currentAudio = null;
let currentButton = null;
let playToken = 0;

function clearActiveButton() {
  if (currentButton) {
    currentButton.classList.remove('is-playing');
    currentButton.removeAttribute('aria-busy');
    currentButton = null;
  }
}

export function stopAudio() {
  playToken += 1;

  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // Bỏ qua lỗi dừng audio trên trình duyệt cũ
    }
    currentAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ hủy speechSynthesis
    }
  }

  clearActiveButton();
}

function speakWithWebSpeech(text, token, onStatus) {
  if (
    !text ||
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof window.SpeechSynthesisUtterance === 'undefined'
  ) {
    clearActiveButton();
    onStatus?.('Không thể phát tệp âm thanh và trình duyệt không hỗ trợ đọc tự động.');
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const chineseVoice =
      voices.find((voice) => /^zh(-|_)?CN/i.test(voice.lang)) ||
      voices.find((voice) => /^zh/i.test(voice.lang));

    utterance.lang = 'zh-CN';
    utterance.rate = 0.85;
    if (chineseVoice) {
      utterance.voice = chineseVoice;
    }

    utterance.onend = () => {
      if (token === playToken) {
        clearActiveButton();
      }
    };

    utterance.onerror = () => {
      if (token === playToken) {
        clearActiveButton();
        onStatus?.('Không thể phát âm trên trình duyệt này. Vui lòng thử lại.');
      }
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    if (token === playToken) {
      clearActiveButton();
      onStatus?.('Không thể phát âm trên trình duyệt này. Vui lòng thử lại.');
    }
  }
}

export function playAudio({ audioUrl = '', fallbackText = '', buttonEl = null, onStatus = null } = {}) {
  stopAudio();
  const token = playToken;

  if (buttonEl) {
    currentButton = buttonEl;
    buttonEl.classList.add('is-playing');
    buttonEl.setAttribute('aria-busy', 'true');
  }

  onStatus?.('');

  if (audioUrl && typeof Audio !== 'undefined') {
    const audio = new Audio(audioUrl);
    currentAudio = audio;

    const handleFallback = () => {
      if (token !== playToken) {
        return;
      }
      currentAudio = null;
      speakWithWebSpeech(fallbackText, token, onStatus);
    };

    audio.addEventListener('ended', () => {
      if (token === playToken) {
        currentAudio = null;
        clearActiveButton();
      }
    });

    audio.addEventListener('error', handleFallback, { once: true });

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(handleFallback);
    }
    return;
  }

  speakWithWebSpeech(fallbackText, token, onStatus);
}
