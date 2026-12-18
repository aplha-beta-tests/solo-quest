window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  let chartInstance = null;

  function render(container) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const mascot = window.SoloQuest.components.mascot;
    const esc = window.SoloQuest.components.taskEngine.escapeHtml;

    const state = storage.getState();
    const levelInfo = storage.getLevelInfo();
    const avatars = storage.AVATARS;
    const curAvatar = avatars.find((a) => a.id === state.avatarId) || avatars[0];
    const accuracy = state.stats.totalAttempts ? Math.round((state.stats.correctAnswers / state.stats.totalAttempts) * 100) : 0;

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span class="px-3 py-1 rounded-full bg-cyan-100 text-cyan-800 text-xs font-black uppercase">👤 Оқушының жеке беті</span>
          <h2 class="text-3xl font-black text-slate-900 mt-1">Менің профилім</h2>
        </div>
        <button id="prof-reset-btn" class="btn-quest btn-soft text-xs text-rose-600 border-rose-200 hover:bg-rose-50">🗑️ Прогресті нөлдеу</button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Identity & Avatar Customization -->
        <div class="lg:col-span-5 quest-card p-6 space-y-5">
          <div class="flex items-center gap-4">
            <div class="w-20 h-20 rounded-3xl bg-gradient-to-br ${curAvatar.bg} text-white text-4xl flex items-center justify-center shadow-lg border-4 border-white">
              ${curAvatar.emoji}
            </div>
            <div>
              <span class="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-black">Деңгей ${levelInfo.level}: ${esc(levelInfo.name)}</span>
              <h3 class="text-2xl font-black text-slate-900 mt-1">${esc(state.nickname)}</h3>
              <p class="text-xs font-bold text-slate-500">${state.grade}-сынып оқушысы • ${state.xp} XP</p>
            </div>
          </div>

          <!-- Edit Nickname & Grade -->
          <div class="space-y-3 pt-3 border-t border-slate-100">
            <div>
              <label class="block text-xs font-black text-slate-600 uppercase mb-1">Лақап атың (Есімің)</label>
              <div class="flex gap-2">
                <input id="prof-nick-input" type="text" maxlength="24" value="${esc(state.nickname)}" class="flex-1 px-3.5 py-2 rounded-xl border-2 border-slate-200 focus:border-cyan-500 focus:outline-none font-bold text-sm"/>
                <button id="prof-nick-save" class="btn-quest btn-primary text-xs py-2 px-4">Сақтау</button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-600 uppercase mb-1">Таңдалған сынып</label>
              <div class="grid grid-cols-3 gap-2">
                ${[5, 6, 7]
                  .map(
                    (g) => `<button data-g="${g}" class="prof-grade-btn py-2 rounded-xl font-black text-xs border-2 transition ${
                      Number(state.grade) === g ? 'bg-cyan-500 text-white border-cyan-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-cyan-300'
                    }">${g}-сынып</button>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <!-- Avatar Picker -->
          <div class="pt-3 border-t border-slate-100">
            <label class="block text-xs font-black text-slate-600 uppercase mb-2">Аватар таңдау</label>
            <div class="grid grid-cols-4 gap-2.5">
              ${avatars
                .map(
                  (av) => `
                <button data-av="${av.id}" class="prof-av-btn p-2.5 rounded-2xl border-2 text-center transition hover:scale-105 ${
                  state.avatarId === av.id ? 'border-amber-400 bg-amber-50 ring-2 ring-amber-300' : 'border-slate-200 bg-white'
                }" title="${esc(av.name)}">
                  <div class="text-2xl">${av.emoji}</div>
                  <div class="text-[10px] font-bold text-slate-600 truncate mt-1">${esc(av.name.split(' ')[0])}</div>
                </button>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- Learning Statistics & Chart -->
        <div class="lg:col-span-7 space-y-6">
          <div class="quest-card p-6">
            <h3 class="text-xl font-black text-slate-900 mb-4">📊 Оқу статистикасы</h3>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div class="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-center">
                <div class="text-xs font-black text-sky-700">ЖАЛПЫ XP</div>
                <div class="text-2xl font-black text-sky-900">${state.xp}</div>
              </div>
              <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-center">
                <div class="text-xs font-black text-amber-700">ЖҰЛДЫЗДАР</div>
                <div class="text-2xl font-black text-amber-700">${state.stars} ★</div>
              </div>
              <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <div class="text-xs font-black text-emerald-700">ДӘЛДІК</div>
                <div class="text-2xl font-black text-emerald-800">${accuracy}%</div>
              </div>
              <div class="p-3 rounded-2xl bg-purple-50 border border-purple-200 text-center">
                <div class="text-xs font-black text-purple-700">ЖЕҢІЛГЕН БЕЛГІ</div>
                <div class="text-2xl font-black text-purple-900">${state.unlockedAchievements.length} / 8</div>
              </div>
            </div>

            <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <canvas id="profile-chart" height="150"></canvas>
              <div id="profile-chart-fallback" class="hidden space-y-2 text-xs font-bold text-slate-700"></div>
            </div>
          </div>

          <!-- Speaking History Log -->
          <div class="quest-card p-6">
            <h3 class="text-xl font-black text-slate-900 mb-3">🎙️ Сөйлеу тәжірибесінің тарихы</h3>
            ${
              state.speakingHistory.length
                ? `<div class="space-y-2.5 max-h-60 overflow-y-auto">
                    ${state.speakingHistory
                      .map(
                        (s) => `
                      <div class="p-3.5 rounded-2xl bg-cyan-50/60 border border-cyan-200 text-xs">
                        <div class="flex justify-between font-black text-cyan-900">
                          <span>${esc(s.topicTitle)}</span>
                          <span class="text-amber-500">${'★'.repeat(Math.min(5, s.selfScore || 3))}</span>
                        </div>
                        <p class="text-slate-700 font-semibold mt-1">${esc(s.text)}</p>
                        <span class="text-[10px] text-slate-400 block mt-1">${esc(s.categoryTitle)} • ${esc(s.createdAt)}</span>
                      </div>`
                      )
                      .join('')}
                  </div>`
                : '<p class="text-sm font-semibold text-slate-500">Әзірге сөйлеу жазбалары жоқ. «Сөйлеу зертханасында» алғашқы жаттығуыңды орында!</p>'
            }
          </div>
        </div>
      </div>
    `;

    // Render Chart.js or fallback
    const metrics = [
      { label: 'Миссиялар', val: state.completedQuests.length },
      { label: 'Сөйлеу', val: state.speakingHistory.length },
      { label: 'Сөздер', val: state.learnedWords.length },
      { label: 'Ойындар', val: Object.keys(state.gameHighScores).length },
      { label: 'Мекендер', val: state.visitedLocations.length },
      { label: 'Авторлар', val: state.exploredAuthors.length }
    ];

    const canvas = document.getElementById('profile-chart');
    if (window.Chart && canvas) {
      if (chartInstance) chartInstance.destroy();
      chartInstance = new window.Chart(canvas, {
        type: 'bar',
        data: {
          labels: metrics.map((m) => m.label),
          datasets: [
            {
              label: 'Белсенділік көрсеткіші',
              data: metrics.map((m) => m.val),
              backgroundColor: ['#0284c7', '#f43f5e', '#10b981', '#f97316', '#06b6d4', '#8b5cf6'],
              borderRadius: 10
            }
          ]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
      });
    } else if (canvas) {
      canvas.classList.add('hidden');
      const fb = document.getElementById('profile-chart-fallback');
      fb.classList.remove('hidden');
      fb.innerHTML = metrics
        .map(
          (m) => `<div>
            <div class="flex justify-between mb-0.5"><span>${m.label}</span><span>${m.val}</span></div>
            <div class="h-2.5 bg-slate-200 rounded-full overflow-hidden"><div class="h-full bg-cyan-500" style="width:${Math.min(100, m.val * 12)}%"></div></div>
          </div>`
        )
        .join('');
    }

    // Event bindings
    document.getElementById('prof-nick-save').addEventListener('click', () => {
      const val = document.getElementById('prof-nick-input').value.trim();
      if (val) {
        state.nickname = val;
        storage.save();
        sound.play('correct');
        mascot.say(`Тамаша! Енді сені «${val}» деп атайтын боламын!`, 'happy');
        window.SoloQuest.app.refreshHeaderStats();
        render(container);
      }
    });

    container.querySelectorAll('.prof-grade-btn').forEach((b) =>
      b.addEventListener('click', () => {
        sound.play('click');
        state.grade = Number(b.getAttribute('data-g'));
        storage.save();
        window.SoloQuest.app.refreshHeaderStats();
        render(container);
      })
    );

    container.querySelectorAll('.prof-av-btn').forEach((b) =>
      b.addEventListener('click', () => {
        sound.play('click');
        state.avatarId = b.getAttribute('data-av');
        storage.save();
        window.SoloQuest.app.refreshHeaderStats();
        render(container);
      })
    );

    document.getElementById('prof-reset-btn').addEventListener('click', () => {
      if (window.confirm('Барлық жиналған XP, жұлдыздар мен тапсырма прогресін өшіріп, қайта бастағың келе ме?')) {
        storage.resetAll();
        sound.play('click');
        window.SoloQuest.app.refreshHeaderStats();
        render(container);
      }
    });
  }

  window.SoloQuest.pages.profile = { render };
})();
