window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  let selectedCatId = 'sp1';
  let selectedTopicIdx = 0;

  function render(container) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const speechSvc = window.SoloQuest.services.speech;
    const effects = window.SoloQuest.components.effects;
    const mascot = window.SoloQuest.components.mascot;
    const esc = window.SoloQuest.components.taskEngine.escapeHtml;

    const categories = storage.getSpeakingCategories();
    const state = storage.getState();
    const activeCat = categories.find((c) => c.id === selectedCatId) || categories[0];
    const topics = activeCat.topics || [];
    if (selectedTopicIdx >= topics.length) selectedTopicIdx = 0;
    const topic = topics[selectedTopicIdx] || topics[0];
    const supported = speechSvc.isSupported();

    let isRecording = false;
    let recSeconds = 0;
    let recTimer = null;
    let activeSession = null;

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <span class="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-black uppercase">🎙️ Сөйлеу дағдыларын дамыту</span>
          <h2 class="text-3xl font-black text-slate-900 mt-1">Сөйлеу зертханасы (10 бағыт)</h2>
          <p class="text-sm font-semibold text-slate-600 mt-1">Дауыстап сөйле, айтылымды жаттықтыр, үлгі жауаппен салыстыр және өзіңді бағала!</p>
        </div>
        <div class="px-4 py-2.5 rounded-2xl bg-white border-2 border-purple-200 shadow-sm text-sm font-extrabold text-purple-800">
          Орындалған жаттығулар: <span class="text-coral-600">${state.speakingHistory.length}</span>
        </div>
      </div>

      <!-- 10 Speaking Categories Selector -->
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
        ${categories
          .map((c) => {
            const active = c.id === activeCat.id;
            return `
            <button data-cat-id="${c.id}" class="sp-cat-btn p-3 rounded-2xl border-2 text-left transition ${
              active ? 'bg-gradient-to-br ' + c.color + ' text-white border-transparent shadow-lg scale-[1.02]' : 'bg-white border-slate-200 hover:border-cyan-400 text-slate-800'
            }">
              <div class="flex items-center justify-between mb-1">
                <span class="text-xl">${c.icon}</span>
                <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'}">#${c.number}</span>
              </div>
              <div class="font-extrabold text-xs leading-tight">${esc(c.title)}</div>
            </button>`;
          })
          .join('')}
      </div>

      <!-- Main Studio & Tips Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Studio Workspace -->
        <div class="lg:col-span-8 quest-card p-6">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <span class="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-black">${activeCat.number}. ${esc(activeCat.title)}</span>
              <h3 class="text-xl md:text-2xl font-black text-slate-900 mt-1">${esc(topic.title)}</h3>
            </div>
            ${
              topics.length > 1
                ? `<div class="flex gap-2">
                    ${topics
                      .map(
                        (t, idx) => `<button data-t-idx="${idx}" class="sp-topic-btn px-3 py-1.5 rounded-xl text-xs font-black ${
                          idx === selectedTopicIdx ? 'bg-amber-400 text-slate-900' : 'bg-slate-100 text-slate-600 hover:bg-amber-100'
                        }">${idx + 1}-тақырып (${t.grade}-сын.)</button>`
                      )
                      .join('')}
                  </div>`
                : `<span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black">${topic.grade}-сынып</span>`
            }
          </div>

          ${topic.sceneSvg ? `<div class="mt-4">${effects.getSceneSvg(topic.sceneSvg)}</div>` : ''}

          <div class="mt-4 p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-cyan-50 border-2 border-cyan-200">
            <p class="font-extrabold text-slate-900 whitespace-pre-line leading-relaxed">${esc(topic.prompt)}</p>
          </div>

          <!-- Pronunciation / TTS Helper -->
          <div class="mt-4 p-3.5 rounded-2xl bg-purple-50 border border-purple-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="text-xs font-black text-purple-800 uppercase">🔊 Дыбысталуын және ырғағын тыңда:</div>
              <p class="text-sm font-bold text-slate-800 mt-0.5 italic">«${esc(topic.pronounceText || topic.prompt)}»</p>
            </div>
            <button id="sp-tts-btn" class="btn-quest btn-purple text-xs py-2 px-4 shrink-0">Тыңдау ▶</button>
          </div>

          <!-- Microphone & Recording Panel -->
          <div class="mt-5 p-5 rounded-2xl bg-white border-2 border-slate-200 shadow-inner space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-3">
                <button id="sp-mic-btn" class="btn-quest ${supported ? 'btn-coral' : 'btn-soft'}">
                  <span id="sp-mic-icon">🎙️</span>
                  <span id="sp-mic-label">${supported ? 'Сөйлеуді жазу (Микрофон)' : 'Микрофон тануы бұл браузерде жоқ'}</span>
                </button>
                <span id="sp-timer" class="hidden px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 font-black text-sm">🔴 00:00</span>
              </div>
              <button id="sp-sample-toggle" class="btn-quest btn-soft text-xs py-2 px-3.5">💡 Үлгі жауапты қарау</button>
            </div>

            <p id="sp-rec-status" class="text-xs font-bold text-slate-500">
              ${
                supported
                  ? 'Микрофонды қосып қазақ тілінде жауап бер. Сөйлеуді тану нәтижесі шамамен көрсетіледі — қажет болса мәтінді қолмен түзете аласың.'
                  : 'Ескерту: Бұл браузер Web Speech API сөз тануын қолдамайды. Дауыстап жаттығу жасап, өз жауабыңды төмендегі жолаққа жазып өзіңді бағала!'
              }
            </p>

            <textarea id="sp-transcript-box" rows="4" placeholder="Сөйлеген сөзің осында жазылады немесе жауабыңды өзің теріп жаз..." class="w-full p-4 rounded-2xl border-2 border-slate-200 focus:border-cyan-500 focus:outline-none text-sm font-semibold text-slate-800"></textarea>

            <div id="sp-sample-drawer" class="hidden p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 text-sm font-semibold text-slate-800 whitespace-pre-line"></div>

            <!-- Honest Self-Assessment Section -->
            <div class="p-4 rounded-2xl bg-emerald-50/90 border-2 border-emerald-200">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h4 class="text-sm font-black text-emerald-900">📋 Өзін-өзі бағалау парағы</h4>
                <span class="text-[11px] font-bold text-emerald-700">Ескерту: автоматты дыбыстық бағалау қолданылмайды — өз сөзіңді әділ бағала!</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold text-emerald-900 mb-3">
                <label class="flex items-center gap-2 p-2 rounded-xl bg-white/80 cursor-pointer">
                  <input type="checkbox" class="sp-self-chk accent-emerald-600" checked> Тақырыпты толық аштым
                </label>
                <label class="flex items-center gap-2 p-2 rounded-xl bg-white/80 cursor-pointer">
                  <input type="checkbox" class="sp-self-chk accent-emerald-600"> Көркем сөздер қолдандым
                </label>
                <label class="flex items-center gap-2 p-2 rounded-xl bg-white/80 cursor-pointer">
                  <input type="checkbox" class="sp-self-chk accent-emerald-600"> Сөйлемдерім анық әрі жүйелі
                </label>
              </div>
              <button id="sp-save-btn" class="btn-quest btn-emerald w-full sm:w-auto">Жаттығуды сақтау (+30 XP) ✓</button>
            </div>
          </div>
        </div>

        <!-- Tips & Speaking History Sidebar -->
        <div class="lg:col-span-4 space-y-5">
          <div class="quest-card p-5 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
            <h4 class="font-black text-slate-900 text-base mb-2.5">🌟 Шешен сөйлеу кеңестері</h4>
            <ul class="space-y-2 text-xs font-bold text-slate-700">
              ${(activeCat.tips || []).map((t) => `<li class="flex items-start gap-2"><span class="text-orange-500">✔</span><span>${esc(t)}</span></li>`).join('')}
            </ul>
          </div>

          <div class="quest-card p-5">
            <h4 class="font-black text-slate-900 text-base mb-3">📜 Сөйлеу тарихым (${state.speakingHistory.length})</h4>
            <div class="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              ${
                state.speakingHistory.length
                  ? state.speakingHistory
                      .slice(0, 8)
                      .map(
                        (h) => `
                    <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                      <div class="flex justify-between font-black text-cyan-800 mb-1">
                        <span>${esc(h.categoryTitle)}</span>
                        <span class="text-amber-500">${'★'.repeat(Math.min(5, h.selfScore || 3))}</span>
                      </div>
                      <div class="font-extrabold text-slate-800">${esc(h.topicTitle)}</div>
                      <p class="text-slate-600 font-semibold mt-1 line-clamp-2">${esc(h.text)}</p>
                      <div class="text-[10px] text-slate-400 mt-1">${esc(h.createdAt)}</div>
                    </div>`
                      )
                      .join('')
                  : '<p class="text-xs font-semibold text-slate-500">Әзірге сөйлеу жазбалары жоқ. Алғашқы жаттығуыңды орында!</p>'
              }
            </div>
          </div>
        </div>
      </div>
    `;

    // Handlers
    container.querySelectorAll('.sp-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        if (recTimer) clearInterval(recTimer);
        if (activeSession && activeSession.isActive && activeSession.isActive()) activeSession.stop();
        selectedCatId = btn.getAttribute('data-cat-id');
        selectedTopicIdx = 0;
        render(container);
      });
    });

    container.querySelectorAll('.sp-topic-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        selectedTopicIdx = Number(btn.getAttribute('data-t-idx'));
        render(container);
      });
    });

    document.getElementById('sp-tts-btn').addEventListener('click', () => {
      sound.speakText(topic.pronounceText || topic.prompt);
    });

    document.getElementById('sp-sample-toggle').addEventListener('click', () => {
      sound.play('click');
      const drawer = document.getElementById('sp-sample-drawer');
      drawer.textContent = '🌟 Үлгі жауап:\n' + (topic.sampleAnswer || '');
      drawer.classList.toggle('hidden');
    });

    const micBtn = document.getElementById('sp-mic-btn');
    const micLabel = document.getElementById('sp-mic-label');
    const statusEl = document.getElementById('sp-rec-status');
    const timerEl = document.getElementById('sp-timer');
    const transcriptBox = document.getElementById('sp-transcript-box');

    activeSession = speechSvc.createSession({
      onStart: () => {
        isRecording = true;
        recSeconds = 0;
        micBtn.classList.add('mic-recording');
        micLabel.textContent = 'Тоқтату ⏹️';
        timerEl.classList.remove('hidden');
        timerEl.textContent = '🔴 00:00';
        statusEl.textContent = 'Тыңдап тұрмын... Өз ойыңды анық айтып бер!';
        recTimer = setInterval(() => {
          recSeconds += 1;
          const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
          const s = String(recSeconds % 60).padStart(2, '0');
          timerEl.textContent = `🔴 ${m}:${s}`;
        }, 1000);
      },
      onTranscript: (live) => {
        transcriptBox.value = live;
      },
      onError: (msg) => {
        isRecording = false;
        if (recTimer) clearInterval(recTimer);
        micBtn.classList.remove('mic-recording');
        micLabel.textContent = supported ? 'Қайта жазу 🎙️' : 'Микрофон қолдауы жоқ';
        timerEl.classList.add('hidden');
        statusEl.textContent = msg;
      },
      onEnd: (finalText) => {
        isRecording = false;
        if (recTimer) clearInterval(recTimer);
        micBtn.classList.remove('mic-recording');
        micLabel.textContent = 'Қайта жазу 🎙️';
        timerEl.classList.add('hidden');
        if (finalText) {
          transcriptBox.value = finalText;
          statusEl.textContent = '✅ Сөз жазылып алынды! Мәтінді тексеріп, сақтау батырмасын бас.';
        }
      }
    });

    micBtn.addEventListener('click', () => {
      sound.play('click');
      if (!supported) {
        activeSession.start();
        return;
      }
      if (isRecording) activeSession.stop();
      else activeSession.start();
    });

    document.getElementById('sp-save-btn').addEventListener('click', () => {
      if (isRecording && activeSession) activeSession.stop();
      const text = transcriptBox.value.trim();
      const checked = container.querySelectorAll('.sp-self-chk:checked').length;
      if (!text && checked < 2) {
        mascot.say('Алдымен сөзіңді жаз не айтып шығып, өзін-өзі бағалауды толтыр!', 'encourage');
        return;
      }
      storage.addSpeakingEntry({
        topicTitle: topic.title,
        categoryTitle: activeCat.title,
        text: text || '(Ауызша дауыстап жаттығу орындалды)',
        selfScore: Math.min(5, checked + 2)
      });
      sound.play('complete');
      effects.launchConfetti();
      mascot.say('Тамаша сөйледің! Сөйлеу шеберлігің күн сайын артып келеді!', 'celebrate');
      render(container);
    });
  }

  window.SoloQuest.pages.speaking = { render };
})();
