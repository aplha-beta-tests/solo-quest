window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.components = window.SoloQuest.components || {};

(function () {
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function openQuestModal(quest, onCompleteCallback) {
    const modal = document.getElementById('task-modal');
    const body = document.getElementById('task-modal-body');
    if (!modal || !body) return;

    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const speechSvc = window.SoloQuest.services.speech;
    const effects = window.SoloQuest.components.effects;
    const mascot = window.SoloQuest.components.mascot;

    let currentIdx = 0;
    let correctCount = 0;
    let answeredCurrent = false;
    let timerInterval = null;
    let timeLeft = quest.timeLimit || 0;
    let activeSpeechSession = null;

    function cleanup() {
      if (timerInterval) clearInterval(timerInterval);
      if (activeSpeechSession && activeSpeechSession.isActive && activeSpeechSession.isActive()) {
        activeSpeechSession.stop();
      }
      sound.stopSpeaking();
    }

    function closeModal() {
      cleanup();
      modal.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
    }

    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');

    if (quest.type === 'timed' && quest.timeLimit) {
      timeLeft = quest.timeLimit;
      timerInterval = setInterval(() => {
        timeLeft -= 1;
        const timerEl = document.getElementById('te-timer-badge');
        const timerBar = document.getElementById('te-timer-bar');
        if (timerEl) timerEl.textContent = `⏱️ ${Math.max(0, timeLeft)} сек`;
        if (timerBar) timerBar.style.width = `${Math.max(0, (timeLeft / quest.timeLimit) * 100)}%`;
        if (timeLeft <= 0) {
          clearInterval(timerInterval);
          showSummary(true);
        }
      }, 1000);
    }

    function renderStep() {
      answeredCurrent = false;
      const items = quest.items || [];
      if (currentIdx >= items.length) {
        showSummary(false);
        return;
      }

      const item = items[currentIdx];
      const progressPct = Math.round((currentIdx / items.length) * 100);

      body.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-cyan-100">
          <div>
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span class="px-3 py-1 rounded-full text-xs font-extrabold bg-cyan-100 text-cyan-800">${quest.grade}-сынып • ${escapeHtml(quest.difficulty)}</span>
              <span class="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">${escapeHtml(quest.category)}</span>
              <span class="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">+${quest.xpReward} XP</span>
            </div>
            <h3 class="text-xl md:text-2xl font-black text-slate-900">${escapeHtml(quest.title)}</h3>
          </div>
          <div class="flex items-center gap-2">
            ${quest.type === 'timed' ? `<span id="te-timer-badge" class="px-3.5 py-1.5 rounded-xl bg-rose-100 text-rose-700 font-black text-sm">⏱️ ${timeLeft} сек</span>` : ''}
            <button id="te-tts-btn" class="btn-quest btn-soft py-2 px-3 text-sm" title="Нұсқаулықты дауыстап тыңдау">🔊 Тыңдау</button>
            <button id="te-close-btn" class="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-100 hover:text-rose-600 font-black text-lg transition">✕</button>
          </div>
        </div>

        ${quest.type === 'timed' ? `
          <div class="w-full h-2.5 bg-rose-100 rounded-full overflow-hidden mt-3">
            <div id="te-timer-bar" class="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-1000" style="width:${Math.max(0, (timeLeft / quest.timeLimit) * 100)}%"></div>
          </div>` : ''}

        <div class="mt-4 flex items-center gap-3">
          <div class="xp-bar-track flex-1">
            <div class="xp-bar-fill" style="width:${progressPct}%"></div>
          </div>
          <span class="text-xs font-extrabold text-slate-600">${currentIdx + 1} / ${items.length}</span>
        </div>

        <p class="mt-3 text-sm font-semibold text-slate-600 bg-sky-50/80 px-4 py-2.5 rounded-2xl border border-sky-100">
          💡 ${escapeHtml(quest.instructions)}
        </p>

        <div id="te-stage" class="mt-5"></div>
        <div id="te-feedback" class="mt-4 hidden"></div>
      `;

      document.getElementById('te-close-btn').addEventListener('click', closeModal);
      document.getElementById('te-tts-btn').addEventListener('click', () => {
        sound.speakText(`${quest.title}. ${quest.instructions}. ${item.question || item.statement || item.prompt || ''}`);
      });

      const stage = document.getElementById('te-stage');
      effects.animateSection(stage);

      if (quest.type === 'mcq' || quest.type === 'timed') {
        renderMcq(stage, item);
      } else if (quest.type === 'truefalse') {
        renderTrueFalse(stage, item);
      } else if (quest.type === 'fillblank') {
        renderFillBlank(stage, item);
      } else if (quest.type === 'matching') {
        renderMatching(stage, item);
      } else if (quest.type === 'ordering') {
        renderOrdering(stage, item);
      } else if (quest.type === 'dragdrop') {
        renderDragDrop(stage, item);
      } else if (quest.type === 'openended') {
        renderOpenEnded(stage, item);
      } else if (quest.type === 'speaking') {
        renderSpeaking(stage, item);
      }
    }

    function showFeedback(isCorrect, explanationText, allowRetry) {
      const fb = document.getElementById('te-feedback');
      if (!fb) return;

      storage.recordAnswer(isCorrect);

      if (isCorrect) {
        sound.play('correct');
        mascot.say('Керемет! Сен тапсырманы дұрыс орындадың!', 'celebrate');
        fb.className = 'mt-5 p-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-900';
        fb.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p class="font-black text-base flex items-center gap-2">🎉 Тамаша! Дұрыс жауап!</p>
              <p class="text-sm font-semibold mt-1 text-emerald-800">${escapeHtml(explanationText || '')}</p>
            </div>
            <button id="te-next-btn" class="btn-quest btn-emerald shrink-0">Келесі ➜</button>
          </div>
        `;
        effects.popElement(fb);
      } else {
        sound.play('wrong');
        mascot.say('Тағы бір рет байқап көр! Сенің қолыңнан келеді!', 'encourage');
        effects.shakeElement(document.getElementById('te-stage'));
        fb.className = 'mt-5 p-4 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-900';
        fb.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p class="font-black text-base flex items-center gap-2">💪 Әлі де ойланып көр!</p>
              <p class="text-sm font-semibold mt-1 text-amber-800">${allowRetry ? 'Басқа нұсқаны таңдап көр немесе келесі сұраққа өт.' : escapeHtml(explanationText || 'Түсіндірмені оқып, алға жылжы!')}</p>
            </div>
            <div class="flex gap-2 shrink-0">
              ${allowRetry ? '<button id="te-retry-btn" class="btn-quest btn-yellow text-sm">Қайта көру</button>' : ''}
              <button id="te-next-btn" class="btn-quest btn-soft text-sm">Жалғастыру ➜</button>
            </div>
          </div>
        `;
      }

      fb.classList.remove('hidden');

      const nextBtn = document.getElementById('te-next-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          sound.play('click');
          currentIdx += 1;
          renderStep();
        });
      }
      const retryBtn = document.getElementById('te-retry-btn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          sound.play('click');
          answeredCurrent = false;
          fb.classList.add('hidden');
        });
      }
    }

    function renderMcq(stage, item) {
      const indexedOptions = item.options.map((opt, idx) => ({ opt, isCorrect: idx === item.correctIndex }));
      const shuffled = shuffleArray(indexedOptions);

      stage.innerHTML = `
        <h4 class="text-lg md:text-xl font-extrabold text-slate-900 mb-4 whitespace-pre-line">${escapeHtml(item.question)}</h4>
        <div class="grid grid-cols-1 gap-3">
          ${shuffled
            .map(
              (o, i) => `
            <button data-correct="${o.isCorrect}" class="te-mcq-opt text-left p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-cyan-400 hover:bg-cyan-50/70 font-bold text-slate-800 transition-all flex items-center gap-3 shadow-sm">
              <span class="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 font-black flex items-center justify-center shrink-0">${['A', 'B', 'C', 'D'][i] || i + 1}</span>
              <span>${escapeHtml(o.opt)}</span>
            </button>`
            )
            .join('')}
        </div>
      `;

      stage.querySelectorAll('.te-mcq-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answeredCurrent) return;
          answeredCurrent = true;
          const ok = btn.getAttribute('data-correct') === 'true';
          if (ok) {
            correctCount += 1;
            btn.classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-900');
          } else {
            btn.classList.add('border-rose-400', 'bg-rose-50', 'text-rose-900');
            stage.querySelectorAll('.te-mcq-opt').forEach((other) => {
              if (other.getAttribute('data-correct') === 'true') {
                other.classList.add('border-emerald-500', 'bg-emerald-50');
              }
            });
          }
          showFeedback(ok, item.explanation, false);
        });
      });
    }

    function renderTrueFalse(stage, item) {
      stage.innerHTML = `
        <div class="p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-purple-50 border-2 border-sky-200 mb-5">
          <p class="text-lg md:text-xl font-extrabold text-slate-900">${escapeHtml(item.statement)}</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button data-val="true" class="te-tf-btn btn-quest btn-emerald py-5 text-lg">✅ ШЫН (Дұрыс)</button>
          <button data-val="false" class="te-tf-btn btn-quest btn-coral py-5 text-lg">❌ ЖАЛҒАН (Бұрыс)</button>
        </div>
      `;

      stage.querySelectorAll('.te-tf-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answeredCurrent) return;
          answeredCurrent = true;
          const val = btn.getAttribute('data-val') === 'true';
          const ok = val === item.answer;
          if (ok) correctCount += 1;
          showFeedback(ok, item.explanation, false);
        });
      });
    }

    function renderFillBlank(stage, item) {
      let selected = '';
      const choices = shuffleArray(item.choices || []);
      const promptHtml = escapeHtml(item.prompt).replace('____', '<span id="te-blank-slot" class="inline-block min-w-[110px] px-3 py-0.5 mx-1 rounded-xl border-2 border-dashed border-cyan-500 bg-cyan-50 text-cyan-800 font-black text-center">____</span>');

      stage.innerHTML = `
        <div class="p-5 rounded-2xl bg-amber-50/70 border-2 border-amber-200 text-lg font-bold text-slate-900 whitespace-pre-line leading-relaxed">${promptHtml}</div>
        <p class="mt-4 text-sm font-extrabold text-slate-600">Төмендегі сөздердің бірін таңда:</p>
        <div class="flex flex-wrap gap-3 mt-3">
          ${choices.map((c) => `<button class="te-choice-chip btn-quest btn-soft text-base" data-val="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
        </div>
        <div class="mt-5">
          <button id="te-check-blank" class="btn-quest btn-primary">Тексеру ✓</button>
        </div>
      `;

      const slot = document.getElementById('te-blank-slot');
      stage.querySelectorAll('.te-choice-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          if (answeredCurrent) return;
          sound.play('click');
          selected = chip.getAttribute('data-val');
          slot.textContent = selected;
          slot.classList.remove('border-dashed');
          slot.classList.add('bg-amber-200', 'border-amber-500');
          stage.querySelectorAll('.te-choice-chip').forEach((c) => c.classList.remove('ring-4', 'ring-cyan-400'));
          chip.classList.add('ring-4', 'ring-cyan-400');
        });
      });

      document.getElementById('te-check-blank').addEventListener('click', () => {
        if (!selected) {
          mascot.say('Алдымен бос орынға сөз таңда!', 'encourage');
          return;
        }
        if (answeredCurrent) return;
        answeredCurrent = true;
        const ok = selected.trim().toLowerCase() === item.answer.trim().toLowerCase();
        if (ok) correctCount += 1;
        showFeedback(ok, item.explanation + ` (Дұрыс сөз: ${item.answer})`, !ok);
      });
    }

    function renderMatching(stage, item) {
      const pairs = item.pairs || [];
      const rightShuffled = shuffleArray(pairs.map((p, idx) => ({ text: p.right, origIdx: idx })));
      let activeLeft = null;
      const assignments = {}; // leftIdx -> origRightIdx
      const badgeColors = ['bg-sky-500', 'bg-purple-500', 'bg-orange-500', 'bg-emerald-500', 'bg-pink-500'];

      function paint() {
        stage.innerHTML = `
          <p class="font-extrabold text-slate-800 mb-3">${escapeHtml(item.prompt)}</p>
          <p class="text-xs font-bold text-cyan-700 mb-3">1) Сол жақтан сөзді бас → 2) Оң жақтан сәйкес сипаттаманы бас!</p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2.5">
              ${pairs
                .map((p, idx) => {
                  const linked = assignments[idx] !== undefined;
                  const isSel = activeLeft === idx;
                  return `<button data-left="${idx}" class="te-m-left w-full text-left p-3.5 rounded-2xl border-2 font-bold text-sm transition flex items-center justify-between gap-2 ${
                    isSel ? 'border-amber-400 bg-amber-50 ring-4 ring-amber-200' : linked ? 'border-cyan-400 bg-cyan-50' : 'border-slate-200 bg-white hover:border-cyan-300'
                  }">
                    <span>${escapeHtml(p.left)}</span>
                    ${linked ? `<span class="w-6 h-6 rounded-full text-white text-xs font-black flex items-center justify-center shrink-0 ${badgeColors[idx % badgeColors.length]}">${idx + 1}</span>` : ''}
                  </button>`;
                })
                .join('')}
            </div>
            <div class="space-y-2.5">
              ${rightShuffled
                .map((r) => {
                  const linkedLeftIdx = Object.keys(assignments).find((k) => assignments[k] === r.origIdx);
                  return `<button data-right="${r.origIdx}" class="te-m-right w-full text-left p-3.5 rounded-2xl border-2 font-semibold text-sm transition flex items-center justify-between gap-2 ${
                    linkedLeftIdx !== undefined ? 'border-cyan-400 bg-cyan-50' : 'border-slate-200 bg-white hover:border-purple-300'
                  }">
                    <span>${escapeHtml(r.text)}</span>
                    ${
                      linkedLeftIdx !== undefined
                        ? `<span class="w-6 h-6 rounded-full text-white text-xs font-black flex items-center justify-center shrink-0 ${badgeColors[Number(linkedLeftIdx) % badgeColors.length]}">${Number(linkedLeftIdx) + 1}</span>`
                        : ''
                    }
                  </button>`;
                })
                .join('')}
            </div>
          </div>
          <div class="mt-5 flex flex-wrap gap-3">
            <button id="te-m-check" class="btn-quest btn-primary">Сәйкестікті тексеру ✓</button>
            <button id="te-m-clear" class="btn-quest btn-soft text-sm">Тазалау ↺</button>
          </div>
        `;

        stage.querySelectorAll('.te-m-left').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answeredCurrent) return;
            sound.play('click');
            activeLeft = Number(btn.getAttribute('data-left'));
            paint();
          });
        });

        stage.querySelectorAll('.te-m-right').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answeredCurrent) return;
            if (activeLeft === null) {
              mascot.say('Алдымен сол жақтан бір ұғымды таңда!', 'encourage');
              return;
            }
            sound.play('click');
            const rIdx = Number(btn.getAttribute('data-right'));
            // Remove previous link to this right item if any
            Object.keys(assignments).forEach((k) => {
              if (assignments[k] === rIdx) delete assignments[k];
            });
            assignments[activeLeft] = rIdx;
            activeLeft = null;
            paint();
          });
        });

        document.getElementById('te-m-clear').addEventListener('click', () => {
          if (answeredCurrent) return;
          Object.keys(assignments).forEach((k) => delete assignments[k]);
          activeLeft = null;
          paint();
        });

        document.getElementById('te-m-check').addEventListener('click', () => {
          if (Object.keys(assignments).length < pairs.length) {
            mascot.say('Барлық жұптарды толық байланыстыр!', 'encourage');
            return;
          }
          if (answeredCurrent) return;
          const allOk = pairs.every((_, idx) => assignments[idx] === idx);
          if (allOk) {
            answeredCurrent = true;
            correctCount += 1;
            showFeedback(true, item.explanation, false);
          } else {
            showFeedback(false, item.explanation, true);
          }
        });
      }

      paint();
    }

    function renderOrdering(stage, item) {
      const correctOrder = item.items || [];
      let current = shuffleArray(correctOrder);
      if (current.every((v, i) => v === correctOrder[i]) && current.length > 1) {
        [current[0], current[1]] = [current[1], current[0]];
      }
      let dragIdx = null;

      function paint() {
        stage.innerHTML = `
          <p class="font-extrabold text-slate-800 mb-3">${escapeHtml(item.prompt)}</p>
          <p class="text-xs font-bold text-cyan-700 mb-3">Карточкаларды сүйреп орнын ауыстыр немесе ⬆️ ⬇️ батырмаларын бас!</p>
          <div class="space-y-2.5">
            ${current
              .map(
                (text, idx) => `
              <div draggable="true" data-idx="${idx}" class="te-ord-row draggable-chip flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border-2 border-slate-200 hover:border-cyan-400 shadow-sm">
                <div class="flex items-center gap-3">
                  <span class="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 font-black flex items-center justify-center shrink-0">${idx + 1}</span>
                  <span class="font-bold text-slate-800 text-sm md:text-base">${escapeHtml(text)}</span>
                </div>
                <div class="flex gap-1.5 shrink-0">
                  <button data-move="up" data-idx="${idx}" class="w-8 h-8 rounded-lg bg-sky-100 hover:bg-sky-200 font-black text-sky-800 ${idx === 0 ? 'opacity-30 pointer-events-none' : ''}">▲</button>
                  <button data-move="down" data-idx="${idx}" class="w-8 h-8 rounded-lg bg-sky-100 hover:bg-sky-200 font-black text-sky-800 ${idx === current.length - 1 ? 'opacity-30 pointer-events-none' : ''}">▼</button>
                </div>
              </div>`
              )
              .join('')}
          </div>
          <div class="mt-5">
            <button id="te-ord-check" class="btn-quest btn-primary">Ретін тексеру ✓</button>
          </div>
        `;

        stage.querySelectorAll('.te-ord-row').forEach((row) => {
          row.addEventListener('dragstart', () => {
            dragIdx = Number(row.getAttribute('data-idx'));
          });
          row.addEventListener('dragover', (e) => e.preventDefault());
          row.addEventListener('drop', (e) => {
            e.preventDefault();
            const dropIdx = Number(row.getAttribute('data-idx'));
            if (dragIdx !== null && dragIdx !== dropIdx && !answeredCurrent) {
              const moved = current.splice(dragIdx, 1)[0];
              current.splice(dropIdx, 0, moved);
              dragIdx = null;
              sound.play('click');
              paint();
            }
          });
        });

        stage.querySelectorAll('button[data-move]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answeredCurrent) return;
            const i = Number(btn.getAttribute('data-idx'));
            const dir = btn.getAttribute('data-move');
            const target = dir === 'up' ? i - 1 : i + 1;
            if (target >= 0 && target < current.length) {
              [current[i], current[target]] = [current[target], current[i]];
              sound.play('click');
              paint();
            }
          });
        });

        document.getElementById('te-ord-check').addEventListener('click', () => {
          if (answeredCurrent) return;
          const ok = current.every((v, idx) => v === correctOrder[idx]);
          if (ok) {
            answeredCurrent = true;
            correctCount += 1;
            showFeedback(true, item.explanation, false);
          } else {
            showFeedback(false, item.explanation, true);
          }
        });
      }

      paint();
    }

    function renderDragDrop(stage, item) {
      const zones = item.zones || [];
      const cards = shuffleArray(item.cards || []);
      const placed = {}; // cardId -> zoneId
      let selectedCardId = null;
      let draggedCardId = null;

      function paint() {
        const unplaced = cards.filter((c) => !placed[c.id]);

        stage.innerHTML = `
          <p class="font-extrabold text-slate-800 mb-2">${escapeHtml(item.prompt)}</p>
          <p class="text-xs font-bold text-cyan-700 mb-4">Карточканы себетке сүйреп сал немесе карточканы басып, тиісті себетті таңда!</p>

          <div class="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 mb-4">
            <p class="text-xs font-extrabold text-slate-500 uppercase mb-2">Сұрыпталатын карточкалар (${unplaced.length})</p>
            <div class="flex flex-wrap gap-2.5">
              ${
                unplaced.length
                  ? unplaced
                      .map(
                        (c) => `
                  <button draggable="true" data-card="${c.id}" class="te-dd-card draggable-chip px-3.5 py-2 rounded-xl border-2 font-bold text-sm transition ${
                    selectedCardId === c.id ? 'border-amber-500 bg-amber-100 ring-4 ring-amber-200' : 'border-cyan-300 bg-white hover:bg-cyan-50'
                  }">${escapeHtml(c.text)}</button>`
                      )
                      .join('')
                  : '<span class="text-sm font-bold text-emerald-700">✅ Барлық карточкалар орналастырылды! Тексеруді бас.</span>'
              }
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-${zones.length} gap-3">
            ${zones
              .map((z) => {
                const zoneCards = cards.filter((c) => placed[c.id] === z.id);
                return `
                <div data-zone="${z.id}" class="te-dd-zone drop-zone p-3.5 flex flex-col gap-2">
                  <div class="font-black text-slate-800 text-sm pb-1 border-b border-cyan-200">${escapeHtml(z.label)}</div>
                  <div class="flex flex-wrap gap-2">
                    ${zoneCards
                      .map(
                        (zc) => `<button data-remove="${zc.id}" class="px-3 py-1.5 rounded-xl bg-white border-2 border-cyan-400 text-xs font-extrabold text-slate-800 hover:bg-rose-50" title="Алып тастау">${escapeHtml(zc.text)} ✕</button>`
                      )
                      .join('')}
                  </div>
                </div>`;
              })
              .join('')}
          </div>

          <div class="mt-5 flex flex-wrap gap-3">
            <button id="te-dd-check" class="btn-quest btn-primary">Сұрыптауды тексеру ✓</button>
            <button id="te-dd-reset" class="btn-quest btn-soft text-sm">Қайта бастау ↺</button>
          </div>
        `;

        stage.querySelectorAll('.te-dd-card').forEach((cardEl) => {
          const id = cardEl.getAttribute('data-card');
          cardEl.addEventListener('click', () => {
            if (answeredCurrent) return;
            sound.play('click');
            selectedCardId = selectedCardId === id ? null : id;
            paint();
          });
          cardEl.addEventListener('dragstart', () => {
            draggedCardId = id;
          });
        });

        stage.querySelectorAll('.te-dd-zone').forEach((zoneEl) => {
          const zId = zoneEl.getAttribute('data-zone');
          zoneEl.addEventListener('click', (e) => {
            if (e.target.hasAttribute('data-remove') || answeredCurrent) return;
            if (selectedCardId) {
              sound.play('click');
              placed[selectedCardId] = zId;
              selectedCardId = null;
              paint();
            }
          });
          zoneEl.addEventListener('dragover', (e) => {
            e.preventDefault();
            zoneEl.classList.add('drag-over');
          });
          zoneEl.addEventListener('dragleave', () => zoneEl.classList.remove('drag-over'));
          zoneEl.addEventListener('drop', (e) => {
            e.preventDefault();
            zoneEl.classList.remove('drag-over');
            if (draggedCardId && !answeredCurrent) {
              sound.play('click');
              placed[draggedCardId] = zId;
              draggedCardId = null;
              paint();
            }
          });
        });

        stage.querySelectorAll('button[data-remove]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (answeredCurrent) return;
            delete placed[btn.getAttribute('data-remove')];
            paint();
          });
        });

        document.getElementById('te-dd-reset').addEventListener('click', () => {
          if (answeredCurrent) return;
          Object.keys(placed).forEach((k) => delete placed[k]);
          selectedCardId = null;
          paint();
        });

        document.getElementById('te-dd-check').addEventListener('click', () => {
          if (Object.keys(placed).length < cards.length) {
            mascot.say('Барлық карточкаларды себеттерге салып бол соң тексер!', 'encourage');
            return;
          }
          if (answeredCurrent) return;
          const allCorrect = cards.every((c) => placed[c.id] === c.zone);
          if (allCorrect) {
            answeredCurrent = true;
            correctCount += 1;
            showFeedback(true, item.explanation, false);
          } else {
            // Keep wrong cards highlighted by removing wrong ones so child can fix them
            cards.forEach((c) => {
              if (placed[c.id] !== c.zone) delete placed[c.id];
            });
            paint();
            showFeedback(false, 'Қате орналасқан карточкалар жоғары қайтарылды — қайта тексеріп көр!', true);
          }
        });
      }

      paint();
    }

    function renderOpenEnded(stage, item) {
      const checklist = item.checklist || [];
      stage.innerHTML = `
        <div class="p-4 rounded-2xl bg-purple-50/70 border-2 border-purple-200 mb-4">
          <p class="font-extrabold text-slate-900 whitespace-pre-line">${escapeHtml(item.prompt)}</p>
        </div>

        ${checklist.length ? `
          <div class="mb-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
            <p class="text-xs font-black text-amber-900 uppercase mb-2">Жазу кезінде ескер (өзін-өзі тексеру):</p>
            <div class="space-y-1.5">
              ${checklist.map((c, idx) => `
                <label class="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" class="te-oe-check w-4 h-4 accent-emerald-500" data-idx="${idx}" />
                  <span>${escapeHtml(c)}</span>
                </label>`).join('')}
            </div>
          </div>` : ''}

        <textarea id="te-oe-input" rows="5" placeholder="Өз жауабыңды осында жаз..." class="w-full p-4 rounded-2xl border-2 border-slate-200 focus:border-cyan-500 focus:outline-none font-semibold text-slate-800 bg-white"></textarea>

        <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button id="te-oe-sample-btn" class="btn-quest btn-soft text-sm">💡 Үлгі жауапты көру</button>
          <button id="te-oe-submit" class="btn-quest btn-emerald">Жауапты сақтау және тапсыру ✓</button>
        </div>

        <div id="te-oe-sample" class="hidden mt-4 p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 text-sm font-semibold text-slate-800 whitespace-pre-line"></div>
      `;

      document.getElementById('te-oe-sample-btn').addEventListener('click', () => {
        sound.play('click');
        const box = document.getElementById('te-oe-sample');
        box.textContent = '📌 Үлгі жауап:\n' + (item.sampleAnswer || '');
        box.classList.toggle('hidden');
      });

      document.getElementById('te-oe-submit').addEventListener('click', () => {
        if (answeredCurrent) return;
        const val = document.getElementById('te-oe-input').value.trim();
        if (val.length < 15) {
          mascot.say('Кемінде 2–3 толық сөйлем жазып көрші!', 'encourage');
          return;
        }
        answeredCurrent = true;
        correctCount += 1;
        showFeedback(true, 'Шығармашылық жауабың қабылданды! Жарайсың!', false);
      });
    }

    function renderSpeaking(stage, item) {
      const supported = speechSvc.isSupported();
      const hints = item.hints || [];
      let recordedText = '';
      let isRecording = false;

      stage.innerHTML = `
        ${item.sceneSvg ? `<div class="mb-4">${effects.getSceneSvg(item.sceneSvg)}</div>` : ''}
        <div class="p-4 rounded-2xl bg-gradient-to-br from-cyan-50 to-sky-50 border-2 border-cyan-200 mb-4">
          <p class="text-xs font-black text-cyan-700 uppercase mb-1">🎙️ Сөйлеу тақырыбы: ${escapeHtml(item.topic || '')}</p>
          <p class="font-extrabold text-slate-900 whitespace-pre-line">${escapeHtml(item.prompt)}</p>
        </div>

        ${hints.length ? `
          <div class="flex flex-wrap gap-2 mb-4">
            ${hints.map((h) => `<span class="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">💡 ${escapeHtml(h)}</span>`).join('')}
          </div>` : ''}

        <div class="p-4 rounded-2xl bg-white border-2 border-slate-200 space-y-3">
          <div class="flex flex-wrap items-center gap-3">
            <button id="te-sp-mic" class="btn-quest ${supported ? 'btn-coral' : 'btn-soft'}">
              <span id="te-sp-mic-icon">🎙️</span>
              <span id="te-sp-mic-label">${supported ? 'Дауысты жазуды бастау' : 'Браузерде дауыс тану жоқ (жазбаша)'}</span>
            </button>
            <button id="te-sp-sample-btn" class="btn-quest btn-soft text-sm">📌 Үлгі жауап</button>
          </div>
          <p id="te-sp-status" class="text-xs font-bold text-slate-500">
            ${supported ? 'Қолдау бар: «Дауысты жазуды бастау» түймесін басып, қазақша сөйле. Жауабыңды өзің де тексеріп түзете аласың.' : 'Ескерту: Бұл браузерде Web Speech API сөйлеу тануы жоқ. Сөзіңді дауыстап айтып жаттық, содан соң төменге түйіндемесін жаз!'}
          </p>
          <textarea id="te-sp-transcript" rows="4" placeholder="Сөйлеу нәтижесі осында шығады немесе өз сөзіңді қолмен жаз..." class="w-full p-3.5 rounded-xl border-2 border-slate-200 focus:border-cyan-500 focus:outline-none text-sm font-semibold text-slate-800"></textarea>

          <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <p class="text-xs font-black text-emerald-900 mb-1.5">Өзін-өзі бағалау (автоматты бағалау орнына):</p>
            <div class="flex flex-wrap gap-3 text-xs font-bold text-emerald-900">
              <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="te-sp-rubric accent-emerald-600" checked> Тақырып бойынша сөйледім</label>
              <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="te-sp-rubric accent-emerald-600"> Кемінде 3–5 сөйлем айттым</label>
              <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="te-sp-rubric accent-emerald-600"> Анық және мәнерлі сөйледім</label>
            </div>
          </div>

          <button id="te-sp-done" class="btn-quest btn-emerald w-full sm:w-auto">Жаттығуды аяқтау және сақтау ✓</button>
        </div>

        <div id="te-sp-sample-box" class="hidden mt-3 p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 text-sm font-semibold text-slate-800 whitespace-pre-line"></div>
      `;

      const micBtn = document.getElementById('te-sp-mic');
      const micLabel = document.getElementById('te-sp-mic-label');
      const statusEl = document.getElementById('te-sp-status');
      const transcriptEl = document.getElementById('te-sp-transcript');

      activeSpeechSession = speechSvc.createSession({
        onStart: () => {
          isRecording = true;
          micBtn.classList.add('mic-recording');
          micLabel.textContent = 'Тоқтату ⏹️';
          statusEl.textContent = '🔴 Тыңдап тұрмын... Анық сөйле!';
        },
        onTranscript: (liveText) => {
          recordedText = liveText;
          transcriptEl.value = liveText;
        },
        onError: (msg) => {
          isRecording = false;
          micBtn.classList.remove('mic-recording');
          micLabel.textContent = supported ? 'Қайта жазу 🎙️' : 'Жазбаша жаттығу';
          statusEl.textContent = msg;
        },
        onEnd: (finalText) => {
          isRecording = false;
          micBtn.classList.remove('mic-recording');
          micLabel.textContent = 'Қайта жазу 🎙️';
          if (finalText) {
            recordedText = finalText;
            transcriptEl.value = finalText;
            statusEl.textContent = '✅ Жазылды! Мәтінді тексеріп, өзін-өзі бағалау арқылы сақта.';
          }
        }
      });

      micBtn.addEventListener('click', () => {
        sound.play('click');
        if (!supported) {
          activeSpeechSession.start();
          return;
        }
        if (isRecording) activeSpeechSession.stop();
        else activeSpeechSession.start();
      });

      document.getElementById('te-sp-sample-btn').addEventListener('click', () => {
        sound.play('click');
        const box = document.getElementById('te-sp-sample-box');
        box.textContent = '🌟 Үлгі сөйлеу жауабы:\n' + (item.sampleAnswer || '');
        box.classList.toggle('hidden');
      });

      document.getElementById('te-sp-done').addEventListener('click', () => {
        if (answeredCurrent) return;
        const checked = stage.querySelectorAll('.te-sp-rubric:checked').length;
        const textVal = transcriptEl.value.trim();
        if (!textVal && checked < 2) {
          mascot.say('Сөйлеп жаттығу жасап, өзін-өзі бағалау белгілерін қойып шық!', 'encourage');
          return;
        }
        if (isRecording) activeSpeechSession.stop();
        storage.addSpeakingEntry({
          topicTitle: item.topic || quest.title,
          categoryTitle: quest.category,
          text: textVal || '(Ауызша жаттығу орындалды)',
          selfScore: Math.max(3, checked + 2)
        });
        answeredCurrent = true;
        correctCount += 1;
        showFeedback(true, 'Сөйлеу жаттығуы тарихыңа сақталды!', false);
      });
    }

    function showSummary(timedOut) {
      cleanup();
      const total = Math.max(1, (quest.items || []).length);
      const ratio = correctCount / total;
      const stars = ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
      const result = storage.completeQuest(quest.id, quest.xpReward, stars);

      sound.play('complete');
      effects.launchConfetti();
      mascot.say('Керемет! Сен миссияны аяқтадың! Нағыз әдебиет зерттеушісісің!', 'celebrate');

      body.innerHTML = `
        <div class="text-center py-6 px-3">
          <div class="text-6xl mb-3 floating-slow">${timedOut ? '⏱️' : '🏆'}</div>
          <h3 class="text-2xl md:text-3xl font-black text-slate-900 mb-2">
            ${timedOut ? 'Уақыт аяқталды!' : 'Миссия сәтті орындалды!'}
          </h3>
          <p class="text-slate-600 font-bold mb-5">${escapeHtml(quest.title)}</p>

          <div class="flex justify-center gap-2 text-4xl mb-5">
            ${[1, 2, 3].map((n) => `<span class="${n <= stars ? 'text-yellow-400 drop-shadow' : 'text-slate-200'}">★</span>`).join('')}
          </div>

          <div class="grid grid-cols-2 gap-4 max-w-md mx-auto mb-6">
            <div class="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200">
              <div class="text-xs font-extrabold text-sky-700 uppercase">Нәтиже</div>
              <div class="text-2xl font-black text-sky-900">${correctCount} / ${total}</div>
            </div>
            <div class="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200">
              <div class="text-xs font-extrabold text-amber-700 uppercase">Алынған XP</div>
              <div class="text-2xl font-black text-amber-700">+${result.xpGain} XP</div>
            </div>
          </div>

          <div class="flex flex-wrap justify-center gap-3">
            <button id="te-finish-btn" class="btn-quest btn-primary px-8">Тамаша! Жабу</button>
          </div>
        </div>
      `;

      document.getElementById('te-finish-btn').addEventListener('click', () => {
        sound.play('click');
        closeModal();
        if (onCompleteCallback) onCompleteCallback();
      });
    }

    renderStep();
  }

  window.SoloQuest.components.taskEngine = {
    openQuestModal,
    shuffleArray,
    escapeHtml
  };
})();
