window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.services = window.SoloQuest.services || {};

(function () {
  const STORAGE_KEY = 'solo_quest_state_v1';

  const ACHIEVEMENTS_DEF = [
    {
      id: 'ach-first-step',
      title: 'Алғашқы қадам',
      desc: 'Алғашқы тапсырманы немесе ойынды сәтті аяқта!',
      icon: '👣',
      color: 'from-sky-400 to-cyan-500',
      condition: (s) => s.stats.tasksCompleted >= 1
    },
    {
      id: 'ach-young-lit',
      title: 'Жас әдебиетші',
      desc: 'Кемінде 3 аралдық ақын-жазушының парақшасын зертте!',
      icon: '📚',
      color: 'from-violet-400 to-purple-500',
      condition: (s) => s.exploredAuthors.length >= 3
    },
    {
      id: 'ach-word-master',
      title: 'Сөз шебері',
      desc: '«Сөздер зертханасында» кемінде 8 жаңа сөзді меңгер!',
      icon: '🧪',
      color: 'from-emerald-400 to-teal-500',
      condition: (s) => s.learnedWords.length >= 8
    },
    {
      id: 'ach-poetry-knower',
      title: 'Өлең білгірі',
      desc: 'Кемінде 5 тапсырманы сәтті орындап, поэзия сырын аш!',
      icon: '🎵',
      color: 'from-amber-400 to-orange-500',
      condition: (s) => s.completedQuests.length >= 5
    },
    {
      id: 'ach-detective',
      title: 'Әдеби детектив',
      desc: 'Әдеби ойындарда кемінде 3 ойынды аяқта!',
      icon: '🕵️',
      color: 'from-indigo-500 to-blue-600',
      condition: (s) => Object.keys(s.gameHighScores).length >= 3
    },
    {
      id: 'ach-orator',
      title: 'Шешен оқушы',
      desc: '«Сөйлеу зертханасында» кемінде 3 сөйлеу жаттығуын орында!',
      icon: '🎙️',
      color: 'from-rose-400 to-pink-500',
      condition: (s) => s.speakingHistory.length >= 3
    },
    {
      id: 'ach-traveler',
      title: 'Білім саяхатшысы',
      desc: '«Әдеби әлем» картасындағы кемінде 5 мекенді ашып көр!',
      icon: '🧭',
      color: 'from-teal-400 to-cyan-600',
      condition: (s) => s.visitedLocations.length >= 5
    },
    {
      id: 'ach-champion',
      title: 'SOLO-QUEST чемпионы',
      desc: 'Жалпы 500 XP ұпай жинап, жоғары деңгейге жет!',
      icon: '🏆',
      color: 'from-yellow-400 to-amber-500',
      condition: (s) => s.xp >= 500
    }
  ];

  const AVATARS = [
    { id: 'aralbay', name: 'Аралбай тасбақа', emoji: '🐢', bg: 'from-cyan-400 to-sky-500' },
    { id: 'saiga', name: 'Зерек киік', emoji: '🦌', bg: 'from-amber-400 to-orange-500' },
    { id: 'swan', name: 'Арал аққуы', emoji: '🦢', bg: 'from-sky-300 to-indigo-400' },
    { id: 'eagle', name: 'Дала қыраны', emoji: '🦅', bg: 'from-purple-500 to-indigo-600' },
    { id: 'sailor', name: 'Жас теңізші', emoji: '⛵', bg: 'from-teal-400 to-emerald-500' },
    { id: 'poet', name: 'Жас ақын', emoji: '🖋️', bg: 'from-pink-400 to-rose-500' },
    { id: 'explorer', name: 'Карта зерттеуші', emoji: '🧭', bg: 'from-yellow-400 to-amber-500' },
    { id: 'owl', name: 'Дана үкі', emoji: '🦉', bg: 'from-violet-500 to-purple-600' }
  ];

  function createDefaultState() {
    return {
      nickname: 'Жас Саяхатшы',
      grade: 5,
      avatarId: 'aralbay',
      xp: 0,
      stars: 0,
      soundEnabled: true,
      hasSeenSplash: false,
      completedQuests: [], // array of quest IDs
      questStars: {},      // { questId: 1..3 }
      visitedLocations: [],
      exploredAuthors: [],
      learnedWords: [],
      speakingHistory: [], // { id, topicTitle, categoryTitle, text, selfScore, createdAt }
      gameHighScores: {},  // { gameId: score }
      unlockedAchievements: [],
      dailyWordDoneDate: null,
      dailyChallengeDoneDate: null,
      stats: {
        tasksCompleted: 0,
        correctAnswers: 0,
        totalAttempts: 0,
        speakingCount: 0,
        gamesPlayed: 0
      },
      teacherData: {
        authorOverrides: {},      // { authorId: { shortBio?, excerptText? } }
        customAuthors: [],
        customQuestions: [],      // custom Quest objects
        customSpeakingTopics: []  // { id, categoryId, grade, title, prompt, sampleAnswer }
      },
      // Clearly labeled local demo classroom overview
      demoStudents: [
        { name: 'Айзере М.', grade: 5, xp: 340, tasks: 7, speaking: 4, status: 'Белсенді' },
        { name: 'Нұрасыл Қ.', grade: 6, xp: 520, tasks: 11, speaking: 6, status: 'Көшбасшы' },
        { name: 'Кәусар Б.', grade: 7, xp: 460, tasks: 9, speaking: 5, status: 'Зерттеуші' },
        { name: 'Әлихан С.', grade: 5, xp: 210, tasks: 4, speaking: 2, status: 'Саяхатшы' }
      ]
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        stats: { ...def.stats, ...(parsed.stats || {}) },
        teacherData: { ...def.teacherData, ...(parsed.teacherData || {}) }
      };
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore quota errors gracefully
    }
  }

  function getLevelInfo(xp) {
    const levels = [
      { level: 1, name: 'Бастаушы зерттеуші', minXp: 0, nextXp: 100 },
      { level: 2, name: 'Арал саяхатшысы', minXp: 100, nextXp: 250 },
      { level: 3, name: 'Сөз іздеушісі', minXp: 250, nextXp: 450 },
      { level: 4, name: 'Жыр білгірі', minXp: 450, nextXp: 700 },
      { level: 5, name: 'Шешендік шебері', minXp: 700, nextXp: 1000 },
      { level: 6, name: 'Әдебиет тарланы', minXp: 1000, nextXp: 1500 },
      { level: 7, name: 'SOLO-QUEST Аңызы', minXp: 1500, nextXp: 2500 }
    ];
    let current = levels[0];
    for (const lvl of levels) {
      if (xp >= lvl.minXp) current = lvl;
    }
    const span = Math.max(1, current.nextXp - current.minXp);
    const progressPct = Math.min(100, Math.round(((xp - current.minXp) / span) * 100));
    return { ...current, progressPct };
  }

  function checkAchievements() {
    const newlyUnlocked = [];
    for (const ach of ACHIEVEMENTS_DEF) {
      if (!state.unlockedAchievements.includes(ach.id) && ach.condition(state)) {
        state.unlockedAchievements.push(ach.id);
        newlyUnlocked.push(ach);
      }
    }
    if (newlyUnlocked.length > 0) {
      saveState();
      if (window.SoloQuest.services.sound) {
        window.SoloQuest.services.sound.play('unlock');
      }
      newlyUnlocked.forEach((ach) => {
        if (window.SoloQuest.app && window.SoloQuest.app.showToast) {
          window.SoloQuest.app.showToast(`🏅 Жаңа жетістік: «${ach.title}»!`, 'success');
        }
      });
    }
    return newlyUnlocked;
  }

  function addXP(amount, reason) {
    const prevLvl = getLevelInfo(state.xp).level;
    state.xp += Math.max(0, Number(amount) || 0);
    const nextLvl = getLevelInfo(state.xp).level;
    saveState();
    checkAchievements();
    if (nextLvl > prevLvl && window.SoloQuest.components && window.SoloQuest.components.mascot) {
      window.SoloQuest.components.mascot.say('Жаңа деңгейге көтерілдің! Жарайсың!', 'celebrate');
    }
    if (window.SoloQuest.app && window.SoloQuest.app.refreshHeaderStats) {
      window.SoloQuest.app.refreshHeaderStats();
    }
    return { newXp: state.xp, leveledUp: nextLvl > prevLvl, reason };
  }

  function completeQuest(questId, earnedXp, starsCount) {
    const isFirstTime = !state.completedQuests.includes(questId);
    if (isFirstTime) {
      state.completedQuests.push(questId);
    }
    const prevStars = state.questStars[questId] || 0;
    if (starsCount > prevStars) {
      state.stars += (starsCount - prevStars);
      state.questStars[questId] = starsCount;
    }
    state.stats.tasksCompleted += 1;
    const xpGain = isFirstTime ? earnedXp : Math.round(earnedXp * 0.35);
    saveState();
    addXP(xpGain, 'Тапсырма орындалды');
    checkAchievements();
    return { isFirstTime, xpGain };
  }

  function recordAnswer(isCorrect) {
    state.stats.totalAttempts += 1;
    if (isCorrect) state.stats.correctAnswers += 1;
    saveState();
  }

  function markLocationVisited(locId) {
    if (!state.visitedLocations.includes(locId)) {
      state.visitedLocations.push(locId);
      saveState();
      addXP(10, 'Жаңа мекен ашылды');
    }
  }

  function markAuthorExplored(authorId) {
    if (!state.exploredAuthors.includes(authorId)) {
      state.exploredAuthors.push(authorId);
      saveState();
      addXP(10, 'Автормен танысу');
    }
  }

  function markWordLearned(wordId) {
    if (!state.learnedWords.includes(wordId)) {
      state.learnedWords.push(wordId);
      saveState();
      addXP(8, 'Жаңа сөз үйренілді');
    }
  }

  function addSpeakingEntry(entry) {
    const item = {
      id: 'sp-' + Date.now(),
      topicTitle: entry.topicTitle,
      categoryTitle: entry.categoryTitle,
      text: entry.text || '(Дауыспен жаттығу орындалды)',
      selfScore: entry.selfScore || 5,
      createdAt: new Date().toLocaleString('kk-KZ')
    };
    state.speakingHistory.unshift(item);
    if (state.speakingHistory.length > 40) state.speakingHistory.pop();
    state.stats.speakingCount += 1;
    saveState();
    addXP(30, 'Сөйлеу тәжірибесі');
    return item;
  }

  function recordGameScore(gameId, score, xpBonus) {
    const prev = state.gameHighScores[gameId] || 0;
    if (score > prev) {
      state.gameHighScores[gameId] = score;
    }
    state.stats.gamesPlayed += 1;
    saveState();
    addXP(xpBonus || 25, 'Әдеби ойын');
  }

  function getMergedAuthors() {
    const base = window.SoloQuest.data.authors || [];
    const overrides = state.teacherData.authorOverrides || {};
    const merged = base.map((a) => {
      const ov = overrides[a.id];
      if (!ov) return a;
      return {
        ...a,
        shortBio: ov.shortBio !== undefined ? ov.shortBio : a.shortBio,
        verifiedExcerpt: {
          ...a.verifiedExcerpt,
          text: ov.excerptText !== undefined ? ov.excerptText : a.verifiedExcerpt.text,
          isEditablePlaceholder: ov.excerptText ? false : a.verifiedExcerpt.isEditablePlaceholder
        }
      };
    });
    return merged.concat(state.teacherData.customAuthors || []);
  }

  function getQuestsForGrade(grade) {
    const map = {
      5: window.SoloQuest.data.questsGrade5 || [],
      6: window.SoloQuest.data.questsGrade6 || [],
      7: window.SoloQuest.data.questsGrade7 || []
    };
    const base = map[Number(grade)] || [];
    const custom = (state.teacherData.customQuestions || []).filter((q) => Number(q.grade) === Number(grade));
    return base.concat(custom);
  }

  function getAllQuests() {
    return [5, 6, 7].flatMap((g) => getQuestsForGrade(g));
  }

  function getSpeakingCategories() {
    const base = window.SoloQuest.data.speakingCategories || [];
    const customTopics = state.teacherData.customSpeakingTopics || [];
    return base.map((cat) => {
      const extra = customTopics.filter((t) => t.categoryId === cat.id);
      if (!extra.length) return cat;
      return { ...cat, topics: cat.topics.concat(extra) };
    });
  }

  window.SoloQuest.services.storage = {
    ACHIEVEMENTS_DEF,
    AVATARS,
    getState: () => state,
    save: saveState,
    resetAll: () => {
      state = createDefaultState();
      state.hasSeenSplash = true;
      saveState();
      return state;
    },
    getLevelInfo: () => getLevelInfo(state.xp),
    addXP,
    completeQuest,
    recordAnswer,
    markLocationVisited,
    markAuthorExplored,
    markWordLearned,
    addSpeakingEntry,
    recordGameScore,
    checkAchievements,
    getMergedAuthors,
    getQuestsForGrade,
    getAllQuests,
    getSpeakingCategories
  };
})();
