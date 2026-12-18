window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  let typeFilter = 'all';

  const TYPE_LABELS = {
    all: 'Барлық түрі',
    mcq: 'Тест (MCQ)',
    truefalse: 'Шын / Жалған',
    matching: 'Сәйкестендіру',
    dragdrop: 'Сұрыптау (Drag & Drop)',
    fillblank: 'Бос орынды толтыр',
    ordering: 'Дұрыс рет',
    speaking: 'Сөйлеу тапсырмасы',
    openended: 'Шығармашылық жауап',
    timed: 'Уақытпен жарыс'
  };

  function render(container) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const effects = window.SoloQuest.components.effects;
    const taskEngine = window.SoloQuest.components.taskEngine;
    const esc = taskEngine.escapeHtml;

    const state = storage.getState();
    const activeGrade = Number(state.grade) || 5;
    const quests = storage.getQuestsForGrade(activeGrade);
    const allQuests = storage.getAllQuests();
    const totalIndividualItems = allQuests.reduce((acc, q) => acc + (q.items ? q.items.length : 1), 0);

    const filtered = quests.filter((q) => typeFilter === 'all' || q.type === typeFilter);
    const doneInGrade = quests.filter((q) => state.completedQuests.includes(q.id)).length;

    const gradeTitles = {
      5: '5-сынып — Бастапқы саяхатшы',
      6: '6-сынып — Ізденімпаз зерттеуші',
      7: '7-сынып — Әдебиет шебері'
    };

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black uppercase">🎯 Интерактивті квест жүйесі</span>
          <h2 class="text-3xl font-black text-slate-900 mt-1">Тапсырмалар орталығы</h2>
          <p class="text-sm font-semibold text-slate-600 mt-1">
            Жалпы платформада <strong>${allQuests.length} миссиялық модуль</strong> және <strong>${totalIndividualItems}+ түрлі сұрақ-жаттығу</strong> бар (оған қоса Сөздік, Сөйлеу зертханасы және 15 ойын!).
          </p>
        </div>

        <div class="px-4 py-2.5 rounded-2xl bg-white border-2 border-emerald-200 shadow-sm text-sm font-extrabold text-emerald-800">
          ${activeGrade}-сынып прогресі: ${doneInGrade} / ${quests.length} орындалды
        </div>
      </div>

      <!-- Grade Tabs -->
      <div class="flex flex-wrap gap-3 mb-4">
        {[5, 6, 7].map((g) => {
          const isAct = activeGrade === g;
          return `
            <button data-grade="${g}" class="q-grade-tab btn-quest ${isAct ? 'btn-primary' : 'btn-soft'}">
              ${g === 5 ? '⛵' : g === 6 ? '🧭' : '👑'} ${gradeTitles[g]}
            </button>`;
        })}
      </div>

      <!-- Task Type Filter Chips -->
      <div class="quest-card p-3.5 mb-6 flex flex-wrap gap-2">
        ${Object.keys(TYPE_LABELS)
          .map(
            (key) => `
          <button data-type="${key}" class="q-type-chip px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
            typeFilter === key ? 'bg-purple-600 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-purple-50'
          }">${TYPE_LABELS[key]}</button>`
          )
          .join('')}
      </div>

      <!-- Quests Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        ${filtered
          .map((q, idx) => {
            const done = state.completedQuests.includes(q.id);
            const stars = state.questStars[q.id] || 0;
            const itemCount = (q.items || []).length;
            return `
            <div class="quest-card quest-card-interactive p-5 flex flex-col justify-between ${done ? 'border-emerald-300 bg-emerald-50/40' : ''}">
              <div>
                <div class="flex items-center justify-between gap-2 mb-2">
                  <span class="px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 text-[11px] font-black">#${idx + 1} • ${TYPE_LABELS[q.type] || q.type}</span>
                  <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black">+${q.xpReward} XP</span>
                </div>
                <span class="text-xs font-extrabold text-purple-600">${esc(q.category)}</span>
                <h3 class="text-lg font-black text-slate-900 mt-0.5 leading-snug">${esc(q.title)}</h3>
                <p class="text-xs font-semibold text-slate-600 mt-2">${esc(q.instructions)}</p>
              </div>

              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div class="text-amber-400 text-sm">${[1, 2, 3].map((n) => (n <= stars ? '★' : '☆')).join('')}</div>
                  <div class="text-[11px] font-bold text-slate-500">${itemCount} бөлім • ${done ? 'Аяқталды ✓' : 'Орындалмаған'}</div>
                </div>
                <button data-qid="${q.id}" class="q-start-btn btn-quest ${done ? 'btn-emerald' : 'btn-coral'} text-xs py-2 px-4">
                  ${done ? 'Қайта өту ↻' : 'Бастау ▶'}
                </button>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;

    container.querySelectorAll('.q-grade-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        state.grade = Number(btn.getAttribute('data-grade'));
        storage.save();
        window.SoloQuest.app.refreshHeaderStats();
        render(container);
      });
    });

    container.querySelectorAll('.q-type-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        sound.play('click');
        typeFilter = chip.getAttribute('data-type');
        render(container);
      });
    });

    container.querySelectorAll('.q-start-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        const q = quests.find((item) => item.id === btn.getAttribute('data-qid'));
        if (q) {
          taskEngine.openQuestModal(q, () => render(container));
        }
      });
    });

    effects.staggerCards('.quest-card', container);
  }

  window.SoloQuest.pages.quests = { render };
})();
