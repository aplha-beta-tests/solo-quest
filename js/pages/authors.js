window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  let activeCategory = 'all';
  let searchQuery = '';

  function renderPortraitSvg(author) {
    return `
      <div class="w-16 h-16 rounded-2xl bg-gradient-to-br ${author.badgeColor || 'from-sky-500 to-cyan-500'} text-white flex items-center justify-center text-3xl shadow-md border-2 border-white shrink-0">
        ${author.accentEmoji || '✍️'}
      </div>
    `;
  }

  function render(container, params) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const effects = window.SoloQuest.components.effects;
    const mascot = window.SoloQuest.components.mascot;
    const taskEngine = window.SoloQuest.components.taskEngine;
    const esc = taskEngine.escapeHtml;

    const categories = window.SoloQuest.data.authorCategories || [];
    const authors = storage.getMergedAuthors();
    const state = storage.getState();

    const filtered = authors.filter((a) => {
      const catMatch = activeCategory === 'all' || a.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const textMatch = !q || a.name.toLowerCase().includes(q) || (a.shortBio || '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span class="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-black uppercase">🖋️ Тексерілген деректер қоры</span>
          <h2 class="text-3xl font-black text-slate-900 mt-1">Арал ауданының ақын-жазушылары</h2>
          <p class="text-sm font-semibold text-slate-600 mt-1">Сыр мен Арал топырағынан шыққан шынайы қаламгерлердің өмірі, туындылары мен сөйлеу тапсырмалары.</p>
        </div>
        <button id="auth-goto-teacher" class="btn-quest btn-soft text-xs">📝 Мәтін / Автор өңдеу (Мұғалім бөлмесі)</button>
      </div>

      <!-- Category Filter & Search -->
      <div class="quest-card p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2">
          ${categories
            .map(
              (c) => `
            <button data-cat="${c.id}" class="auth-cat-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
              activeCategory === c.id ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-cyan-50'
            }">${c.icon} ${c.label}</button>`
            )
            .join('')}
        </div>
        <input id="auth-search" type="search" value="${esc(searchQuery)}" placeholder="Аты-жөні бойынша іздеу..." class="px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-cyan-500 focus:outline-none text-sm font-bold w-full md:w-64"/>
      </div>

      <!-- Author Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        ${filtered
          .map((a) => {
            const explored = state.exploredAuthors.includes(a.id);
            return `
            <article data-author-id="${a.id}" class="auth-card quest-card quest-card-interactive p-5 flex flex-col justify-between cursor-pointer">
              <div>
                <div class="flex items-start gap-3.5">
                  ${renderPortraitSvg(a)}
                  <div class="min-w-0">
                    <span class="inline-block px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-800 text-[11px] font-black">${esc(a.categoryLabel)}</span>
                    <h3 class="text-lg font-black text-slate-900 mt-1 leading-snug">${esc(a.name)}</h3>
                    <p class="text-xs font-bold text-slate-500">${esc(a.years)}</p>
                  </div>
                </div>
                <p class="text-xs font-bold text-amber-700 mt-3 bg-amber-50 px-3 py-1.5 rounded-xl">📍 ${esc(a.birthplace)}</p>
                <p class="text-sm font-semibold text-slate-700 mt-3 line-clamp-3">${esc(a.shortBio)}</p>
              </div>

              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span class="text-xs font-extrabold ${explored ? 'text-emerald-600' : 'text-slate-500'}">
                  ${explored ? '✓ Оқылған' : '📚 ' + (a.works || []).length + ' негізгі еңбек'}
                </span>
                <span class="btn-quest btn-primary text-xs py-1.5 px-3.5">Толығырақ ➜</span>
              </div>
            </article>`;
          })
          .join('')}
      </div>

      <!-- Author Detail Modal -->
      <div id="author-modal" class="hidden fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
        <div id="author-modal-content" class="quest-card max-w-3xl w-full p-6 md:p-8 max-h-[90vh] overflow-y-auto bg-white"></div>
      </div>
    `;

    function openAuthor(authorId) {
      const author = authors.find((x) => x.id === authorId);
      if (!author) return;
      storage.markAuthorExplored(author.id);
      mascot.say(`${author.name} — Арал әдебиетінің мақтанышы! Шығармаларымен танысып шық!`, 'happy');

      const modal = document.getElementById('author-modal');
      const content = document.getElementById('author-modal-content');
      const ex = author.verifiedExcerpt || {};

      content.innerHTML = `
        <div class="flex items-start justify-between gap-4 pb-4 border-b-2 border-cyan-100">
          <div class="flex items-center gap-4">
            ${renderPortraitSvg(author)}
            <div>
              <span class="px-3 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-black">${esc(author.categoryLabel)}</span>
              <h3 class="text-2xl font-black text-slate-900 mt-1">${esc(author.name)}</h3>
              <p class="text-xs font-bold text-slate-500">${esc(author.years)} • 📍 ${esc(author.birthplace)}</p>
            </div>
          </div>
          <div class="flex gap-2">
            <button id="am-listen-bio" class="btn-quest btn-soft text-xs py-2 px-3">🔊 Тыңдау</button>
            <button id="am-close" class="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-100 hover:text-rose-600 font-black">✕</button>
          </div>
        </div>

        <!-- Bio -->
        <div class="mt-4">
          <h4 class="font-black text-slate-900 text-base mb-1.5">👤 Қысқаша өмірбаяны</h4>
          <p class="text-sm font-semibold text-slate-700 leading-relaxed bg-sky-50/70 p-4 rounded-2xl border border-sky-100">${esc(author.shortBio)}</p>
        </div>

        <!-- Works & Facts -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h4 class="font-black text-slate-900 text-sm mb-2">📚 Негізгі шығармалары</h4>
            <ul class="space-y-1.5 text-sm font-semibold text-slate-700">
              ${(author.works || [])
                .map((w) => `<li class="flex items-start gap-2"><span class="text-cyan-600">•</span><span><strong>${esc(w.title)}</strong> <span class="text-xs text-slate-500">(${esc(w.year)}, ${esc(w.genre)})</span></span></li>`)
                .join('')}
            </ul>
          </div>

          <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
            <h4 class="font-black text-slate-900 text-sm mb-2">✨ Қызықты деректер</h4>
            <ul class="space-y-1.5 text-sm font-semibold text-slate-700">
              ${(author.facts || []).map((f) => `<li class="flex items-start gap-2"><span>⭐</span><span>${esc(f)}</span></li>`).join('')}
            </ul>
          </div>
        </div>

        <!-- Themes & Characters -->
        <div class="mt-4">
          <h4 class="font-black text-slate-900 text-sm mb-2">🎯 Негізгі әдеби тақырыптары</h4>
          <div class="flex flex-wrap gap-2">
            ${(author.themes || []).map((t) => `<span class="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-extrabold">${esc(t)}</span>`).join('')}
          </div>
        </div>

        ${
          author.characters && author.characters.length
            ? `<div class="mt-4">
                <h4 class="font-black text-slate-900 text-sm mb-2">🎭 Шығарма кейіпкерлері</h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  ${author.characters
                    .map(
                      (ch) => `<div class="p-3 rounded-xl bg-white border border-slate-200 text-xs">
                        <div class="font-black text-slate-900">${esc(ch.name)} <span class="text-cyan-700 font-bold">(${esc(ch.role)})</span></div>
                        <p class="font-semibold text-slate-600 mt-0.5">${esc(ch.desc)}</p>
                      </div>`
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }

        <!-- Verified Excerpt or Clearly Marked Editable Placeholder -->
        <div class="mt-5 p-4 rounded-2xl border-2 ${ex.isEditablePlaceholder ? 'bg-amber-50 border-dashed border-amber-400' : 'bg-emerald-50/70 border-emerald-200'}">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h4 class="font-black text-sm text-slate-900">📜 ${esc(ex.title || 'Шығармадан үзінді')}</h4>
            <div class="flex gap-2">
              <button id="am-listen-poem" class="px-3 py-1 rounded-xl bg-white border border-slate-300 text-xs font-extrabold hover:bg-cyan-50">🔊 Оқып беру</button>
              ${ex.isEditablePlaceholder ? '<button id="am-edit-placeholder" class="px-3 py-1 rounded-xl bg-amber-400 text-slate-900 text-xs font-black">✏️ Мәтін қосу</button>' : ''}
            </div>
          </div>
          <p class="text-xs font-bold text-slate-500 mb-2">${esc(ex.note || '')}</p>
          <pre class="whitespace-pre-wrap font-sans text-sm font-bold text-slate-800 leading-relaxed">${esc(ex.text || '')}</pre>
        </div>

        <!-- Vocabulary from Author -->
        <div class="mt-5">
          <h4 class="font-black text-slate-900 text-sm mb-2">🧪 Шығарма сөздігі</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${(author.vocabulary || [])
              .map(
                (v) => `<div class="p-3 rounded-xl bg-cyan-50/70 border border-cyan-200 text-xs">
                  <span class="font-black text-cyan-900">${esc(v.word)}:</span>
                  <span class="font-semibold text-slate-700">${esc(v.meaning)}</span>
                </div>`
              )
              .join('')}
          </div>
        </div>

        <!-- Speaking Prompts -->
        <div class="mt-5 p-4 rounded-2xl bg-purple-50 border border-purple-200">
          <h4 class="font-black text-purple-900 text-sm mb-2">🎙️ Ой қозғау және сөйлеу тапсырмалары</h4>
          <ul class="space-y-1.5 text-sm font-bold text-slate-800 mb-3">
            ${(author.speakingPrompts || []).map((sp) => `<li>💬 ${esc(sp)}</li>`).join('')}
          </ul>
          <button id="am-goto-speaking" class="btn-quest btn-purple text-xs py-2 px-4">Сөйлеу зертханасында жаттығу ➜</button>
        </div>
      `;

      modal.classList.remove('hidden');
      effects.animateSection(content);

      document.getElementById('am-close').addEventListener('click', () => {
        sound.stopSpeaking();
        modal.classList.add('hidden');
        render(container);
      });

      document.getElementById('am-listen-bio').addEventListener('click', () => {
        sound.speakText(`${author.name}. ${author.shortBio}`);
      });

      document.getElementById('am-listen-poem').addEventListener('click', () => {
        sound.speakText(ex.text || '');
      });

      const editBtn = document.getElementById('am-edit-placeholder');
      if (editBtn) {
        editBtn.addEventListener('click', () => {
          sound.play('click');
          modal.classList.add('hidden');
          window.SoloQuest.app.navigate('teacher', { editAuthorId: author.id });
        });
      }

      document.getElementById('am-goto-speaking').addEventListener('click', () => {
        sound.play('click');
        modal.classList.add('hidden');
        window.SoloQuest.app.navigate('speaking');
      });
    }

    document.getElementById('auth-goto-teacher').addEventListener('click', () => {
      sound.play('click');
      window.SoloQuest.app.navigate('teacher');
    });

    container.querySelectorAll('.auth-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        activeCategory = btn.getAttribute('data-cat');
        render(container);
      });
    });

    document.getElementById('auth-search').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render(container);
      const inp = document.getElementById('auth-search');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });

    container.querySelectorAll('.auth-card').forEach((card) => {
      card.addEventListener('click', () => {
        sound.play('click');
        openAuthor(card.getAttribute('data-author-id'));
      });
    });

    effects.staggerCards('.auth-card', container);

    if (params && params.openAuthorId) {
      openAuthor(params.openAuthorId);
    }
  }

  window.SoloQuest.pages.authors = { render };
})();
