window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  let activeMode = 'flashcards';
  let cardIdx = 0;
  let flipped = false;

  function render(container) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const effects = window.SoloQuest.components.effects;
    const mascot = window.SoloQuest.components.mascot;
    const taskEngine = window.SoloQuest.components.taskEngine;
    const esc = taskEngine.escapeHtml;

    const words = window.SoloQuest.data.vocabulary || [];
    const state = storage.getState();
    const today = new Date().toISOString().slice(0, 10);
    const dailyDone = state.dailyWordDoneDate === today;

    const modes = [
      { id: 'flashcards', label: '🃏 Флешкарталар' },
      { id: 'match', label: '🔗 Мағынаны қос' },
      { id: 'guess', label: '🔍 Сөзді тап' },
      { id: 'complete', label: '✍️ Сөйлемді толықтыр' },
      { id: 'build', label: '🧱 Сөйлем құрастыр' },
      { id: 'daily', label: dailyDone ? '✅ Күндізгі сынақ' : '🌟 Күндізгі сынақ (+45 XP)' }
    ];

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase">🧪 Сөздік қоры</span>
          <h2 class="text-3xl font-black text-slate-900 mt-1">Сөздер зертханасы</h2>
          <p class="text-sm font-semibold text-slate-600 mt-1">Арал қаламгерлерінің шығармаларынан алынған ${words.length} көркем сөз, синоним-антоним және сөйлем құрау ойындары.</p>
        </div>
        <div class="px-4 py-2.5 rounded-2xl bg-white border-2 border-emerald-200 shadow-sm text-sm font-extrabold text-emerald-800">
          Меңгерілген сөздер: <span class="text-coral-600">${state.learnedWords.length} / ${words.length}</span>
        </div>
      </div>

      <!-- Mode Tabs -->
      <div class="flex flex-wrap gap-2.5 mb-6">
        ${modes
          .map(
            (m) => `
          <button data-mode="${m.id}" class="wl-mode-btn btn-quest text-xs sm:text-sm ${
              activeMode === m.id ? 'btn-primary' : 'btn-soft'
            }">${m.label}</button>`
          )
          .join('')}
      </div>

      <div id="wl-stage" class="quest-card p-6"></div>
    `;

    const stage = document.getElementById('wl-stage');

    if (activeMode === 'flashcards') {
      renderFlashcards(stage);
    } else if (activeMode === 'match') {
      renderMatch(stage);
    } else if (activeMode === 'guess') {
      renderGuess(stage);
    } else if (activeMode === 'complete') {
      renderComplete(stage);
    } else if (activeMode === 'build') {
      renderBuild(stage);
    } else if (activeMode === 'daily') {
      renderDaily(stage);
    }

    container.querySelectorAll('.wl-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        activeMode = btn.getAttribute('data-mode');
        render(container);
      });
    });

    function renderFlashcards(target) {
      const w = words[cardIdx];
      const learned = state.learnedWords.includes(w.id);

      target.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span class="px-3 py-1 rounded-full bg-cyan-100 text-cyan-800 text-xs font-black">${cardIdx + 1} / ${words.length} • ${w.grade}-сынып</span>
          <div class="flex gap-2">
            <button id="fc-tts" class="btn-quest btn-soft text-xs py-1.5 px-3">🔊 Тыңдау</button>
            <button id="fc-learn" class="btn-quest ${learned ? 'btn-emerald' : 'btn-yellow'} text-xs py-1.5 px-3">
              ${learned ? '✓ Үйрендім' : '⭐ Үйрендім (+8 XP)'}
            </button>
          </div>
        </div>

        <div class="flashcard-scene max-w-xl mx-auto my-4">
          <div id="fc-inner" class="flashcard-inner ${flipped ? 'is-flipped' : ''}">
            <div class="flashcard-face bg-gradient-to-br from-sky-500 via-cyan-500 to-teal-500 text-white shadow-xl border-4 border-white">
              <span class="px-3 py-1 rounded-full bg-white/20 text-xs font-black mb-3">${esc(w.partOfSpeech)} • ${esc(w.syllables)}</span>
              <h3 class="text-4xl font-black tracking-wide mb-3">${esc(w.word)}</h3>
              <p class="text-xs font-bold text-cyan-100">Мағынасын көру үшін карточканы бас 🔄</p>
            </div>
            <div class="flashcard-face flashcard-back bg-gradient-to-br from-amber-50 to-orange-50 text-slate-900 shadow-xl border-4 border-amber-300">
              <span class="text-xs font-black text-amber-700 uppercase mb-1">Мағынасы</span>
              <p class="text-lg font-extrabold mb-3">${esc(w.definition)}</p>
              <div class="flex flex-wrap justify-center gap-2 text-xs font-bold mb-3">
                <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">Синоним: ${esc(w.synonym)}</span>
                <span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">Антоним: ${esc(w.antonym)}</span>
              </div>
              <p class="text-xs font-bold text-slate-600 italic bg-white/80 px-3 py-2 rounded-xl border border-amber-200">${esc(w.example)}</p>
            </div>
          </div>
        </div>

        <div class="flex justify-center gap-4 mt-4">
          <button id="fc-prev" class="btn-quest btn-soft">⬅ Алдыңғы</button>
          <button id="fc-flip" class="btn-quest btn-purple">Аудару 🔄</button>
          <button id="fc-next" class="btn-quest btn-primary">Келесі ➜</button>
        </div>
      `;

      document.getElementById('fc-inner').addEventListener('click', () => {
        sound.play('click');
        flipped = !flipped;
        document.getElementById('fc-inner').classList.toggle('is-flipped', flipped);
      });
      document.getElementById('fc-flip').addEventListener('click', () => {
        sound.play('click');
        flipped = !flipped;
        document.getElementById('fc-inner').classList.toggle('is-flipped', flipped);
      });
      document.getElementById('fc-prev').addEventListener('click', () => {
        sound.play('click');
        flipped = false;
        cardIdx = (cardIdx - 1 + words.length) % words.length;
        renderFlashcards(target);
      });
      document.getElementById('fc-next').addEventListener('click', () => {
        sound.play('click');
        flipped = false;
        cardIdx = (cardIdx + 1) % words.length;
        renderFlashcards(target);
      });
      document.getElementById('fc-tts').addEventListener('click', () => {
        sound.speakText(`${w.word}. ${w.definition}`);
      });
      document.getElementById('fc-learn').addEventListener('click', () => {
        if (!learned) {
          storage.markWordLearned(w.id);
          sound.play('correct');
          mascot.say(`«${w.word}» сөзін сөздігіңе қостың! +8 XP!`, 'celebrate');
          render(container);
        }
      });
    }

    function renderMatch(target) {
      const subset = taskEngine.shuffleArray(words).slice(0, 4);
      const rightShuffled = taskEngine.shuffleArray(subset.map((w, i) => ({ def: w.definition, orig: i })));
      let selLeft = null;
      const links = {};

      function paint() {
        target.innerHTML = `
          <h3 class="text-xl font-black text-slate-900 mb-1">Сөздер мен мағыналарды сәйкестендір</h3>
          <p class="text-xs font-bold text-slate-500 mb-4">Сол жақтағы сөзді таңдап, оң жақтан дұрыс анықтамасын бас!</p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2.5">
              ${subset
                .map(
                  (w, i) => `<button data-l="${i}" class="wlm-l w-full p-3.5 rounded-2xl border-2 text-left font-black flex justify-between items-center ${
                    selLeft === i ? 'border-amber-400 bg-amber-50' : links[i] !== undefined ? 'border-cyan-400 bg-cyan-50' : 'border-slate-200 bg-white'
                  }"><span>${esc(w.word)}</span>${links[i] !== undefined ? `<span class="px-2 py-0.5 rounded-full bg-cyan-600 text-white text-xs">${i + 1}</span>` : ''}</button>`
                )
                .join('')}
            </div>
            <div class="space-y-2.5">
              ${rightShuffled
                .map((r) => {
                  const lIdx = Object.keys(links).find((k) => links[k] === r.orig);
                  return `<button data-r="${r.orig}" class="wlm-r w-full p-3.5 rounded-2xl border-2 text-left text-sm font-bold flex justify-between items-center ${
                    lIdx !== undefined ? 'border-cyan-400 bg-cyan-50' : 'border-slate-200 bg-white'
                  }"><span>${esc(r.def)}</span>${lIdx !== undefined ? `<span class="px-2 py-0.5 rounded-full bg-cyan-600 text-white text-xs">${Number(lIdx) + 1}</span>` : ''}</button>`;
                })
                .join('')}
            </div>
          </div>
          <div class="mt-5 flex gap-3">
            <button id="wlm-check" class="btn-quest btn-primary">Тексеру ✓</button>
            <button id="wlm-new" class="btn-quest btn-soft">Жаңа сөздер ↻</button>
          </div>
        `;

        target.querySelectorAll('.wlm-l').forEach((b) =>
          b.addEventListener('click', () => {
            sound.play('click');
            selLeft = Number(b.getAttribute('data-l'));
            paint();
          })
        );
        target.querySelectorAll('.wlm-r').forEach((b) =>
          b.addEventListener('click', () => {
            if (selLeft === null) return;
            sound.play('click');
            const r = Number(b.getAttribute('data-r'));
            Object.keys(links).forEach((k) => {
              if (links[k] === r) delete links[k];
            });
            links[selLeft] = r;
            selLeft = null;
            paint();
          })
        );
        document.getElementById('wlm-new').addEventListener('click', () => renderMatch(target));
        document.getElementById('wlm-check').addEventListener('click', () => {
          if (Object.keys(links).length < subset.length) {
            mascot.say('Барлық 4 сөзді жұптастыр!', 'encourage');
            return;
          }
          const ok = subset.every((_, i) => links[i] === i);
          if (ok) {
            sound.play('correct');
            effects.launchConfetti();
            subset.forEach((w) => storage.markWordLearned(w.id));
            storage.addXP(25, 'Сөз сәйкестендіру');
            mascot.say('Ғажап! Барлық сөз мағынасын дұрыс таптың! +25 XP!', 'celebrate');
            renderMatch(target);
          } else {
            sound.play('wrong');
            mascot.say('Кейбір жұптар сәйкес емес, қайта тексеріп көр!', 'encourage');
          }
        });
      }
      paint();
    }

    function renderGuess(target) {
      const pool = taskEngine.shuffleArray(words);
      const qWord = pool[0];
      const options = taskEngine.shuffleArray(pool.slice(0, 4));

      target.innerHTML = `
        <h3 class="text-xl font-black text-slate-900 mb-3">🔍 Анықтамасы бойынша сөзді тап!</h3>
        <div class="p-5 rounded-2xl bg-purple-50 border-2 border-purple-200 mb-4">
          <p class="text-lg font-extrabold text-slate-900">«${esc(qWord.definition)}»</p>
          <p class="text-xs font-bold text-purple-700 mt-2">Синонимі: ${esc(qWord.synonym)} • Антонимі: ${esc(qWord.antonym)}</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${options
            .map(
              (o) => `<button data-id="${o.id}" class="wlg-opt btn-quest btn-soft py-4 text-base">${esc(o.word)}</button>`
            )
            .join('')}
        </div>
        <div id="wlg-fb" class="mt-4"></div>
      `;

      target.querySelectorAll('.wlg-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ok = btn.getAttribute('data-id') === qWord.id;
          const fb = document.getElementById('wlg-fb');
          if (ok) {
            sound.play('correct');
            storage.markWordLearned(qWord.id);
            storage.addXP(15, 'Сөз табу');
            fb.innerHTML = `<div class="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 font-bold flex justify-between items-center">
              <span>🎉 Дұрыс! «${esc(qWord.word)}» (+15 XP)</span>
              <button id="wlg-next" class="btn-quest btn-emerald text-xs">Келесі ➜</button>
            </div>`;
            document.getElementById('wlg-next').addEventListener('click', () => renderGuess(target));
          } else {
            sound.play('wrong');
            effects.shakeElement(btn);
            fb.innerHTML = `<div class="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 font-bold text-sm">Бұл емес сияқты, тағы бір нұсқаны байқап көр!</div>`;
          }
        });
      });
    }

    function renderComplete(target) {
      const sentenceTasks = [
        { s: 'Теңіз үстінде ақ қанатты ____ қалықтап ұшып жүр.', opts: ['шағала', 'эпиграмма', 'ымырт', 'дилогия'], a: 'шағала' },
        { s: 'Кеме жел күшімен жүзу үшін ____ көтеріледі.', opts: ['желкен', 'тұғыр', 'шежіре', 'терме'], a: 'желкен' },
        { s: 'Зейнолла Шүкіров ауыр дертке мойымай, зор ____ танытты.', opts: ['қайсарлық', 'айлақ', 'самал', 'ымырт'], a: 'қайсарлық' },
        { s: 'Арал балықшылары таңертең кеме тоқтайтын ____ басында жиналды.', opts: ['айлақ', 'эпитафия', 'тілашар', 'бозжорға'], a: 'айлақ' }
      ];
      const item = sentenceTasks[Math.floor(Math.random() * sentenceTasks.length)];
      target.innerHTML = `
        <h3 class="text-xl font-black text-slate-900 mb-3">✍️ Сөйлемді дұрыс сөзбен толықтыр</h3>
        <div class="p-5 rounded-2xl bg-amber-50 border-2 border-amber-200 text-lg font-extrabold text-slate-900 mb-4">${esc(item.s)}</div>
        <div class="flex flex-wrap gap-3">
          ${taskEngine
            .shuffleArray(item.opts)
            .map((o) => `<button data-w="${esc(o)}" class="wlc-opt btn-quest btn-soft">${esc(o)}</button>`)
            .join('')}
        </div>
        <div id="wlc-fb" class="mt-4"></div>
      `;

      target.querySelectorAll('.wlc-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ok = btn.getAttribute('data-w') === item.a;
          const fb = document.getElementById('wlc-fb');
          if (ok) {
            sound.play('correct');
            storage.addXP(15, 'Сөйлем толықтыру');
            fb.innerHTML = `<div class="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 font-bold text-emerald-900 flex justify-between items-center">
              <span>✅ Тамаша! Дұрыс сөз: «${esc(item.a)}» (+15 XP)</span>
              <button id="wlc-next" class="btn-quest btn-emerald text-xs">Келесі ➜</button>
            </div>`;
            document.getElementById('wlc-next').addEventListener('click', () => renderComplete(target));
          } else {
            sound.play('wrong');
            fb.innerHTML = `<div class="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-sm font-bold">Сөйлем мағынасына қарап, басқа сөзді таңдап көр!</div>`;
          }
        });
      });
    }

    function renderBuild(target) {
      const pick = words[Math.floor(Math.random() * words.length)];
      target.innerHTML = `
        <h3 class="text-xl font-black text-slate-900 mb-2">🧱 Жаңа сөзбен сөйлем құрастыр</h3>
        <div class="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 mb-4">
          <div class="text-xs font-black text-sky-700 uppercase">Таңдалған сөз:</div>
          <div class="text-2xl font-black text-slate-900">${esc(pick.word)} <span class="text-sm font-bold text-slate-500">(${esc(pick.definition)})</span></div>
        </div>
        <textarea id="wlb-input" rows="3" placeholder="«${esc(pick.word)}» сөзін қатыстырып көркем сөйлем жаз..." class="w-full p-4 rounded-2xl border-2 border-slate-200 focus:border-cyan-500 focus:outline-none font-semibold"></textarea>
        <div class="mt-4 flex flex-wrap gap-3">
          <button id="wlb-check" class="btn-quest btn-emerald">Сөйлемді тексеру (+20 XP) ✓</button>
          <button id="wlb-other" class="btn-quest btn-soft text-sm">Басқа сөз ↻</button>
        </div>
        <div id="wlb-fb" class="mt-3"></div>
      `;

      document.getElementById('wlb-other').addEventListener('click', () => renderBuild(target));
      document.getElementById('wlb-check').addEventListener('click', () => {
        const val = document.getElementById('wlb-input').value.trim();
        const stem = pick.word.slice(0, Math.max(3, pick.word.length - 1)).toLowerCase();
        const fb = document.getElementById('wlb-fb');
        if (val.length < 10 || !val.toLowerCase().includes(stem)) {
          sound.play('wrong');
          fb.innerHTML = `<div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm font-bold">Сөйлемде «${esc(pick.word)}» сөзін (немесе септелген түрін) қолданып, толық сөйлем жаз!</div>`;
          return;
        }
        sound.play('complete');
        storage.markWordLearned(pick.id);
        storage.addXP(20, 'Сөйлем құрастыру');
        mascot.say('Керемет сөйлем! Сөздік қорың байып келеді!', 'celebrate');
        fb.innerHTML = `<div class="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 font-bold">🎉 Жарайсың! Сөйлемің қабылданды (+20 XP)!</div>`;
      });
    }

    function renderDaily(target) {
      if (dailyDone) {
        target.innerHTML = `
          <div class="text-center py-8">
            <div class="text-5xl mb-3">🌟</div>
            <h3 class="text-2xl font-black text-slate-900">Бүгінгі сөздік сынағы орындалды!</h3>
            <p class="text-sm font-bold text-slate-600 mt-1">Ертең жаңа сөздермен орал немесе басқа бөлімдерде жаттығуды жалғастыр!</p>
          </div>`;
        return;
      }

      const picks = taskEngine.shuffleArray(words).slice(0, 3);
      let step = 0;
      let score = 0;

      function paintDaily() {
        if (step >= picks.length) {
          state.dailyWordDoneDate = today;
          storage.save();
          storage.addXP(45, 'Күндізгі сөздік сынағы');
          effects.launchConfetti();
          sound.play('complete');
          target.innerHTML = `
            <div class="text-center py-8">
              <div class="text-5xl mb-3">🏆</div>
              <h3 class="text-2xl font-black text-slate-900">Күндізгі сөздік сынағы аяқталды!</h3>
              <p class="font-bold text-slate-600 mt-1">Нәтиже: ${score} / ${picks.length} • Сыйақы: +45 XP!</p>
            </div>`;
          return;
        }
        const cur = picks[step];
        const opts = taskEngine.shuffleArray([cur, ...words.filter((x) => x.id !== cur.id).slice(0, 3)]);
        target.innerHTML = `
          <div class="flex justify-between items-center mb-3">
            <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black">Күндізгі сынақ: ${step + 1} / ${picks.length}</span>
          </div>
          <h3 class="text-xl font-black text-slate-900 mb-3">«${esc(cur.word)}» сөзінің дұрыс мағынасы қайсы?</h3>
          <div class="grid grid-cols-1 gap-2.5">
            ${opts
              .map(
                (o) => `<button data-id="${o.id}" class="wld-opt text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-cyan-400 font-bold text-sm">${esc(o.definition)}</button>`
              )
              .join('')}
          </div>
        `;
        target.querySelectorAll('.wld-opt').forEach((b) =>
          b.addEventListener('click', () => {
            if (b.getAttribute('data-id') === cur.id) {
              score += 1;
              storage.markWordLearned(cur.id);
              sound.play('correct');
            } else {
              sound.play('wrong');
            }
            step += 1;
            paintDaily();
          })
        );
      }
      paintDaily();
    }
  }

  window.SoloQuest.pages.wordlab = { render };
})();
