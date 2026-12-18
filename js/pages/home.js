window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  function render(container) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const effects = window.SoloQuest.components.effects;
    const mascot = window.SoloQuest.components.mascot;
    const taskEngine = window.SoloQuest.components.taskEngine;
    const state = storage.getState();
    const levelInfo = storage.getLevelInfo();
    const locations = window.SoloQuest.data.worldLocations || [];
    const gradeQuests = storage.getQuestsForGrade(state.grade);
    const featured = gradeQuests.slice(0, 3);

    const gradeInfo = [
      { grade: 5, title: '5-сынып', badge: 'Бастапқы саяхатшы', desc: 'Кейіпкерлермен танысу, өлең ұйқасын табу, 3–5 сөйлеммен әңгімелеу.', color: 'from-sky-400 to-cyan-500', icon: '⛵' },
      { grade: 6, title: '6-сынып', badge: 'Ізденімпаз зерттеуші', desc: 'Шығарма идеясын талдау, кейіпкерлерді салыстыру, балама финал және дебат.', color: 'from-purple-500 to-indigo-500', icon: '🧭' },
      { grade: 7, title: '7-сынып', badge: 'Әдебиет шебері', desc: 'Автор дүниетанымын зерттеу, 1–2 мин шешендік сөз, әдеби подкаст құрастыру.', color: 'from-coral-500 to-amber-500', icon: '👑' }
    ];

    container.innerHTML = `
      <!-- Hero Banner -->
      <section class="quest-card p-6 md:p-10 bg-gradient-to-br from-sky-500 via-cyan-500 to-teal-500 text-white relative overflow-hidden border-0 shadow-2xl">
        <div class="absolute -right-10 -top-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div class="absolute -left-10 -bottom-12 w-56 h-56 bg-yellow-300/20 rounded-full blur-2xl pointer-events-none"></div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div class="lg:col-span-7 space-y-5">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur text-xs md:text-sm font-black tracking-wide">
              <span>✨ 5–7 СЫНЫП ОҚУШЫЛАРЫНА АРНАЛҒАН ӘДЕБИ ОЙЫН-ПЛАТФОРМА</span>
            </div>

            <div class="flex items-center gap-3">
              <div class="w-14 h-14 rounded-2xl bg-amber-300 text-slate-900 flex items-center justify-center text-3xl shadow-lg floating-medium">📚</div>
              <h1 class="text-4xl md:text-5xl font-black tracking-tight drop-shadow">SOLO-QUEST</h1>
            </div>

            <p class="text-xl md:text-2xl font-extrabold text-yellow-200 leading-snug">
              «Әдеби әлемге саяхат жаса! Сөйлеп үйрен, ізден, жеңіске жет!»
            </p>

            <p class="text-white/95 text-sm md:text-base font-semibold max-w-2xl leading-relaxed">
              Сен — Арал өңірінің сиқырлы әдеби кеңістігін зерттейтін жас саяхатшысың! Әбдіжәміл Нұрпейісов, Зейнолла Шүкіров, Жарасқан Әбдірашев, Шөмішбай Сариев, Нұртуған жырау және басқа да Арал қаламгерлерінің әлемінде миссиялар орындап, сөйлеу дағдыңды шыңда, XP мен жұлдыздар жина!
            </p>

            <div class="flex flex-wrap gap-3 pt-1">
              <button id="home-start-journey" class="btn-quest btn-yellow btn-shimmer text-base md:text-lg px-7 py-3.5">
                🚀 Саяхатты бастау
              </button>
              <button id="home-open-speaking" class="btn-quest bg-white/20 hover:bg-white/30 text-white border-white/40 text-base">
                🎙️ Сөйлеу зертханасы
              </button>
              <button id="home-listen-slogan" class="btn-quest bg-white/15 hover:bg-white/25 text-white border-white/30 text-sm" title="Ұранды тыңдау">
                🔊 Тыңдау
              </button>
            </div>
          </div>

          <!-- Mascot & Illustrated Boat Visual -->
          <div class="lg:col-span-5 flex flex-col items-center">
            <div class="bg-white/15 backdrop-blur-md rounded-3xl p-6 border-2 border-white/30 w-full max-w-sm text-center shadow-xl">
              <div class="flex justify-center mb-2">
                <div class="w-28 h-28 bg-white rounded-full p-2 shadow-xl flex items-center justify-center floating-slow">
                  ${mascot.renderMascotSvg('celebrate')}
                </div>
              </div>
              <h3 class="text-lg font-black text-yellow-200">Сәлем, ${taskEngine.escapeHtml(state.nickname)}!</h3>
              <p class="text-xs md:text-sm font-bold text-white/95 mt-1">
                Мен — Аралбаймын! Бірге 7 сиқырлы аралды шарлап, 100-ден астам қызықты тапсырманы орындаймыз!
              </p>
              <div class="mt-4 bg-slate-900/25 rounded-2xl p-3 text-left">
                <div class="flex justify-between text-xs font-extrabold mb-1">
                  <span>Деңгей ${levelInfo.level}: ${levelInfo.name}</span>
                  <span>${state.xp} XP</span>
                </div>
                <div class="w-full h-3 bg-white/25 rounded-full overflow-hidden">
                  <div class="h-full bg-yellow-300 rounded-full transition-all duration-700" style="width:${levelInfo.progressPct}%"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Grade Selection -->
      <section class="mt-8">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 class="text-2xl font-black text-slate-900">🎓 Сыныбыңды таңда</h2>
            <p class="text-sm font-semibold text-slate-600">Әр сыныпқа арналған күрделілік деңгейі мен арнайы тапсырмалар бар.</p>
          </div>
          <span class="px-3.5 py-1.5 rounded-full bg-cyan-100 text-cyan-800 text-xs font-black">Белсенді сынып: ${state.grade}-сынып</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          ${gradeInfo
            .map((g) => {
              const active = Number(state.grade) === g.grade;
              const qCount = storage.getQuestsForGrade(g.grade).length;
              return `
              <button data-grade="${g.grade}" class="home-grade-card quest-card quest-card-interactive p-5 text-left relative overflow-hidden ${
                active ? 'ring-4 ring-amber-400 border-amber-400' : ''
              }">
                <div class="flex items-start justify-between gap-3">
                  <div class="w-12 h-12 rounded-2xl bg-gradient-to-br ${g.color} text-white text-2xl flex items-center justify-center shadow-md">${g.icon}</div>
                  ${active ? '<span class="px-3 py-1 rounded-full bg-amber-400 text-slate-900 text-xs font-black">✓ Таңдалған</span>' : '<span class="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">Таңдау</span>'}
                </div>
                <h3 class="text-xl font-black text-slate-900 mt-3">${g.title} — ${g.badge}</h3>
                <p class="text-sm font-semibold text-slate-600 mt-1.5">${g.desc}</p>
                <div class="mt-3 text-xs font-extrabold text-cyan-700">📌 ${qCount} миссиялық модуль қолжетімді</div>
              </button>`;
            })
            .join('')}
        </div>
      </section>

      <!-- Progress Preview & Animated Mini Map -->
      <section class="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Student Progress Preview -->
        <div class="lg:col-span-5 quest-card p-6 flex flex-col justify-between">
          <div>
            <h2 class="text-xl font-black text-slate-900 mb-3">📊 Сенің жетістіктерің</h2>
            <div class="grid grid-cols-2 gap-3">
              <div class="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                <div class="text-xs font-extrabold text-sky-700">ЖИНАЛҒАН XP</div>
                <div class="text-2xl font-black text-sky-900 mt-0.5">${state.xp} ⚡</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                <div class="text-xs font-extrabold text-amber-700">ЖҰЛДЫЗДАР</div>
                <div class="text-2xl font-black text-amber-700 mt-0.5">${state.stars} ★</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-purple-50 border border-purple-200">
                <div class="text-xs font-extrabold text-purple-700">МИССИЯЛАР</div>
                <div class="text-2xl font-black text-purple-900 mt-0.5">${state.completedQuests.length} ✅</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div class="text-xs font-extrabold text-emerald-700">СӨЙЛЕУ САНЫ</div>
                <div class="text-2xl font-black text-emerald-900 mt-0.5">${state.speakingHistory.length} 🎙️</div>
              </div>
            </div>
          </div>
          <div class="mt-5 flex flex-wrap gap-2.5">
            <button data-nav="achievements" class="home-nav-btn btn-quest btn-purple text-sm flex-1">🏅 Жетістіктер</button>
            <button data-nav="profile" class="home-nav-btn btn-quest btn-soft text-sm flex-1">👤 Профиль</button>
          </div>
        </div>

        <!-- Animated Quest Map Preview -->
        <div class="lg:col-span-7 quest-card p-6 bg-gradient-to-br from-cyan-50 via-sky-50 to-amber-50">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 class="text-xl font-black text-slate-900">🗺️ Арал теңізінің Әдеби Картасы</h2>
              <p class="text-xs font-bold text-slate-600">Саяхатқа шығу үшін кез келген аралды бас!</p>
            </div>
            <button data-nav="world" class="home-nav-btn btn-quest btn-primary text-xs py-2 px-3.5">Толық картаны ашу ➜</button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
            ${locations
              .map((loc, idx) => {
                const visited = state.visitedLocations.includes(loc.id);
                return `
                <button data-loc="${loc.id}" class="home-loc-btn p-3 rounded-2xl border-2 text-left transition hover:-translate-y-1 bg-white/90 ${
                  visited ? 'border-emerald-400 shadow-sm' : 'border-cyan-200 hover:border-cyan-400'
                }">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-2xl">${loc.emoji}</span>
                    <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${visited ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}">
                      ${visited ? '✓ Ашылды' : '#' + (idx + 1)}
                    </span>
                  </div>
                  <div class="font-extrabold text-xs text-slate-900 leading-tight">${loc.name}</div>
                </button>`;
              })
              .join('')}
          </div>
        </div>
      </section>

      <!-- Featured Literary Missions -->
      <section class="mt-8">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 class="text-2xl font-black text-slate-900">🔥 Таңдаулы әдеби миссиялар (${state.grade}-сынып)</h2>
            <p class="text-sm font-semibold text-slate-600">Қазір бастап, алғашқы жұлдыздар мен XP ұпайын ал!</p>
          </div>
          <button data-nav="quests" class="home-nav-btn btn-quest btn-soft text-sm">Барлық тапсырмалар (${gradeQuests.length}) ➜</button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          ${featured
            .map((q) => {
              const done = state.completedQuests.includes(q.id);
              const stars = state.questStars[q.id] || 0;
              return `
              <div class="quest-card quest-card-interactive p-5 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <span class="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-extrabold">${q.category}</span>
                    <span class="text-xs font-black text-amber-600">+${q.xpReward} XP</span>
                  </div>
                  <h3 class="text-lg font-black text-slate-900">${taskEngine.escapeHtml(q.title)}</h3>
                  <p class="text-sm font-semibold text-slate-600 mt-1.5">${taskEngine.escapeHtml(q.instructions)}</p>
                </div>
                <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div class="text-amber-400 text-base">${[1, 2, 3].map((n) => (n <= stars ? '★' : '☆')).join('')}</div>
                  <button data-qid="${q.id}" class="home-launch-quest btn-quest ${done ? 'btn-emerald' : 'btn-coral'} text-sm py-2 px-4">
                    ${done ? 'Қайта өту ↻' : 'Орындау ▶'}
                  </button>
                </div>
              </div>`;
            })
            .join('')}
        </div>
      </section>
    `;

    // Event bindings
    document.getElementById('home-start-journey').addEventListener('click', () => {
      sound.play('click');
      window.SoloQuest.app.navigate('world');
    });

    document.getElementById('home-open-speaking').addEventListener('click', () => {
      sound.play('click');
      window.SoloQuest.app.navigate('speaking');
    });

    document.getElementById('home-listen-slogan').addEventListener('click', () => {
      sound.speakText('SOLO-QUEST! Әдеби әлемге саяхат жаса! Сөйлеп үйрен, ізден, жеңіске жет!');
    });

    container.querySelectorAll('.home-grade-card').forEach((card) => {
      card.addEventListener('click', () => {
        sound.play('click');
        const g = Number(card.getAttribute('data-grade'));
        state.grade = g;
        storage.save();
        mascot.say(`${g}-сынып бағыты таңдалды! Әдеби саяхатымызға сәттілік!`, 'happy');
        window.SoloQuest.app.refreshHeaderStats();
        render(container);
      });
    });

    container.querySelectorAll('.home-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        window.SoloQuest.app.navigate(btn.getAttribute('data-nav'));
      });
    });

    container.querySelectorAll('.home-loc-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        window.SoloQuest.app.navigate('world', { openLocationId: btn.getAttribute('data-loc') });
      });
    });

    container.querySelectorAll('.home-launch-quest').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        const qId = btn.getAttribute('data-qid');
        const quest = gradeQuests.find((x) => x.id === qId);
        if (quest) {
          taskEngine.openQuestModal(quest, () => render(container));
        }
      });
    });

    effects.staggerCards('.quest-card', container);
  }

  window.SoloQuest.pages.home = { render };
})();
