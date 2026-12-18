window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  function render(container) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const effects = window.SoloQuest.components.effects;
    const mascot = window.SoloQuest.components.mascot;
    const esc = window.SoloQuest.components.taskEngine.escapeHtml;

    storage.checkAchievements();
    const state = storage.getState();
    const levelInfo = storage.getLevelInfo();
    const badges = storage.ACHIEVEMENTS_DEF;
    const allQuests = storage.getAllQuests();
    const today = new Date().toISOString().slice(0, 10);
    const dailyChallengeDone = state.dailyChallengeDoneDate === today;

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span class="px-3 py-1 rounded-full bg-yellow-100 text-amber-800 text-xs font-black uppercase">🏅 Марапаттар мен деңгейлер</span>
          <h2 class="text-3xl font-black text-slate-900 mt-1">Жетістіктер сарайы</h2>
          <p class="text-sm font-semibold text-slate-600 mt-1">Тапсырма орындап, сөйлеп және ойын ойнап XP жина да, барлық 8 алтын белгіні аш!</p>
        </div>
        <div class="px-4 py-2.5 rounded-2xl bg-white border-2 border-amber-300 shadow-sm text-sm font-black text-amber-700">
          Ашылған белгілер: ${state.unlockedAchievements.length} / ${badges.length}
        </div>
      </div>

      <!-- Level & XP Overview Card -->
      <div class="quest-card p-6 bg-gradient-to-br from-purple-600 via-indigo-600 to-sky-600 text-white mb-6 border-0 shadow-xl">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          <div class="md:col-span-2">
            <span class="px-3 py-1 rounded-full bg-white/20 text-xs font-black">Деңгей ${levelInfo.level}</span>
            <h3 class="text-2xl md:text-3xl font-black mt-2">${esc(levelInfo.name)}</h3>
            <p class="text-xs font-bold text-cyan-100 mt-1">Келесі деңгейге дейін: ${Math.max(0, levelInfo.nextXp - state.xp)} XP</p>
            <div class="w-full h-4 bg-white/20 rounded-full overflow-hidden mt-3">
              <div class="h-full bg-gradient-to-r from-yellow-300 to-amber-400 rounded-full transition-all duration-700" style="width:${levelInfo.progressPct}%"></div>
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-white/15 text-center">
            <div class="text-xs font-black text-yellow-200">ЖИНАЛҒАН XP</div>
            <div class="text-3xl font-black mt-1">${state.xp} ⚡</div>
          </div>
          <div class="p-4 rounded-2xl bg-white/15 text-center">
            <div class="text-xs font-black text-yellow-200">ЖҰЛДЫЗДАР</div>
            <div class="text-3xl font-black mt-1">${state.stars} ★</div>
          </div>
        </div>
      </div>

      <!-- Daily Challenge Banner -->
      <div class="quest-card p-5 mb-6 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span class="px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-black">🔥 КҮНДЕЛІКТІ МИССИЯ (+35 XP)</span>
          <h3 class="text-lg font-black text-slate-900 mt-1.5">Күндізгі зейін сынағы: Арал поэзиясынан бір сұраққа жауап бер!</h3>
          <p class="text-xs font-bold text-slate-600 mt-0.5">${dailyChallengeDone ? 'Бүгінгі күнделікті сынақ орындалды! Ертең қайта кел!' : 'Күн сайын орындап, қосымша XP ал!'}</p>
        </div>
        <button id="ach-daily-btn" class="btn-quest ${dailyChallengeDone ? 'btn-soft opacity-60 pointer-events-none' : 'btn-coral'} shrink-0">
          ${dailyChallengeDone ? '✓ Бүгін орындалды' : 'Сынақты бастау ⚡'}
        </button>
      </div>
      <div id="ach-daily-box" class="hidden quest-card p-5 mb-6 border-2 border-cyan-300"></div>

      <!-- 8 Achievement Badges Grid -->
      <h3 class="text-xl font-black text-slate-900 mb-3">🏆 8 жетістік белгісі</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        ${badges
          .map((b) => {
            const unlocked = state.unlockedAchievements.includes(b.id);
            return `
            <div class="ach-card quest-card p-5 text-center transition ${
              unlocked ? 'border-amber-300 bg-gradient-to-b from-white to-amber-50/70' : 'opacity-70 grayscale-[55%]'
            }">
              <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${b.color} text-white text-3xl flex items-center justify-center shadow-lg mb-3 ${unlocked ? 'floating-slow' : ''}">
                ${b.icon}
              </div>
              <h4 class="font-black text-base text-slate-900">${esc(b.title)}</h4>
              <p class="text-xs font-semibold text-slate-600 mt-1">${esc(b.desc)}</p>
              <div class="mt-3">
                <span class="inline-block px-3 py-1 rounded-full text-[11px] font-black ${
                  unlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                }">${unlocked ? '✓ Ашылды!' : '🔒 Құлыптаулы'}</span>
              </div>
            </div>`;
          })
          .join('')}
      </div>

      <!-- Completed Missions Summary -->
      <div class="quest-card p-6">
        <h3 class="text-xl font-black text-slate-900 mb-3">✅ Орындалған миссиялар (${state.completedQuests.length} / ${allQuests.length})</h3>
        ${
          state.completedQuests.length
            ? `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${state.completedQuests
                  .map((qId) => {
                    const q = allQuests.find((x) => x.id === qId);
                    if (!q) return '';
                    const st = state.questStars[qId] || 1;
                    return `<div class="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                      <div>
                        <span class="text-[11px] font-black text-emerald-700">${q.grade}-сынып • ${esc(q.category)}</span>
                        <div class="font-extrabold text-sm text-slate-900">${esc(q.title)}</div>
                      </div>
                      <span class="text-amber-400 text-base">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>
                    </div>`;
                  })
                  .join('')}
              </div>`
            : '<p class="text-sm font-semibold text-slate-500">Әзірге аяқталған миссия жоқ. «Тапсырмалар» бөлімінен алғашқы миссияны баста!</p>'
        }
      </div>
    `;

    document.getElementById('ach-daily-btn').addEventListener('click', () => {
      sound.play('click');
      const box = document.getElementById('ach-daily-box');
      box.classList.remove('hidden');
      box.innerHTML = `
        <h4 class="font-black text-lg text-slate-900 mb-2">Күндізгі сұрақ: Зейнолла Шүкіровтің «Арал» өлеңіндегі ақынның басты арманы қай жолда көрінеді?</h4>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
          <button data-ok="true" class="dc-opt text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-cyan-400 font-bold text-sm">«Бір жұлдыз болып жанам мен, Бір жұлдыз болып қалам мен!»</button>
          <button data-ok="false" class="dc-opt text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-cyan-400 font-bold text-sm">«Қалаға көшіп кетермін...»</button>
        </div>
      `;
      box.querySelectorAll('.dc-opt').forEach((b) =>
        b.addEventListener('click', () => {
          if (b.getAttribute('data-ok') === 'true') {
            state.dailyChallengeDoneDate = today;
            storage.save();
            storage.addXP(35, 'Күндізгі миссия');
            sound.play('complete');
            effects.launchConfetti();
            mascot.say('Керемет! Күндізгі миссия орындалды! +35 XP!', 'celebrate');
            render(container);
          } else {
            sound.play('wrong');
            mascot.say('Тағы бір рет ойланып көр!', 'encourage');
          }
        })
      );
    });

    effects.staggerCards('.ach-card', container);
  }

  window.SoloQuest.pages.achievements = { render };
})();
