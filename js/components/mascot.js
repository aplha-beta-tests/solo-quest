window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.components = window.SoloQuest.components || {};

(function () {
  const ENCOURAGING_TIPS = [
    'Әдеби әлемге саяхат жаса! Сөйлеп үйрен, ізден, жеңіске жет!',
    'Керемет! Сен тапсырманы орындадың!',
    'Сен нағыз әдебиет зерттеушісісің!',
    'Арал ақындарының өлеңін дауыстап оқып көрсең, жадыңда тез сақталады!',
    'Сөздер зертханасында жаңа сөз үйреніп, XP жинауды ұмытпа!'
  ];

  let hideTimer = null;
  let collapsed = false;

  function renderMascotSvg(mood) {
    const blush = mood === 'celebrate' ? '#fb7185' : '#fda4af';
    const mouth =
      mood === 'encourage'
        ? '<path d="M44 61 Q50 58 56 61" stroke="#0f2942" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
        : '<path d="M42 58 Q50 66 58 58" stroke="#0f2942" stroke-width="2.8" fill="none" stroke-linecap="round"/>';

    return `
      <svg viewBox="0 0 100 100" class="w-16 h-16 drop-shadow-md floating-slow" aria-hidden="true">
        <!-- Shell / Backpack -->
        <ellipse cx="50" cy="68" rx="30" ry="22" fill="#06b6d4" stroke="#0369a1" stroke-width="3"/>
        <path d="M28 65 Q50 50 72 65" stroke="#67e8f9" stroke-width="3" fill="none"/>
        <!-- Head -->
        <circle cx="50" cy="47" r="22" fill="#34d399" stroke="#059669" stroke-width="2.5"/>
        <!-- Taqia (Kazakh cap) -->
        <path d="M32 34 Q50 18 68 34 Z" fill="#7c3aed" stroke="#facc15" stroke-width="2"/>
        <circle cx="50" cy="24" r="3.5" fill="#facc15"/>
        <!-- Eyes -->
        <circle cx="42" cy="45" r="4" fill="#0f2942"/>
        <circle cx="58" cy="45" r="4" fill="#0f2942"/>
        <circle cx="43.2" cy="43.5" r="1.4" fill="#ffffff"/>
        <circle cx="59.2" cy="43.5" r="1.4" fill="#ffffff"/>
        <!-- Blush & Smile -->
        <circle cx="35" cy="52" r="3" fill="${blush}" opacity="0.65"/>
        <circle cx="65" cy="52" r="3" fill="${blush}" opacity="0.65"/>
        ${mouth}
        <!-- Tiny Golden Quill -->
        <path d="M74 58 L88 38 L83 62 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>
      </svg>`;
  }

  function init() {
    const dock = document.getElementById('mascot-dock');
    if (!dock) return;
    dock.innerHTML = `
      <div id="mascot-bubble" class="mascot-bubble max-w-xs p-3.5 text-sm font-bold text-slate-800 mb-2 hidden">
        <button id="mascot-close-btn" class="float-right ml-2 text-slate-400 hover:text-slate-700 font-extrabold" title="Жабу">✕</button>
        <p id="mascot-text" class="leading-snug pr-4"></p>
      </div>
      <div class="flex items-end justify-end gap-2">
        <button id="mascot-avatar-btn" class="group relative bg-white/95 hover:bg-cyan-50 border-2 border-cyan-400 rounded-full p-1.5 shadow-xl transition-transform hover:scale-110 active:scale-95" title="Аралбай көмекшісі">
          <div id="mascot-svg-wrap">${renderMascotSvg('happy')}</div>
          <span class="absolute -top-2 -left-2 bg-amber-400 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full shadow border border-white">Аралбай</span>
        </button>
      </div>
    `;

    document.getElementById('mascot-close-btn').addEventListener('click', () => {
      document.getElementById('mascot-bubble').classList.add('hidden');
      collapsed = true;
    });

    document.getElementById('mascot-avatar-btn').addEventListener('click', () => {
      if (window.SoloQuest.services.sound) window.SoloQuest.services.sound.play('click');
      collapsed = false;
      const tip = ENCOURAGING_TIPS[Math.floor(Math.random() * ENCOURAGING_TIPS.length)];
      say(tip, 'happy');
    });
  }

  function say(message, mood) {
    const bubble = document.getElementById('mascot-bubble');
    const textEl = document.getElementById('mascot-text');
    const svgWrap = document.getElementById('mascot-svg-wrap');
    if (!bubble || !textEl) return;

    if (svgWrap) svgWrap.innerHTML = renderMascotSvg(mood || 'happy');
    textEl.textContent = message;
    bubble.classList.remove('hidden');

    if (window.SoloQuest.components.effects) {
      window.SoloQuest.components.effects.popElement(bubble);
    }

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (!collapsed) bubble.classList.add('hidden');
    }, 6500);
  }

  window.SoloQuest.components.mascot = {
    init,
    say,
    renderMascotSvg
  };
})();
