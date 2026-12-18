window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.services = window.SoloQuest.services || {};

(function () {
  function isSupported() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function createSession(callbacks) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      return {
        supported: false,
        start: () => {
          if (callbacks && callbacks.onError) {
            callbacks.onError('Бұл браузерде сөйлеуді автоматты тану (Web Speech API) қолжетімді емес. Жауабыңды дауыстап айтып, төмендегі жолаққа жазып өзіңді бағалай аласың!');
          }
        },
        stop: () => {}
      };
    }

    const recognition = new Recognition();
    recognition.lang = 'kk-KZ';
    recognition.interimResults = true;
    recognition.continuous = true;

    let finalTranscript = '';
    let active = false;

    recognition.onstart = () => {
      active = true;
      if (callbacks && callbacks.onStart) callbacks.onStart();
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalTranscript += res[0].transcript + ' ';
        } else {
          interim += res[0].transcript;
        }
      }
      if (callbacks && callbacks.onTranscript) {
        callbacks.onTranscript((finalTranscript + interim).trim(), finalTranscript.trim());
      }
    };

    recognition.onerror = (event) => {
      active = false;
      let msg = 'Микрофонмен байланыс кезінде қате орын алды.';
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        msg = 'Микрофонға рұқсат берілмеді. Браузер баптауынан рұқсат беріңіз немесе төмендегі мәтін өрісін қолданыңыз.';
      } else if (event.error === 'no-speech') {
        msg = 'Дауыс анықталмады. Микрофонға жақындап, қайта сөйлеп көріңіз.';
      } else if (event.error === 'network') {
        msg = 'Сөзді тану қызметіне желі байланысы қажет. Қолмен жазып жаттығуды жалғастыра аласың.';
      }
      if (callbacks && callbacks.onError) callbacks.onError(msg);
    };

    recognition.onend = () => {
      active = false;
      if (callbacks && callbacks.onEnd) callbacks.onEnd(finalTranscript.trim());
    };

    return {
      supported: true,
      isActive: () => active,
      start: () => {
        finalTranscript = '';
        try {
          recognition.start();
        } catch (e) {
          if (callbacks && callbacks.onError) {
            callbacks.onError('Жазу басталмады. Қайта басып көріңіз немесе жауапты жазып тексеріңіз.');
          }
        }
      },
      stop: () => {
        try {
          recognition.stop();
        } catch (e) {}
      }
    };
  }

  window.SoloQuest.services.speech = {
    isSupported,
    createSession
  };
})();
