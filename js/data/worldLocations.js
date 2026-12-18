window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.data = window.SoloQuest.data || {};

window.SoloQuest.data.worldLocations = [
  {
    id: 'loc-aqyndar',
    name: 'Ақындар мекені',
    subtitle: 'Жыр мен шабыт жағалауы',
    emoji: '🏔️',
    color: '#0284c7',
    bgClass: 'from-sky-400 to-cyan-500',
    x: 170,
    y: 175,
    difficulty: '5–7 сынып',
    xpReward: 70,
    mascotIntro: 'Ақындар мекеніне қош келдің! Мұнда Зейнолла Шүкіров, Жарасқан Әбдірашев және Шөмішбай Сариев жырларымен танысасың!',
    description:
      'Арал даласы мен көк теңіздің түйіскен жеріндегі поэзия мүйісі. Бұл мекенде ақындардың өмірбаяны мен жыр жолдарын зерттеп, поэзия сырларын ашасың.',
    relatedAuthorIds: ['shukirov', 'abdirashev', 'sariev'],
    missionQuestIds: ['g5-q3', 'g6-q1', 'g7-q3'],
    actionLabel: 'Поэзия миссиясын бастау',
    targetSection: 'quests'
  },
  {
    id: 'loc-zhazushylar',
    name: 'Жазушылар әлемі',
    subtitle: 'Қалам мен проза шыңы',
    emoji: '🏛️',
    color: '#8b5cf6',
    bgClass: 'from-purple-500 to-indigo-500',
    x: 390,
    y: 120,
    difficulty: '5–7 сынып',
    xpReward: 85,
    mascotIntro: 'Жазушылар әлеміне қадам бастың! Әбдіжәміл Нұрпейісов, Қуаныш Жиенбай және Шархан Қазығұл туындылары сені күтуде!',
    description:
      '«Қан мен тер» мен «Соңғы парыз» туған рухани кеңістік. Мұнда проза кейіпкерлерінің мінезін, тағдырын және авторлық көзқарасты талдайсың.',
    relatedAuthorIds: ['nurpeisov', 'zhienbai', 'kazygul'],
    missionQuestIds: ['g5-q1', 'g6-q3', 'g7-q2'],
    actionLabel: 'Кейіпкерлер миссиясына өту',
    targetSection: 'quests'
  },
  {
    id: 'loc-olender',
    name: 'Өлеңдер аралы',
    subtitle: 'Толқын мен ұйқас аралы',
    emoji: '🏝️',
    color: '#06b6d4',
    bgClass: 'from-teal-400 to-emerald-500',
    x: 615,
    y: 190,
    difficulty: '5–7 сынып',
    xpReward: 75,
    mascotIntro: 'Өлеңдер аралында толқындар да өлең оқиды! Түсіп қалған ұйқас сөздерді тауып, өлеңді мәнерлеп оқып көр!',
    description:
      'Арал айдынының ортасындағы сиқырлы арал. Мұнда Зейнолла Шүкіровтің «Арал» өлеңі, Жарасқан Әбдірашевтің балалар жырлары және Шөмішбай Сариевтің ән-өлеңдері сақталған.',
    relatedAuthorIds: ['shukirov', 'sariev', 'abdirashev'],
    missionQuestIds: ['g5-q9', 'g6-q2', 'g7-q4'],
    actionLabel: 'Өлең миссиясын орындау',
    targetSection: 'quests'
  },
  {
    id: 'loc-angimeler',
    name: 'Әңгімелер қалашығы',
    subtitle: 'Оқиға мен аңыз айлағы',
    emoji: '🏘️',
    color: '#f97316',
    bgClass: 'from-orange-400 to-amber-500',
    x: 245,
    y: 350,
    difficulty: '5–6 сынып',
    xpReward: 80,
    mascotIntro: 'Әңгімелер қалашығының көшелерінде оқиғалар ізін реттеп, ертегі мен хикаяттар құрастырайық!',
    description:
      'Теңіз жағасындағы ертегі мен әңгіме айлағы. Балықшылар тіршілігі, Толыбай Абылаев пен Қуаныш Жиенбай туындыларының идеясы осында тоғысады.',
    relatedAuthorIds: ['abylaev', 'zhienbai', 'nurpeisov'],
    missionQuestIds: ['g5-q7', 'g6-q7', 'g7-q8'],
    actionLabel: 'Оқиға миссиясын ашу',
    targetSection: 'quests'
  },
  {
    id: 'loc-sozder',
    name: 'Сөздер зертханасы',
    subtitle: 'Сөздік пен мағына мұнарасы',
    emoji: '🧪',
    color: '#10b981',
    bgClass: 'from-emerald-400 to-teal-600',
    x: 470,
    y: 325,
    difficulty: '5–7 сынып',
    xpReward: 65,
    mascotIntro: 'Сөздер зертханасына хош келдің! Көркем сөздердің мағынасын ашып, сөз қорыңды байытайық!',
    description:
      'Арал әдебиетіндегі сирек, көркем, бейнелі сөздерді зерттейтін сиқырлы зертхана. Флешкарталар, синоним-антонимдер мен сөйлем құрау алаңы.',
    relatedAuthorIds: ['nurtugan', 'yerimbet', 'nurpeisov'],
    missionQuestIds: ['g5-q6', 'g6-q9', 'g7-q1'],
    actionLabel: 'Сөздер зертханасына кіру',
    targetSection: 'wordlab'
  },
  {
    id: 'loc-sheshendik',
    name: 'Шешендік сарайы',
    subtitle: 'Сөз өнері мен айтыс ордасы',
    emoji: '🏰',
    color: '#eab308',
    bgClass: 'from-amber-400 to-yellow-500',
    x: 720,
    y: 335,
    difficulty: '5–7 сынып',
    xpReward: 95,
    mascotIntro: 'Шешендік сарайында Нұртуған шайыр мен Қарасақал Ерімбеттің сөз өнерін жалғастырып, өз даусыңды жаттықтырасың!',
    description:
      'Сыр бойы жыраулары мен айтыскерлерінің алтын сарайы. Мұнда оқушылар монолог, диалог, дебат және мәнерлеп оқу дағдыларын шыңдайды.',
    relatedAuthorIds: ['nurtugan', 'yerimbet', 'abdirashev'],
    missionQuestIds: ['g5-q10', 'g6-q10', 'g7-q6'],
    actionLabel: 'Сөйлеу зертханасын ашу',
    targetSection: 'speaking'
  },
  {
    id: 'loc-qazyna',
    name: 'Білім қазынасы',
    subtitle: 'Жеңіс пен даналық сандығы',
    emoji: '💎',
    color: '#ec4899',
    bgClass: 'from-rose-500 to-purple-600',
    x: 560,
    y: 455,
    difficulty: 'Барлық деңгей',
    xpReward: 120,
    mascotIntro: 'Білім қазынасына жеттің! Мұнда сені әдеби ойындар, жұлдыздар, жетістік белгілері мен бас жүлделер күтеді!',
    description:
      'Саяхаттың ең жарқын нүктесі. Жинаған XP ұпайларың мен жетістіктеріңді бағалап, 15 түрлі әдеби ойында бақ сынайтын қазына аралы.',
    relatedAuthorIds: ['nurpeisov', 'shukirov', 'nurtugan'],
    missionQuestIds: ['g5-q15', 'g6-q15', 'g7-q15'],
    actionLabel: 'Әдеби ойындарға өту',
    targetSection: 'games'
  }
];
