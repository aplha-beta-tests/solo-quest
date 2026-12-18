window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.services = window.SoloQuest.services || {};

(function () {
  let audioCtx = null;

  function getCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function isEnabled() {
    const storage = window.SoloQuest.services.storage;
    return storage ? storage.getState().soundEnabled !== false : true;
  }

  function playTone(freq, duration, type, delay, vol) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol || 0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function play(effect) {
    if (!isEnabled()) return;
    try {
      switch (effect) {
        case 'click':
          playTone(620, 0.06, 'triangle', 0, 0.06);
          break;
        case 'correct':
          playTone(523.25, 0.12, 'sine', 0, 0.12);
          playTone(659.25, 0.14, 'sine', 0.08, 0.12);
          playTone(783.99, 0.22, 'triangle', 0.16, 0.13);
          break;
        case 'wrong':
          playTone(300, 0.14, 'sawtooth', 0, 0.06);
          playTone(230, 0.22, 'sawtooth', 0.11, 0.06);
          break;
        case 'unlock':
          playTone(587.33, 0.12, 'triangle', 0, 0.12);
          playTone(739.99, 0.12, 'triangle', 0.1, 0.12);
          playTone(880, 0.16, 'triangle', 0.2, 0.12);
          playTone(1174.66, 0.3, 'sine', 0.3, 0.14);
          break;
        case 'complete':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
            playTone(f, 0.18, 'triangle', idx * 0.09, 0.12);
          });
          break;
      }
    } catch (e) {
      // Ignore audio errors when browser blocks autoplay
    }
  }

  function speakText(text, onStateChange) {
    if (!('speechSynthesis' in window)) {
      if (window.SoloQuest.app && window.SoloQuest.app.showToast) {
        window.SoloQuest.app.showToast('Бұл браузерде дауыстап оқу (TTS) қолдауы табылмады.', 'info');
      }
      return false;
    }

    try {
      window.speechSynthesis.cancel();
      const clean = String(text || '').replace(/\[.*?\]/g, '').trim();
      if (!clean) return false;

      const utter = new SpeechSynthesisUtterance(clean);
      const voices = window.speechSynthesis.getVoices();
      const kkVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('kk'));
      const ruVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ru'));

      if (kkVoice) {
        utter.voice = kkVoice;
        utter.lang = kkVoice.lang;
      } else {
        utter.lang = 'kk-KZ';
        if (!kkVoice && ruVoice && voices.length > 0) {
          // Inform user quietly if native Kazakh voice isn't installed on OS
          if (window.SoloQuest.app && window.SoloQuest.app.showToast) {
            window.SoloQuest.app.showToast('Ескерту: Құрылғыда қазақша дауыс пакеті орнатылмаса, браузер балама дауыспен оқуы мүмкін.', 'info');
          }
        }
      }
      utter.rate = 0.94;
      utter.pitch = 1.04;

      if (onStateChange) {
        utter.onstart = () => onStateChange(true);
        utter.onend = () => onStateChange(false);
        utter.onerror = () => onStateChange(false);
      }

      window.speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      if (onStateChange) onStateChange(false);
      return false;
    }
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function toggleSound() {
    const storage = window.SoloQuest.services.storage;
    const state = storage.getState();
    state.soundEnabled = !state.soundEnabled;
    storage.save();
    if (state.soundEnabled) play('click');
    return state.soundEnabled;
  }

  window.SoloQuest.services.sound = {
    play,
    speakText,
    stopSpeaking,
    toggleSound,
    isEnabled
  };
})();
