window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  function render(container, params) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const effects = window.SoloQuest.components.effects;
    const mascot = window.SoloQuest.components.mascot;
    const taskEngine = window.SoloQuest.components.taskEngine;

    const state = storage.getState();
    const locations = window.SoloQuest.data.worldLocations || [];
    const authors = storage.getMergedAuthors();
    const allQuests = storage.getAllQuests();

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span class="px-3 py-1 rounded-full bg-cyan-100 text-cyan-800 text-xs font-black uppercase">🗺️ Интерактивті карта</span>
          <h2 class="text-3xl font-black text-slate-900 mt-1">Әдеби Әлем — Арал теңізінің 7 мекені</h2>
          <p class="text-sm font-semibold text-slate-600 mt-1">Картадағы әр аралды басып, Арал өңірінің әдеби миссияларын аш!</p>
        </div>
        <div class="px-4 py-2.5 rounded-2xl bg-white border-2 border-cyan-200 shadow-sm text-sm font-extrabold text-cyan-800">
          Ашылған мекендер: <span class="text-coral-600">${state.visitedLocations.length} / ${locations.length}</span>
        </div>
      </div>

      <!-- Interactive Aral Sea Fantasy SVG Map -->
      <div class="quest-card p-3 sm:p-5 bg-gradient-to-b from-sky-300 via-cyan-300 to-teal-400 border-4 border-white shadow-2xl relative overflow-hidden">
        <svg viewBox="0 0 880 540" class="w-full h-auto rounded-2xl select-none" role="img" aria-label="Арал теңізінің интерактивті әдеби картасы">
          <defs>
            <linearGradient id="aralSeaBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="50%" stop-color="#06b6d4"/>
              <stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
            <linearGradient id="sandCoast" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef3c7"/>
              <stop offset="100%" stop-color="#fde68a"/>
            </linearGradient>
          </defs>

          <!-- Sea Water -->
          <rect x="0" y="0" width="880" height="540" fill="url(#aralSeaBg)" rx="18"/>

          <!-- Decorative Animated Waves -->
          <g class="map-wave" stroke="rgba(255,255,255,0.38)" stroke-width="3" fill="none" stroke-linecap="round">
            <path d="M35 85 Q80 72 125 85 T215 85"/>
            <path d="M510 75 Q560 62 610 75 T710 75"/>
            <path d="M60 470 Q115 456 170 470 T280 470"/>
            <path d="M650 475 Q705 462 760 475 T850 475"/>
            <path d="M320 265 Q365 253 410 265 T500 265"/>
          </g>

          <!-- Sandy Aral Coastlines & Islands -->
          <path d="M0 105 Q95 75 180 120 Q235 155 185 225 Q120 250 40 230 L0 230 Z" fill="url(#sandCoast)" stroke="#f59e0b" stroke-width="3"/>
          <path d="M300 40 Q420 15 495 85 Q520 140 430 165 Q335 160 300 105 Z" fill="url(#sandCoast)" stroke="#f59e0b" stroke-width="3"/>
          <ellipse cx="620" cy="195" rx="95" ry="62" fill="#bbf7d0" stroke="#10b981" stroke-width="3"/>
          <ellipse cx="250" cy="360" rx="102" ry="62" fill="url(#sandCoast)" stroke="#f59e0b" stroke-width="3"/>
          <ellipse cx="475" cy="332" rx="88" ry="54" fill="#d1fae5" stroke="#059669" stroke-width="3"/>
          <ellipse cx="725" cy="340" rx="104" ry="64" fill="#ede9fe" stroke="#8b5cf6" stroke-width="3"/>
          <ellipse cx="565" cy="462" rx="96" ry="52" fill="#fef08a" stroke="#eab308" stroke-width="3"/>

          <!-- Dotted Quest Route Lines -->
          <path d="M170 175 L390 120 L615 190 L720 335 L560 455 L470 325 L245 350 Z"
                stroke="#ffffff" stroke-width="4" stroke-dasharray="10 8" fill="none" opacity="0.85"/>

          <!-- Sailing Ship Decoration -->
          <g transform="translate(310,205)" class="floating-slow">
            <path d="M6 28 L56 28 L46 38 L16 38 Z" fill="#ea580c"/>
            <rect x="29" y="4" width="3" height="24" fill="#78350f"/>
            <polygon points="32,5 52,24 32,24" fill="#ffffff"/>
          </g>

          <!-- Compass Rose -->
          <g transform="translate(805,65)">
            <circle cx="0" cy="0" r="32" fill="rgba(255,255,255,0.9)" stroke="#0284c7" stroke-width="2.5"/>
            <polygon points="0,-24 6,-6 24,0 6,6 0,24 -6,6 -24,0 -6,-6" fill="#f97316"/>
            <text x="-5" y="-26" font-size="10" font-weight="900" fill="#0f2942">С</text>
          </g>

          <!-- 7 Interactive Map Locations -->
          ${locations
            .map((loc, index) => {
              const visited = state.visitedLocations.includes(loc.id);
              return `
              <g class="map-node" data-loc-id="${loc.id}" transform="translate(${loc.x},${loc.y})" tabindex="0" role="button" aria-label="${loc.name}">
                <circle cx="0" cy="0" r="38" fill="${visited ? '#10b981' : '#ffffff'}" stroke="${loc.color}" stroke-width="4.5" opacity="0.96"/>
                <circle cx="0" cy="0" r="30" fill="${loc.color}" opacity="0.16"/>
                <text x="0" y="7" text-anchor="middle" font-size="27">${loc.emoji}</text>
                <g transform="translate(0,48)">
                  <rect x="-78" y="-13" width="156" height="26" rx="13" fill="#0f2942" opacity="0.9"/>
                  <text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">${index + 1}. ${loc.name}</text>
                </g>
                ${
                  visited
                    ? `<circle cx="28" cy="-26" r="12" fill="#facc15" stroke="#ffffff" stroke-width="2"/>
                       <text x="28" y="-22" text-anchor="middle" font-size="12" font-weight="900" fill="#0f2942">✓</text>`
                    : ''
                }
              </g>`;
            })
            .join('')}
        </svg>
      </div>

      <!-- Accessible Location Cards Below Map -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        ${locations
          .map((loc, idx) => {
            const visited = state.visitedLocations.includes(loc.id);
            return `
            <button data-loc-id="${loc.id}" class="world-loc-card quest-card quest-card-interactive p-4 text-left flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="w-11 h-11 rounded-2xl bg-gradient-to-br ${loc.bgClass} text-white text-2xl flex items-center justify-center shadow">${loc.emoji}</span>
                  <span class="text-xs font-black px-2.5 py-1 rounded-full ${visited ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">
                    ${visited ? '✓ Зерттелді' : '+' + loc.xpReward + ' XP'}
                  </span>
                </div>
                <h3 class="font-black text-base text-slate-900">${idx + 1}. ${loc.name}</h3>
                <p class="text-xs font-bold text-cyan-700 mt-0.5">${loc.subtitle}</p>
              </div>
              <span class="mt-3 text-xs font-extrabold text-purple-600">Миссияны ашу ➜</span>
            </button>`;
          })
          .join('')}
      </div>

      <!-- Location Mission Modal / Drawer -->
      <div id="world-mission-modal" class="hidden fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
        <div id="world-mission-content" class="quest-card max-w-2xl w-full p-6 md:p-8 max-h-[90vh] overflow-y-auto bg-white"></div>
      </div>
    `;

    function openLocation(locId) {
      const loc = locations.find((l) => l.id === locId);
      if (!loc) return;

      storage.markLocationVisited(loc.id);
      mascot.say(loc.mascotIntro, 'happy');

      const modal = document.getElementById('world-mission-modal');
      const content = document.getElementById('world-mission-content');
      const relatedAuthors = authors.filter((a) => loc.relatedAuthorIds.includes(a.id));
      const connectedQuests = allQuests.filter((q) => loc.missionQuestIds.includes(q.id));

      content.innerHTML = `
        <div class="flex items-start justify-between gap-3 pb-4 border-b-2 border-cyan-100">
          <div class="flex items-center gap-3">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br ${loc.bgClass} text-white text-3xl flex items-center justify-center shadow-lg">${loc.emoji}</div>
            <div>
              <span class="text-xs font-black text-cyan-700 uppercase">${loc.difficulty} • +${loc.xpReward} XP</span>
              <h3 class="text-2xl font-black text-slate-900">${loc.name}</h3>
              <p class="text-xs font-bold text-slate-500">${loc.subtitle}</p>
            </div>
          </div>
          <button id="world-modal-close" class="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-100 hover:text-rose-600 font-black">✕</button>
        </div>

        <div class="mt-4 p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 flex items-start gap-3">
          <div class="shrink-0">${mascot.renderMascotSvg('happy')}</div>
          <div>
            <p class="text-xs font-black text-sky-800 uppercase">Аралбай жолсерік:</p>
            <p class="text-sm font-bold text-slate-800 mt-0.5">${loc.mascotIntro}</p>
          </div>
        </div>

        <p class="mt-4 text-sm font-semibold text-slate-700 leading-relaxed">${loc.description}</p>

        <div class="mt-5">
          <h4 class="text-sm font-black text-slate-800 mb-2">📚 Мекенге қатысты қаламгерлер:</h4>
          <div class="flex flex-wrap gap-2">
            ${relatedAuthors
              .map(
                (a) => `<button data-author-id="${a.id}" class="world-author-chip px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-extrabold text-purple-900">${a.accentEmoji} ${a.name}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="mt-5">
          <h4 class="text-sm font-black text-slate-800 mb-2">🎯 Осы мекеннің арнайы миссиялары:</h4>
          <div class="space-y-2.5">
            ${connectedQuests
              .map(
                (q) => `
              <div class="p-3.5 rounded-2xl border-2 border-slate-200 flex items-center justify-between gap-3 bg-slate-50/70">
                <div>
                  <span class="text-[11px] font-black text-cyan-700">${q.grade}-сынып • ${q.category} • +${q.xpReward} XP</span>
                  <div class="font-extrabold text-sm text-slate-900">${q.title}</div>
                </div>
                <button data-quest-id="${q.id}" class="world-launch-quest btn-quest btn-coral text-xs py-2 px-3.5 shrink-0">Ойнау ▶</button>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <div class="mt-6 flex flex-wrap justify-between gap-3 pt-4 border-t border-slate-100">
          <button id="world-listen-btn" class="btn-quest btn-soft text-sm">🔊 Мекен тарихын тыңдау</button>
          <button id="world-goto-section" class="btn-quest btn-primary text-sm">${loc.actionLabel} ➜</button>
        </div>
      `;

      modal.classList.remove('hidden');
      effects.animateSection(content);

      const close = () => {
        sound.stopSpeaking();
        modal.classList.add('hidden');
        render(container);
      };

      document.getElementById('world-modal-close').addEventListener('click', close);
      document.getElementById('world-listen-btn').addEventListener('click', () => {
        sound.speakText(`${loc.name}. ${loc.description}`);
      });
      document.getElementById('world-goto-section').addEventListener('click', () => {
        sound.play('click');
        modal.classList.add('hidden');
        window.SoloQuest.app.navigate(loc.targetSection);
      });

      content.querySelectorAll('.world-author-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          sound.play('click');
          modal.classList.add('hidden');
          window.SoloQuest.app.navigate('authors', { openAuthorId: chip.getAttribute('data-author-id') });
        });
      });

      content.querySelectorAll('.world-launch-quest').forEach((btn) => {
        btn.addEventListener('click', () => {
          sound.play('click');
          const q = allQuests.find((item) => item.id === btn.getAttribute('data-quest-id'));
          if (q) {
            modal.classList.add('hidden');
            taskEngine.openQuestModal(q, () => render(container));
          }
        });
      });
    }

    container.querySelectorAll('.map-node, .world-loc-card').forEach((el) => {
      el.addEventListener('click', () => {
        sound.play('click');
        openLocation(el.getAttribute('data-loc-id'));
      });
    });

    effects.staggerCards('.world-loc-card', container);

    if (params && params.openLocationId) {
      openLocation(params.openLocationId);
    }
  }

  window.SoloQuest.pages.world = { render };
})();
