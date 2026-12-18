window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.pages = window.SoloQuest.pages || {};

(function () {
  let activeTab = 'overview';

  function render(container, params) {
    const storage = window.SoloQuest.services.storage;
    const sound = window.SoloQuest.services.sound;
    const esc = window.SoloQuest.components.taskEngine.escapeHtml;

    const state = storage.getState();
    const authors = storage.getMergedAuthors();
    const allQuests = storage.getAllQuests();
    const customQuestions = state.teacherData.customQuestions || [];
    const customTopics = state.teacherData.customSpeakingTopics || [];
    const speakingCats = storage.getSpeakingCategories();

    if (params && params.editAuthorId) {
      activeTab = 'authors';
    }

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span class="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-black uppercase">👩‍🏫 Педагог басқару панелі</span>
          <h2 class="text-3xl font-black text-slate-900 mt-1">Мұғалім бөлмесі</h2>
          <p class="text-sm font-semibold text-slate-600 mt-1">Оқушылар белсенділігін бақылап, тексерілген авторлық үзінділерді, жаңа сұрақтар мен сөйлеу тақырыптарын қосыңыз.</p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex flex-wrap gap-2.5 mb-6">
        <button data-tab="overview" class="tc-tab btn-quest text-xs sm:text-sm ${activeTab === 'overview' ? 'btn-primary' : 'btn-soft'}">📊 Шолу және оқушылар</button>
        <button data-tab="authors" class="tc-tab btn-quest text-xs sm:text-sm ${activeTab === 'authors' ? 'btn-primary' : 'btn-soft'}">✍️ Авторлар мен мәтіндер</button>
        <button data-tab="questions" class="tc-tab btn-quest text-xs sm:text-sm ${activeTab === 'questions' ? 'btn-primary' : 'btn-soft'}">❓ Сұрақ қосу / өңдеу (${customQuestions.length})</button>
        <button data-tab="speaking" class="tc-tab btn-quest text-xs sm:text-sm ${activeTab === 'speaking' ? 'btn-primary' : 'btn-soft'}">🎙️ Сөйлеу тақырыптары (${customTopics.length})</button>
      </div>

      <div id="tc-stage"></div>
    `;

    const stage = document.getElementById('tc-stage');

    if (activeTab === 'overview') {
      const countsByGrade = [5, 6, 7].map((g) => ({
        g,
        modules: storage.getQuestsForGrade(g).length,
        items: storage.getQuestsForGrade(g).reduce((a, q) => a + (q.items ? q.items.length : 1), 0)
      }));

      stage.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          ${countsByGrade
            .map(
              (c) => `
            <div class="quest-card p-5">
              <div class="text-xs font-black text-cyan-700 uppercase">${c.g}-сынып қоры</div>
              <div class="text-2xl font-black text-slate-900 mt-1">${c.modules} модуль • ${c.items} сұрақ</div>
              <p class="text-xs font-semibold text-slate-500 mt-1">Ойындар, Сөздік және Сөйлеу зертханасы бөлек қолжетімді.</p>
            </div>`
            )
            .join('')}
        </div>

        <div class="quest-card p-6">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 class="text-xl font-black text-slate-900">👥 Сынып оқушыларының прогресі</h3>
            <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black">
              ℹ️ Демо-деректер + Ағымдағы браузер сеансы (Серверсіз жергілікті сақтау)
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b-2 border-slate-200 text-xs font-black text-slate-500 uppercase">
                  <th class="py-2.5 pr-4">Оқушы</th>
                  <th class="py-2.5 pr-4">Сыныбы</th>
                  <th class="py-2.5 pr-4">XP</th>
                  <th class="py-2.5 pr-4">Миссия</th>
                  <th class="py-2.5 pr-4">Сөйлеу</th>
                  <th class="py-2.5">Күйі</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 font-bold">
                <tr class="bg-cyan-50/70">
                  <td class="py-3 pr-4 text-cyan-900">⭐ ${esc(state.nickname)} (Осы құрылғы)</td>
                  <td class="py-3 pr-4">${state.grade}-сынып</td>
                  <td class="py-3 pr-4 text-amber-700">${state.xp} XP</td>
                  <td class="py-3 pr-4">${state.completedQuests.length}</td>
                  <td class="py-3 pr-4">${state.speakingHistory.length}</td>
                  <td class="py-3"><span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs">Белсенді (Нақты)</span></td>
                </tr>
                ${state.demoStudents
                  .map(
                    (st) => `
                  <tr>
                    <td class="py-3 pr-4 text-slate-800">${esc(st.name)}</td>
                    <td class="py-3 pr-4">${st.grade}-сынып</td>
                    <td class="py-3 pr-4">${st.xp} XP</td>
                    <td class="py-3 pr-4">${st.tasks}</td>
                    <td class="py-3 pr-4">${st.speaking}</td>
                    <td class="py-3"><span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs">Демо-үлгі</span></td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (activeTab === 'authors') {
      const defaultAuthorId = (params && params.editAuthorId) || authors[0].id;
      const selectedAuthor = authors.find((a) => a.id === defaultAuthorId) || authors[0];

      stage.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 quest-card p-6 space-y-4">
            <h3 class="text-xl font-black text-slate-900">✏️ Қаламгер ақпараты мен тексерілген үзіндіні өңдеу</h3>
            <div>
              <label class="block text-xs font-black text-slate-600 uppercase mb-1">Қаламгерді таңдаңыз</label>
              <select id="tc-auth-select" class="w-full p-3 rounded-xl border-2 border-slate-200 font-bold text-sm">
                ${authors.map((a) => `<option value="${a.id}" ${a.id === selectedAuthor.id ? 'selected' : ''}>${esc(a.name)} (${esc(a.years)})</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-black text-slate-600 uppercase mb-1">Қысқаша өмірбаяны</label>
              <textarea id="tc-auth-bio" rows="3" class="w-full p-3 rounded-xl border-2 border-slate-200 font-semibold text-sm">${esc(selectedAuthor.shortBio)}</textarea>
            </div>
            <div>
              <label class="block text-xs font-black text-slate-600 uppercase mb-1">Тексерілген өлең/проза үзіндісі</label>
              <textarea id="tc-auth-excerpt" rows="6" class="w-full p-3 rounded-xl border-2 border-slate-200 font-semibold text-sm">${esc((selectedAuthor.verifiedExcerpt && selectedAuthor.verifiedExcerpt.text) || '')}</textarea>
            </div>
            <button id="tc-auth-save" class="btn-quest btn-emerald">Өзгерісті сақтау ✓</button>
          </div>

          <div class="lg:col-span-5 quest-card p-6 space-y-3 bg-amber-50/50 border-amber-200">
            <h3 class="text-xl font-black text-slate-900">➕ Жаңа Арал ақын-жазушысын қосу</h3>
            <input id="tc-new-name" type="text" placeholder="Толық аты-жөні" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"/>
            <input id="tc-new-years" type="text" placeholder="Өмір сүрген жылдары (мыс: 1950–2020)" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"/>
            <input id="tc-new-place" type="text" placeholder="Туған ауылы (Арал ауданы, ...)" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"/>
            <textarea id="tc-new-bio" rows="3" placeholder="Тексерілген қысқаша өмірбаяны..." class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-semibold text-sm"></textarea>
            <textarea id="tc-new-text" rows="3" placeholder="Тексерілген шығарма үзіндісі..." class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-semibold text-sm"></textarea>
            <button id="tc-new-author-btn" class="btn-quest btn-primary w-full text-sm">Авторды қосу ➕</button>
          </div>
        </div>
      `;

      const sel = document.getElementById('tc-auth-select');
      sel.addEventListener('change', () => {
        const chosen = authors.find((a) => a.id === sel.value);
        if (chosen) {
          document.getElementById('tc-auth-bio').value = chosen.shortBio || '';
          document.getElementById('tc-auth-excerpt').value = (chosen.verifiedExcerpt && chosen.verifiedExcerpt.text) || '';
        }
      });

      document.getElementById('tc-auth-save').addEventListener('click', () => {
        const id = sel.value;
        const bio = document.getElementById('tc-auth-bio').value.trim();
        const ex = document.getElementById('tc-auth-excerpt').value.trim();
        state.teacherData.authorOverrides[id] = { shortBio: bio, excerptText: ex };
        storage.save();
        sound.play('correct');
        window.SoloQuest.app.showToast('Автор мәліметтері сәтті сақталды!', 'success');
      });

      document.getElementById('tc-new-author-btn').addEventListener('click', () => {
        const name = document.getElementById('tc-new-name').value.trim();
        const years = document.getElementById('tc-new-years').value.trim();
        const place = document.getElementById('tc-new-place').value.trim();
        const bio = document.getElementById('tc-new-bio').value.trim();
        const text = document.getElementById('tc-new-text').value.trim();
        if (!name || !bio) {
          window.SoloQuest.app.showToast('Аты-жөні мен өмірбаянын толтырыңыз!', 'info');
          return;
        }
        state.teacherData.customAuthors.push({
          id: 'custom-a-' + Date.now(),
          name,
          years: years || 'Арал өңірі',
          category: 'modern',
          categoryLabel: 'Мұғалім қосқан қаламгер',
          birthplace: place || 'Арал ауданы',
          badgeColor: 'from-cyan-500 to-blue-500',
          accentEmoji: '📖',
          shortBio: bio,
          works: [{ title: 'Мұғалім енгізген шығарма', year: 'Тексерілген', genre: 'Әдебиет' }],
          facts: ['Мұғалім бөлмесі арқылы қосылған тексерілген дерек.'],
          themes: ['Арал өңірінің әдебиеті'],
          vocabulary: [],
          verifiedExcerpt: { title: 'Оқу үзіндісі', isEditablePlaceholder: false, note: 'Мұғалім енгізген мәтін', text: text || 'Мәтін енгізілмеген.' },
          speakingPrompts: ['Автор туралы не білдің? Өз сөзіңмен баяндап бер.']
        });
        storage.save();
        sound.play('complete');
        window.SoloQuest.app.showToast('Жаңа қаламгер қосылды!', 'success');
        render(container);
      });
    } else if (activeTab === 'questions') {
      let editingId = null;

      function paintQuestionsTab() {
        const list = state.teacherData.customQuestions || [];
        stage.innerHTML = `
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-6 quest-card p-6 space-y-3">
              <h3 class="text-xl font-black text-slate-900">${editingId ? '✏️ Тапсырманы өңдеу' : '➕ Жаңа сұрақ / тапсырма қосу'}</h3>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-black text-slate-600 mb-1">Сынып</label>
                  <select id="tc-q-grade" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm">
                    <option value="5">5-сынып</option>
                    <option value="6">6-сынып</option>
                    <option value="7">7-сынып</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-black text-slate-600 mb-1">XP сыйақысы</label>
                  <input id="tc-q-xp" type="number" value="40" min="10" max="200" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"/>
                </div>
              </div>
              <input id="tc-q-title" type="text" placeholder="Тапсырма атауы (мыс: Арал ақыны туралы сұрақ)" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"/>
              <textarea id="tc-q-question" rows="2" placeholder="Сұрақ мәтіні..." class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-semibold text-sm"></textarea>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input id="tc-q-opt0" type="text" placeholder="1-нұсқа (Дұрыс жауап)" class="p-2.5 rounded-xl border-2 border-emerald-300 bg-emerald-50/40 font-bold text-xs"/>
                <input id="tc-q-opt1" type="text" placeholder="2-нұсқа (Қате)" class="p-2.5 rounded-xl border-2 border-slate-200 font-bold text-xs"/>
                <input id="tc-q-opt2" type="text" placeholder="3-нұсқа (Қате)" class="p-2.5 rounded-xl border-2 border-slate-200 font-bold text-xs"/>
                <input id="tc-q-opt3" type="text" placeholder="4-нұсқа (Қате)" class="p-2.5 rounded-xl border-2 border-slate-200 font-bold text-xs"/>
              </div>
              <input id="tc-q-explain" type="text" placeholder="Түсіндірме (жауаптан кейін көрсетіледі)" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-semibold text-xs"/>
              <div class="flex gap-2">
                <button id="tc-q-save" class="btn-quest btn-emerald text-sm">${editingId ? 'Өзгерісті сақтау ✓' : 'Тапсырманы қосу ➕'}</button>
                ${editingId ? '<button id="tc-q-cancel" class="btn-quest btn-soft text-sm">Бас тарту</button>' : ''}
              </div>
            </div>

            <div class="lg:col-span-6 quest-card p-6">
              <h3 class="text-xl font-black text-slate-900 mb-3">📋 Мұғалім қосқан сұрақтар (${list.length})</h3>
              ${
                list.length
                  ? `<div class="space-y-3 max-h-96 overflow-y-auto">
                      ${list
                        .map(
                          (q) => `
                        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                          <div>
                            <span class="text-[11px] font-black text-cyan-700">${q.grade}-сынып • +${q.xpReward} XP</span>
                            <div class="font-extrabold text-sm text-slate-900">${esc(q.title)}</div>
                            <p class="text-xs text-slate-600 font-semibold mt-0.5">${esc(q.items[0].question)}</p>
                          </div>
                          <div class="flex gap-1.5 shrink-0">
                            <button data-edit="${q.id}" class="tc-q-edit px-2.5 py-1 rounded-lg bg-sky-100 text-sky-800 text-xs font-black">✏️</button>
                            <button data-del="${q.id}" class="tc-q-del px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 text-xs font-black">🗑️</button>
                          </div>
                        </div>`
                        )
                        .join('')}
                    </div>`
                  : '<p class="text-sm font-semibold text-slate-500">Әзірге мұғалім қосқан қосымша сұрақ жоқ. Сол жақтағы формадан жаңа сұрақ қосып көріңіз — ол бірден «Тапсырмалар» бөліміне түседі!</p>'
              }
            </div>
          </div>
        `;

        if (editingId) {
          const target = list.find((x) => x.id === editingId);
          if (target) {
            document.getElementById('tc-q-grade').value = String(target.grade);
            document.getElementById('tc-q-xp').value = String(target.xpReward);
            document.getElementById('tc-q-title').value = target.title;
            document.getElementById('tc-q-question').value = target.items[0].question;
            document.getElementById('tc-q-opt0').value = target.items[0].options[0] || '';
            document.getElementById('tc-q-opt1').value = target.items[0].options[1] || '';
            document.getElementById('tc-q-opt2').value = target.items[0].options[2] || '';
            document.getElementById('tc-q-opt3').value = target.items[0].options[3] || '';
            document.getElementById('tc-q-explain').value = target.items[0].explanation || '';
          }
          document.getElementById('tc-q-cancel').addEventListener('click', () => {
            editingId = null;
            paintQuestionsTab();
          });
        }

        document.getElementById('tc-q-save').addEventListener('click', () => {
          const grade = Number(document.getElementById('tc-q-grade').value);
          const xp = Number(document.getElementById('tc-q-xp').value) || 40;
          const title = document.getElementById('tc-q-title').value.trim();
          const question = document.getElementById('tc-q-question').value.trim();
          const opts = [0, 1, 2, 3].map((i) => document.getElementById('tc-q-opt' + i).value.trim()).filter(Boolean);
          const explain = document.getElementById('tc-q-explain').value.trim() || 'Мұғалім енгізген түсіндірме.';

          if (!title || !question || opts.length < 2) {
            window.SoloQuest.app.showToast('Атауын, сұрақты және кемінде 2 жауап нұсқасын жазыңыз!', 'info');
            return;
          }

          const obj = {
            id: editingId || 'custom-q-' + Date.now(),
            grade,
            difficulty: grade === 5 ? 'Бастапқы саяхатшы' : grade === 6 ? 'Ізденімпаз зерттеуші' : 'Әдебиет шебері',
            category: 'Мұғалім тапсырмасы',
            type: 'mcq',
            title,
            instructions: 'Мұғалім қосқан сұраққа дұрыс жауап таңда.',
            xpReward: xp,
            items: [{ id: 'cq-i-' + Date.now(), question, options: opts, correctIndex: 0, explanation: explain }]
          };

          if (editingId) {
            const idx = state.teacherData.customQuestions.findIndex((x) => x.id === editingId);
            if (idx >= 0) state.teacherData.customQuestions[idx] = obj;
            editingId = null;
          } else {
            state.teacherData.customQuestions.push(obj);
          }
          storage.save();
          sound.play('correct');
          window.SoloQuest.app.showToast('Тапсырма сақталды және оқушыларға қолжетімді!', 'success');
          paintQuestionsTab();
        });

        stage.querySelectorAll('.tc-q-edit').forEach((b) =>
          b.addEventListener('click', () => {
            editingId = b.getAttribute('data-edit');
            paintQuestionsTab();
          })
        );
        stage.querySelectorAll('.tc-q-del').forEach((b) =>
          b.addEventListener('click', () => {
            const id = b.getAttribute('data-del');
            state.teacherData.customQuestions = state.teacherData.customQuestions.filter((x) => x.id !== id);
            storage.save();
            sound.play('click');
            paintQuestionsTab();
          })
        );
      }

      paintQuestionsTab();
    } else if (activeTab === 'speaking') {
      stage.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-6 quest-card p-6 space-y-3">
            <h3 class="text-xl font-black text-slate-900">🎙️ Жаңа сөйлеу тақырыбын қосу</h3>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-600 mb-1">Бағыты</label>
                <select id="tc-sp-cat" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-bold text-xs">
                  ${speakingCats.map((c) => `<option value="${c.id}">${c.number}. ${esc(c.title)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-xs font-black text-slate-600 mb-1">Сынып</label>
                <select id="tc-sp-grade" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-bold text-xs">
                  <option value="5">5-сынып</option>
                  <option value="6">6-сынып</option>
                  <option value="7">7-сынып</option>
                </select>
              </div>
            </div>
            <input id="tc-sp-title" type="text" placeholder="Тақырып атауы" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"/>
            <textarea id="tc-sp-prompt" rows="3" placeholder="Оқушыға арналған сөйлеу тапсырмасы..." class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-semibold text-sm"></textarea>
            <textarea id="tc-sp-sample" rows="2" placeholder="Үлгі жауап (міндетті емес)" class="w-full p-2.5 rounded-xl border-2 border-slate-200 font-semibold text-sm"></textarea>
            <button id="tc-sp-add" class="btn-quest btn-purple text-sm">Тақырыпты қосу ➕</button>
          </div>

          <div class="lg:col-span-6 quest-card p-6">
            <h3 class="text-xl font-black text-slate-900 mb-3">📋 Қосылған сөйлеу тақырыптары (${customTopics.length})</h3>
            ${
              customTopics.length
                ? `<div class="space-y-2.5">
                    ${customTopics
                      .map(
                        (t) => `
                      <div class="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200 flex justify-between items-start gap-2">
                        <div>
                          <span class="text-[11px] font-black text-purple-700">${t.grade}-сынып</span>
                          <div class="font-extrabold text-sm text-slate-900">${esc(t.title)}</div>
                          <p class="text-xs text-slate-600 font-semibold">${esc(t.prompt)}</p>
                        </div>
                        <button data-id="${t.id}" class="tc-sp-del px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 text-xs font-black">🗑️</button>
                      </div>`
                      )
                      .join('')}
                  </div>`
                : '<p class="text-sm font-semibold text-slate-500">Қосылған тақырыптар «Сөйлеу зертханасында» бірден пайда болады.</p>'
            }
          </div>
        </div>
      `;

      document.getElementById('tc-sp-add').addEventListener('click', () => {
        const categoryId = document.getElementById('tc-sp-cat').value;
        const grade = Number(document.getElementById('tc-sp-grade').value);
        const title = document.getElementById('tc-sp-title').value.trim();
        const prompt = document.getElementById('tc-sp-prompt').value.trim();
        const sample = document.getElementById('tc-sp-sample').value.trim();
        if (!title || !prompt) {
          window.SoloQuest.app.showToast('Тақырып пен нұсқауды толтырыңыз!', 'info');
          return;
        }
        state.teacherData.customSpeakingTopics.push({
          id: 'csp-' + Date.now(),
          categoryId,
          grade,
          title,
          prompt,
          pronounceText: title,
          sampleAnswer: sample || 'Мұғалім енгізген тақырып бойынша еркін жауап беріңіз.'
        });
        storage.save();
        sound.play('correct');
        window.SoloQuest.app.showToast('Сөйлеу тақырыбы қосылды!', 'success');
        render(container);
      });

      stage.querySelectorAll('.tc-sp-del').forEach((b) =>
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-id');
          state.teacherData.customSpeakingTopics = state.teacherData.customSpeakingTopics.filter((x) => x.id !== id);
          storage.save();
          render(container);
        })
      );
    }

    container.querySelectorAll('.tc-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.play('click');
        activeTab = btn.getAttribute('data-tab');
        render(container);
      });
    });
  }

  window.SoloQuest.pages.teacher = { render };
})();
