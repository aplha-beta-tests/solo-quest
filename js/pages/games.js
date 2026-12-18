window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  function render(container) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const effects = window.SoloQuest.components.effects;
    const mascot = window.SoloQuest.components.mascot;
    const taskEngine = window.SoloQuest.components.taskEngine;
    const esc = taskEngine.escapeHtml;
    const shuffle = taskEngine.shuffleArray;

    const catalog = window.SoloQuest.data.gamesCatalog || [];
    const content = window.SoloQuest.data.gamesContent || {};
    const state = storage.getState();

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span class="px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-black uppercase">🎮 15 интерактивті мини-ойын</span>
          <h2 class="text-3xl font-black text-slate-900 mt-1">Әдеби ойындар алаңы</h2>
          <p class="text-sm font-semibold text-slate-600 mt-1">Ойнап жүріп үйрен! Әр ойында ұпай жинап, рекорд орнат және XP ал!</p>
        </div>
        <div class="px-4 py-2.5 rounded-2xl bg-white border-2 border-amber-200 shadow-sm text-sm font-extrabold text-amber-800">
          Ойналған ойындар: <span class="text-purple-700">${Object.keys(state.gameHighScores).length} / ${catalog.length}</span>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        ${catalog
          .map((g, idx) => {
            const best = state.gameHighScores[g.id];
            return `
            <div class="game-card quest-card quest-card-interactive p-5 flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-3 mb-3">
                  <div class="w-14 h-14 rounded-2xl bg-gradient-to-br ${g.color} text-white text-3xl flex items-center justify-center shadow-md">${g.emoji}</div>
                  <div class="text-right">
                    <span class="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-black">+${g.xp} XP</span>
                    ${best !== undefined ? `<div class="text-[11px] font-black text-emerald-600 mt-1">Рекорд: ${best} ұпай</div>` : ''}
                  </div>
                </div>
                <h3 class="text-lg font-black text-slate-900">${idx + 1}. «${esc(g.title)}»</h3>
                <p class="text-xs font-semibold text-slate-600 mt-1">${esc(g.desc)}</p>
              </div>
              <button data-game="${g.id}" class="g-play-btn btn-quest btn-primary w-full mt-4 text-sm py-2.5">Ойнау 🎮</button>
            </div>`;
          })
          .join('')}
      </div>

      <!-- Arcade Game Modal -->
      <div id="game-modal" class="hidden fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
        <div id="game-modal-body" class="quest-card max-w-2xl w-full p-6 md:p-8 max-h-[92vh] overflow-y-auto bg-white"></div>
      </div>
    `;

    function launchGame(gameId) {
      const gameMeta = catalog.find((x) => x.id === gameId);
      const modal = document.getElementById('game-modal');
      const body = document.getElementById('game-modal-body');
      if (!gameMeta || !modal || !body) return;

      let activeTimer = null;
      function closeGame() {
        if (activeTimer) clearInterval(activeTimer);
        sound.stopSpeaking();
        modal.classList.add('hidden');
        render(container);
      }

      function finishGame(score, subtitle) {
        if (activeTimer) clearInterval(activeTimer);
        storage.recordGameScore(gameMeta.id, score, gameMeta.xp);
        sound.play('complete');
        effects.launchConfetti();
        mascot.say(`«${gameMeta.title}» ойынын аяқтадың! ${score} ұпай!`, 'celebrate');

        body.innerHTML = `
          <div class="text-center py-6">
            <div class="text-6xl mb-3 floating-slow">${gameMeta.emoji}</div>
            <h3 class="text-2xl font-black text-slate-900">Ойын аяқталды!</h3>
            <p class="text-sm font-bold text-slate-600 mt-1">${esc(subtitle || gameMeta.title)}</p>
            <div class="grid grid-cols-2 gap-4 max-w-sm mx-auto my-6">
              <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-200">
                <div class="text-xs font-black text-purple-700 uppercase">Ойын ұпайы</div>
                <div class="text-2xl font-black text-purple-900">${score}</div>
              </div>
              <div class="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200">
                <div class="text-xs font-black text-amber-700 uppercase">Платформа XP</div>
                <div class="text-2xl font-black text-amber-700">+${gameMeta.xp} XP</div>
              </div>
            </div>
            <div class="flex justify-center gap-3">
              <button id="gm-replay" class="btn-quest btn-yellow">Қайта ойнау ↻</button>
              <button id="gm-exit" class="btn-quest btn-primary">Жабу ✓</button>
            </div>
          </div>
        `;
        document.getElementById('gm-replay').addEventListener('click', () => launchGame(gameId));
        document.getElementById('gm-exit').addEventListener('click', closeGame);
      }

      function shell(innerHtml, scoreText) {
        body.innerHTML = `
          <div class="flex items-center justify-between gap-3 pb-3 mb-4 border-b-2 border-cyan-100">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl">${gameMeta.emoji}</span>
              <div>
                <h3 class="text-xl font-black text-slate-900">${esc(gameMeta.title)}</h3>
                <div id="gm-score-pill" class="text-xs font-extrabold text-cyan-700">${esc(scoreText || '')}</div>
              </div>
            </div>
            <button id="gm-close-btn" class="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-100 hover:text-rose-600 font-black">✕</button>
          </div>
          <div id="gm-stage">${innerHtml}</div>
        `;
        document.getElementById('gm-close-btn').addEventListener('click', closeGame);
      }

      modal.classList.remove('hidden');
      effects.animateSection(body);

      // 1. Кім жылдам? (30s Timed Sprint)
      if (gameId === 'kim-zhyldam') {
        const pool = shuffle(content.quickQuiz);
        let idx = 0, score = 0, time = 30;
        function draw() {
          if (idx >= pool.length || time <= 0) return finishGame(score, `Сен ${idx} сұрақтан өттің!`);
          const q = pool[idx];
          shell(`
            <div class="flex justify-between mb-3 text-sm font-black">
              <span id="kz-t" class="px-3 py-1 rounded-xl bg-rose-100 text-rose-700">⏱️ ${time} сек</span>
              <span class="px-3 py-1 rounded-xl bg-amber-100 text-amber-800">⚡ ${score} ұпай</span>
            </div>
            <h4 class="text-lg font-black text-slate-900 mb-4">${esc(q.q)}</h4>
            <div class="grid grid-cols-1 gap-2.5">
              ${q.opts.map((o, i) => `<button data-i="${i}" class="kz-btn text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-cyan-400 font-bold">${esc(o)}</button>`).join('')}
            </div>
          `, `Сұрақ ${idx + 1} / ${pool.length}`);
          document.querySelectorAll('.kz-btn').forEach((b) =>
            b.addEventListener('click', () => {
              if (Number(b.getAttribute('data-i')) === q.a) {
                score += 20;
                sound.play('correct');
              } else {
                sound.play('wrong');
              }
              idx += 1;
              draw();
            })
          );
        }
        activeTimer = setInterval(() => {
          time -= 1;
          const el = document.getElementById('kz-t');
          if (el) el.textContent = `⏱️ ${time} сек`;
          if (time <= 0) finishGame(score, 'Уақыт аяқталды!');
        }, 1000);
        draw();
      }

      // 2. Жасырын сөз (Kazakh Wordle)
      else if (gameId === 'zhasyryn-soz') {
        const item = shuffle(content.wordleWords)[0];
        const target = item.word.toUpperCase();
        const guesses = [];
        const maxRows = 5;
        let current = '';

        function draw() {
          const rows = Array.from({ length: maxRows }, (_, r) => {
            const g = guesses[r] || (r === guesses.length ? current : '');
            const evaluated = r < guesses.length;
            return `<div class="grid grid-cols-5 gap-2 max-w-xs mx-auto">
              ${Array.from({ length: 5 }, (_, c) => {
                const ch = g[c] || '';
                let cls = 'bg-white border-slate-300 text-slate-900';
                if (evaluated) {
                  if (target[c] === ch) cls = 'bg-emerald-500 border-emerald-600 text-white';
                  else if (target.includes(ch)) cls = 'bg-amber-400 border-amber-500 text-slate-900';
                  else cls = 'bg-slate-400 border-slate-500 text-white';
                }
                return `<div class="h-12 rounded-xl border-2 font-black text-xl flex items-center justify-center ${cls}">${esc(ch)}</div>`;
              }).join('')}
            </div>`;
          }).join('');

          const keys = 'АӘБГҒДЕЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЫІЭЮЯ'.split('');
          shell(`
            <p class="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs font-extrabold text-purple-900 mb-3">💡 Көмек: ${esc(item.hint)}</p>
            <div class="space-y-2 mb-4">${rows}</div>
            <div class="flex flex-wrap justify-center gap-1 mb-3">
              ${keys.map((k) => `<button data-k="${k}" class="zw-k px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-cyan-100 font-black text-xs">${k}</button>`).join('')}
            </div>
            <div class="flex justify-center gap-2">
              <button id="zw-del" class="btn-quest btn-soft text-xs py-2 px-4">⌫ Өшіру</button>
              <button id="zw-sub" class="btn-quest btn-emerald text-xs py-2 px-5">Тексеру ✓</button>
            </div>
          `, `Мүмкіндік: ${guesses.length} / ${maxRows}`);

          document.querySelectorAll('.zw-k').forEach((b) =>
            b.addEventListener('click', () => {
              if (current.length < 5) {
                sound.play('click');
                current += b.getAttribute('data-k');
                draw();
              }
            })
          );
          document.getElementById('zw-del').addEventListener('click', () => {
            current = current.slice(0, -1);
            draw();
          });
          document.getElementById('zw-sub').addEventListener('click', () => {
            if (current.length < 5) return;
            guesses.push(current);
            if (current === target) {
              const pts = (maxRows - guesses.length + 1) * 25;
              return finishGame(pts, `Жасырын сөз «${target}» табылды!`);
            }
            current = '';
            if (guesses.length >= maxRows) {
              return finishGame(20, `Жасырын сөз: «${target}»`);
            }
            sound.play('wrong');
            draw();
          });
        }
        draw();
      }

      // 3. Ақынның ізін тап (Progressive Clues)
      else if (gameId === 'aqyn-izi') {
        const cases = shuffle(content.poetClues);
        let idx = 0, revealed = 1, score = 0;
        function draw() {
          if (idx >= cases.length) return finishGame(score, 'Барлық ақын-жазушының ізі табылды!');
          const c = cases[idx];
          shell(`
            <div class="space-y-2 mb-4">
              ${c.clues.slice(0, revealed).map((cl, i) => `<div class="p-3 rounded-xl bg-sky-50 border border-sky-200 text-sm font-bold">🔎 ${i + 1}-дерек: ${esc(cl)}</div>`).join('')}
            </div>
            ${revealed < c.clues.length ? `<button id="ai-more" class="btn-quest btn-yellow text-xs mb-4">Келесі деректі ашу (-5 ұпай)</button>` : ''}
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${shuffle(c.options).map((o) => `<button data-o="${esc(o)}" class="ai-opt btn-quest btn-soft text-sm">${esc(o)}</button>`).join('')}
            </div>
          `, `Кезең ${idx + 1} / ${cases.length} • Ұпай: ${score}`);
          const moreBtn = document.getElementById('ai-more');
          if (moreBtn) moreBtn.addEventListener('click', () => { revealed += 1; draw(); });
          document.querySelectorAll('.ai-opt').forEach((b) =>
            b.addEventListener('click', () => {
              if (b.getAttribute('data-o') === c.answer) {
                score += Math.max(10, 30 - (revealed - 1) * 8);
                sound.play('correct');
                idx += 1;
                revealed = 1;
                draw();
              } else {
                sound.play('wrong');
                effects.shakeElement(b);
              }
            })
          );
        }
        draw();
      }

      // 4. Кейіпкерді таны | 10. Шығарманы таны | 5. Өлеңді жалғастыр (Choice Arcade)
      else if (gameId === 'keyipker-tany' || gameId === 'shygarmany-tany' || gameId === 'olendi-zhalgastyr') {
        const rawList =
          gameId === 'keyipker-tany'
            ? content.charactersGame.map((x) => ({ title: 'Кейіпкерді сипаттамасынан таны:', text: x.trait, opts: x.opts, a: x.a }))
            : gameId === 'shygarmany-tany'
              ? content.identifyWork.map((x) => ({ title: 'Сипаттама бойынша шығарманы таны:', text: x.desc, opts: x.opts, a: x.a }))
              : content.continuePoem.map((x) => ({ title: x.author, text: x.start, opts: x.opts, a: x.a }));

        const list = shuffle(rawList);
        let idx = 0, score = 0;

        function draw() {
          if (idx >= list.length) return finishGame(score, `Сен ${score} ұпай жинадың!`);
          const item = list[idx];
          const mapped = shuffle(item.opts.map((o, i) => ({ text: o, ok: i === item.a })));
          shell(`
            <div class="text-xs font-black text-purple-700 mb-2">${esc(item.title)}</div>
            <div class="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 font-extrabold text-slate-900 whitespace-pre-line mb-4">${esc(item.text)}</div>
            <div class="grid grid-cols-1 gap-2.5">
              ${mapped.map((m) => `<button data-ok="${m.ok}" class="ca-opt text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-cyan-400 font-bold text-sm">${esc(m.text)}</button>`).join('')}
            </div>
          `, `Раунд ${idx + 1} / ${list.length} • Ұпай: ${score}`);
          document.querySelectorAll('.ca-opt').forEach((b) =>
            b.addEventListener('click', () => {
              if (b.getAttribute('data-ok') === 'true') {
                score += 25;
                sound.play('correct');
              } else {
                sound.play('wrong');
              }
              idx += 1;
              draw();
            })
          );
        }
        draw();
      }

      // 6. Сөз құрастыр (Letter Scramble)
      else if (gameId === 'soz-qurastyr') {
        const list = shuffle(content.scrambleWords).slice(0, 4);
        let idx = 0, score = 0;

        function startRound() {
          if (idx >= list.length) return finishGame(score, 'Барлық сөз сәтті құрастырылды!');
          const cur = list[idx];
          const letters = shuffle(cur.word.split('').map((ch, i) => ({ ch, id: i })));
          const chosen = [];

          function paint() {
            const avail = letters.filter((l) => !chosen.some((c) => c.id === l.id));
            shell(`
              <p class="text-sm font-bold text-slate-600 mb-3">💡 Мағынасы: <strong>${esc(cur.hint)}</strong></p>
              <div class="min-h-[60px] p-3 rounded-2xl bg-sky-50 border-2 border-cyan-300 flex flex-wrap justify-center gap-2 mb-4">
                ${chosen.length ? chosen.map((c) => `<span class="px-3.5 py-2 rounded-xl bg-cyan-500 text-white font-black text-lg">${c.ch}</span>`).join('') : '<span class="text-xs font-bold text-slate-400 self-center">Төмендегі әріптерді ретімен бас...</span>'}
              </div>
              <div class="flex flex-wrap justify-center gap-2 mb-4">
                ${avail.map((l) => `<button data-lid="${l.id}" class="sq-l px-4 py-2.5 rounded-xl bg-white border-2 border-slate-300 hover:border-amber-400 font-black text-lg shadow-sm">${l.ch}</button>`).join('')}
              </div>
              <div class="flex justify-center gap-3">
                <button id="sq-clear" class="btn-quest btn-soft text-xs">Тазалау ↺</button>
                <button id="sq-check" class="btn-quest btn-emerald text-xs">Тексеру ✓</button>
              </div>
            `, `Сөз ${idx + 1} / ${list.length} • Ұпай: ${score}`);
            document.querySelectorAll('.sq-l').forEach((b) =>
              b.addEventListener('click', () => {
                sound.play('click');
                const found = letters.find((x) => x.id === Number(b.getAttribute('data-lid')));
                if (found) chosen.push(found);
                paint();
              })
            );
            document.getElementById('sq-clear').addEventListener('click', () => {
              chosen.length = 0;
              paint();
            });
            document.getElementById('sq-check').addEventListener('click', () => {
              const formed = chosen.map((c) => c.ch).join('');
              if (formed === cur.word) {
                score += 25;
                sound.play('correct');
                idx += 1;
                startRound();
              } else {
                sound.play('wrong');
                chosen.length = 0;
                paint();
              }
            });
          }
          paint();
        }
        startRound();
      }

      // 7. Артық сөзді тап
      else if (gameId === 'artyq-soz') {
        const list = shuffle(content.oddOneOut);
        let idx = 0, score = 0;
        function draw() {
          if (idx >= list.length) return finishGame(score, 'Барлық артық сөз дәл анықталды!');
          const cur = list[idx];
          shell(`
            <p class="font-extrabold text-slate-900 mb-4">${esc(cur.prompt)}</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${cur.items.map((it, i) => `<button data-i="${i}" class="ao-btn btn-quest btn-soft py-4">${esc(it)}</button>`).join('')}
            </div>
            <div id="ao-fb" class="mt-4"></div>
          `, `Раунд ${idx + 1} / ${list.length} • Ұпай: ${score}`);
          document.querySelectorAll('.ao-btn').forEach((b) =>
            b.addEventListener('click', () => {
              const ok = Number(b.getAttribute('data-i')) === cur.oddIndex;
              if (ok) {
                score += 25;
                sound.play('correct');
                document.getElementById('ao-fb').innerHTML = `<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-bold flex justify-between items-center">
                  <span>✅ Дұрыс! ${esc(cur.reason)}</span>
                  <button id="ao-next" class="btn-quest btn-emerald text-xs">Келесі ➜</button>
                </div>`;
                document.getElementById('ao-next').addEventListener('click', () => { idx += 1; draw(); });
              } else {
                sound.play('wrong');
                effects.shakeElement(b);
              }
            })
          );
        }
        draw();
      }

      // 8. Әдеби детектив
      else if (gameId === 'adebi-detektiv') {
        const cases = content.detectiveCases;
        let idx = 0, score = 0;
        function draw() {
          if (idx >= cases.length) return finishGame(score, 'Барлық әдеби құпия істер сәтті ашылды!');
          const cs = cases[idx];
          shell(`
            <div class="p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-200 mb-4">
              <div class="text-xs font-black text-indigo-800 uppercase mb-1">📁 ${esc(cs.title)}</div>
              <p class="font-bold text-slate-900 text-sm leading-relaxed">${esc(cs.clue)}</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${cs.opts.map((o, i) => `<button data-i="${i}" class="det-btn btn-quest btn-soft">${esc(o)}</button>`).join('')}
            </div>
            <div id="det-fb" class="mt-4"></div>
          `, `Іс ${idx + 1} / ${cases.length} • Ұпай: ${score}`);
          document.querySelectorAll('.det-btn').forEach((b) =>
            b.addEventListener('click', () => {
              const ok = Number(b.getAttribute('data-i')) === cs.a;
              if (ok) {
                score += 35;
                sound.play('correct');
                document.getElementById('det-fb').innerHTML = `<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-bold flex justify-between items-center">
                  <span>🕵️ ${esc(cs.explain)}</span>
                  <button id="det-next" class="btn-quest btn-emerald text-xs">Келесі іс ➜</button>
                </div>`;
                document.getElementById('det-next').addEventListener('click', () => { idx += 1; draw(); });
              } else {
                sound.play('wrong');
                effects.shakeElement(b);
              }
            })
          );
        }
        draw();
      }

      // 9. Дұрыс ретін тап
      else if (gameId === 'durys-ret') {
        const list = content.orderChallenges;
        let idx = 0, score = 0;
        function startRound() {
          if (idx >= list.length) return finishGame(score, 'Реттілік шебері атандың!');
          const item = list[idx];
          let cur = shuffle(item.items);
          if (cur.every((v, i) => v === item.items[i])) [cur[0], cur[1]] = [cur[1], cur[0]];
          function paint() {
            shell(`
              <p class="font-extrabold text-slate-900 mb-3">${esc(item.prompt)}</p>
              <div class="space-y-2 mb-4">
                ${cur.map((t, i) => `
                  <div class="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border-2 border-slate-200">
                    <span class="font-bold text-sm">${i + 1}. ${esc(t)}</span>
                    <div class="flex gap-1">
                      <button data-m="up" data-i="${i}" class="px-2.5 py-1 rounded bg-sky-100 font-black ${i === 0 ? 'opacity-30' : ''}">▲</button>
                      <button data-m="dn" data-i="${i}" class="px-2.5 py-1 rounded bg-sky-100 font-black ${i === cur.length - 1 ? 'opacity-30' : ''}">▼</button>
                    </div>
                  </div>`).join('')}
              </div>
              <button id="dr-check" class="btn-quest btn-primary">Тексеру ✓</button>
            `, `Тапсырма ${idx + 1} / ${list.length}`);
            document.querySelectorAll('button[data-m]').forEach((b) =>
              b.addEventListener('click', () => {
                const i = Number(b.getAttribute('data-i'));
                const d = b.getAttribute('data-m') === 'up' ? -1 : 1;
                if (i + d >= 0 && i + d < cur.length) {
                  [cur[i], cur[i + d]] = [cur[i + d], cur[i]];
                  sound.play('click');
                  paint();
                }
              })
            );
            document.getElementById('dr-check').addEventListener('click', () => {
              if (cur.every((v, i) => v === item.items[i])) {
                score += 35;
                sound.play('correct');
                idx += 1;
                startRound();
              } else {
                sound.play('wrong');
                mascot.say('Реттілікті тағы бір тексеріп көр!', 'encourage');
              }
            });
          }
          paint();
        }
        startRound();
      }

      // 11. Суреттен оқиғаны тап
      else if (gameId === 'suretten-oqiqa') {
        const list = shuffle(content.pictureStory);
        let idx = 0, score = 0;
        function draw() {
          if (idx >= list.length) return finishGame(score, 'Барлық сурет оқиғасы табылды!');
          const cur = list[idx];
          const opts = shuffle(cur.opts.map((o, i) => ({ o, ok: i === cur.a })));
          shell(`
            <div class="mb-3">${effects.getSceneSvg(cur.scene)}</div>
            <p class="text-sm font-bold text-slate-700 mb-3">${esc(cur.caption)}</p>
            <div class="grid grid-cols-1 gap-2.5">
              ${opts.map((m) => `<button data-ok="${m.ok}" class="so-btn text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-cyan-400 font-bold text-sm">${esc(m.o)}</button>`).join('')}
            </div>
          `, `Сурет ${idx + 1} / ${list.length} • Ұпай: ${score}`);
          document.querySelectorAll('.so-btn').forEach((b) =>
            b.addEventListener('click', () => {
              if (b.getAttribute('data-ok') === 'true') {
                score += 30;
                sound.play('correct');
              } else {
                sound.play('wrong');
              }
              idx += 1;
              draw();
            })
          );
        }
        draw();
      }

      // 12. Блиц-сұрақ (True/False 40s)
      else if (gameId === 'blitz-suraq') {
        const list = shuffle(content.blitzTF);
        let idx = 0, score = 0, time = 40;
        function draw() {
          if (idx >= list.length || time <= 0) return finishGame(score, 'Блиц-марафон аяқталды!');
          const cur = list[idx];
          shell(`
            <div class="flex justify-between mb-3 text-sm font-black">
              <span id="bl-t" class="px-3 py-1 rounded-xl bg-rose-100 text-rose-700">⏱️ ${time} сек</span>
              <span class="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800">⚡ ${score} ұпай</span>
            </div>
            <div class="p-5 rounded-2xl bg-sky-50 border-2 border-sky-200 font-extrabold text-lg text-slate-900 mb-4">${esc(cur.s)}</div>
            <div class="grid grid-cols-2 gap-3">
              <button data-v="true" class="bl-btn btn-quest btn-emerald py-4">✅ ШЫН</button>
              <button data-v="false" class="bl-btn btn-quest btn-coral py-4">❌ ЖАЛҒАН</button>
            </div>
          `, `Сұрақ ${idx + 1} / ${list.length}`);
          document.querySelectorAll('.bl-btn').forEach((b) =>
            b.addEventListener('click', () => {
              if ((b.getAttribute('data-v') === 'true') === cur.a) {
                score += 15;
                sound.play('correct');
              } else {
                sound.play('wrong');
              }
              idx += 1;
              draw();
            })
          );
        }
        activeTimer = setInterval(() => {
          time -= 1;
          const el = document.getElementById('bl-t');
          if (el) el.textContent = `⏱️ ${time} сек`;
          if (time <= 0) finishGame(score, '40 секунд зымырап өтті!');
        }, 1000);
        draw();
      }

      // 13. Әдеби викторина (With 50/50 & Mascot Hint lifelines!)
      else if (gameId === 'adebi-viktorina') {
        const list = shuffle(content.quickQuiz).slice(0, 6);
        let idx = 0, score = 0, used5050 = false, usedHint = false;
        function draw(hiddenIndices, hintMsg) {
          if (idx >= list.length) return finishGame(score, 'Үлкен әдеби викторинаны жеңіспен аяқтадың!');
          const q = list[idx];
          shell(`
            <div class="flex flex-wrap gap-2 mb-4">
              <button id="av-5050" class="btn-quest btn-yellow text-xs py-1.5 px-3 ${used5050 ? 'opacity-40 pointer-events-none' : ''}">🎯 50/50 көмек</button>
              <button id="av-hint" class="btn-quest btn-purple text-xs py-1.5 px-3 ${usedHint ? 'opacity-40 pointer-events-none' : ''}">🐢 Аралбай кеңесі</button>
            </div>
            ${hintMsg ? `<div class="p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-xs font-extrabold text-cyan-900 mb-3">${esc(hintMsg)}</div>` : ''}
            <h4 class="text-lg font-black text-slate-900 mb-4">${esc(q.q)}</h4>
            <div class="grid grid-cols-1 gap-2.5">
              ${q.opts
                .map((o, i) =>
                  (hiddenIndices || []).includes(i)
                    ? ''
                    : `<button data-i="${i}" class="av-opt text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-cyan-400 font-bold text-sm">${esc(o)}</button>`
                )
                .join('')}
            </div>
          `, `Раунд ${idx + 1} / ${list.length} • Ұпай: ${score}`);
          document.getElementById('av-5050').addEventListener('click', () => {
            used5050 = true;
            const wrong = [0, 1, 2, 3].filter((i) => i !== q.a).slice(0, 2);
            draw(wrong, hintMsg);
          });
          document.getElementById('av-hint').addEventListener('click', () => {
            usedHint = true;
            draw(hiddenIndices, `Аралбай сыбырлайды: Дұрыс жауап «${q.opts[q.a].slice(0, 4)}...» деп басталады!`);
          });
          document.querySelectorAll('.av-opt').forEach((b) =>
            b.addEventListener('click', () => {
              if (Number(b.getAttribute('data-i')) === q.a) {
                score += 25;
                sound.play('correct');
              } else {
                sound.play('wrong');
              }
              idx += 1;
              draw([], '');
            })
          );
        }
        draw([], '');
      }

      // 14. Сөздер шайқасы
      else if (gameId === 'sozder-shaiqasy') {
        const list = shuffle(content.wordBattle);
        let idx = 0, score = 0;
        function draw() {
          if (idx >= list.length) return finishGame(score, 'Сөздер шайқасында жеңіске жеттің!');
          const cur = list[idx];
          const opts = shuffle(cur.opts.map((o, i) => ({ o, ok: i === cur.a })));
          shell(`
            <div class="text-center p-5 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white mb-4">
              <div class="text-xs font-black uppercase text-cyan-100">Шайқас сөзі</div>
              <div class="text-3xl font-black mt-1">${esc(cur.word)}</div>
            </div>
            <div class="space-y-2.5">
              ${opts.map((m) => `<button data-ok="${m.ok}" class="sb-btn w-full text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-teal-400 font-bold text-sm">${esc(m.o)}</button>`).join('')}
            </div>
          `, `Раунд ${idx + 1} / ${list.length} • Ұпай: ${score}`);
          document.querySelectorAll('.sb-btn').forEach((b) =>
            b.addEventListener('click', () => {
              if (b.getAttribute('data-ok') === 'true') {
                score += 25;
                sound.play('correct');
              } else {
                sound.play('wrong');
              }
              idx += 1;
              draw();
            })
          );
        }
        draw();
      }

      // 15. Шығармашылық шақ (Creative Poetry & Story Studio)
      else if (gameId === 'shygarmashylyq-shaq') {
        const motifs = ['Арал айдыны', 'Ақ қанат аққу', 'Жібек самал', 'Жалғыз желкен', 'Туған дала', 'Өнерлі бала'];
        shell(`
          <p class="text-sm font-bold text-slate-600 mb-3">Төмендегі тірек сөздерді басып шабыт ал, содан кейін өзіңнің 2–4 жолды өлеңіңді немесе шағын әңгімеңді жаз!</p>
          <div class="flex flex-wrap gap-2 mb-3">
            ${motifs.map((m) => `<button data-m="${esc(m)}" class="sh-chip px-3 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black">+ ${esc(m)}</button>`).join('')}
          </div>
          <textarea id="sh-text" rows="5" placeholder="Мысалы: Жарқырайды Арал айдыны,\nСамал желі соққан сайын..." class="w-full p-4 rounded-2xl border-2 border-slate-200 focus:border-purple-500 focus:outline-none font-bold text-sm"></textarea>
          <div class="mt-4 flex flex-wrap justify-between gap-3">
            <button id="sh-listen" class="btn-quest btn-soft text-xs">🔊 Жазғанымды тыңдау</button>
            <button id="sh-save" class="btn-quest btn-emerald text-sm">Туындыны аяқтау ✓</button>
          </div>
        `, 'Шығармашылық шеберхана');
        const ta = document.getElementById('sh-text');
        document.querySelectorAll('.sh-chip').forEach((c) =>
          c.addEventListener('click', () => {
            sound.play('click');
            ta.value += (ta.value ? ' ' : '') + c.getAttribute('data-m');
            ta.focus();
          })
        );
        document.getElementById('sh-listen').addEventListener('click', () => sound.speakText(ta.value));
        document.getElementById('sh-save').addEventListener('click', () => {
          if (ta.value.trim().length < 15) {
            mascot.say('Кемінде 2 сөйлем немесе 2 өлең жолын жаз!', 'encourage');
            return;
          }
          finishGame(100, 'Өз авторлық шығармаң сәтті жазылды!');
        });
      }
    }

    container.querySelectorAll('.g-play-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        launchGame(btn.getAttribute('data-game'));
      });
    });

    effects.staggerCards('.game-card', container);
  }

  window.SoloQuest.pages.games = { render };
})();
