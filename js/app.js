window.SoloQuest = window.SoloQuest || {};

(function () {
  const NAV_ITEMS = [
    { id: 'home', label: 'Бас бет', icon: '🏠' },
    { id: 'world', label: 'Әдеби әлем', icon: '🗺️' },
    { id: 'authors', label: 'Ақын-жазушылар', icon: '📚' },
    { id: 'quests', label: 'Тапсырмалар', icon: '🎯' },
    { id: 'speaking', label: 'Сөйлеу', icon: '🎙️' },
    { id: 'wordlab', label: 'Сөздер', icon: '🧪' },
    { id: 'games', label: 'Ойындар', icon: '🎮' },
    { id: 'achievements', label: 'Жетістіктер', icon: '🏅' },
    { id: 'profile', label: 'Профиль', icon: '👤' },
    { id: 'teacher', label: 'Мұғалім', icon: '👩‍🏫' }
  ];

  // Minimal valid Lottie JSON for a cheerful pulsing/rotating star emblem (offline & file:// safe)
  const WELCOME_STAR_LOTTIE = {
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op: 60,
    w: 120,
    h: 120,
    nm: 'StarPulse',
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: 'Star',
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 1, k: [{ t: 0, s: [0], e: [360] }, { t: 60, s: [360] }] },
          p: { a: 0, k: [60, 60, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [90, 90, 100], e: [112, 112, 100] },
              { t: 30, s: [112, 112, 100], e: [90, 90, 100] },
              { t: 60, s: [90, 90, 100] }
            ]
          }
        },
        shapes: [
          {
            ty: 'sr',
            sy: 1,
            pt: { a: 0, k: 5 },
            p: { a: 0, k: [0, 0] },
            r: { a: 0, k: 0 },
            ir: { a: 0, k: 18 },
            is: { a: 0, k: 0 },
            or: { a: 0, k: 40 },
            os: { a: 0, k: 0 }
          },
          {
            ty: 'fl',
            c: { a: 0, k: [0.98, 0.8, 0.08, 1] },
            o: { a: 0, k: 100 }
          }
        ],
        ip: 0,
        op: 60,
        st: 0
      }
    ]
  };

  let currentPage = 'home';

  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const bg =
      type === 'success'
        ? 'bg-emerald-500 text-white border-emerald-300'
        : type === 'error'
          ? 'bg-rose-500 text-white border-rose-300'
          : 'bg-sky-600 text-white border-sky-300';
    toast.className = `px-4 py-3 rounded-2xl border-2 shadow-xl font-extrabold text-sm flex items-center gap-2 ${bg}`;
    toast.textContent = message;
    container.appendChild(toast);

    if (window.gsap) {
      window.gsap.fromTo(toast, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.35 });
    }
    setTimeout(() => {
      if (window.gsap) {
        window.gsap.to(toast, { opacity: 0, x: 40, duration: 0.3, onComplete: () => toast.remove() });
      } else {
        toast.remove();
      }
    }, 3600);
  }

  function renderNav() {
    const navWrap = document.getElementById('main-nav');
    if (!navWrap) return;
    navWrap.innerHTML = NAV_ITEMS.map(
      (item) => `
      <button data-nav="${item.id}" class="nav-pill ${currentPage === item.id ? 'active' : ''}">
        <span>${item.icon}</span>
        <span>${item.label}</span>
      </button>`
    ).join('');

    navWrap.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.SoloQuest.services.sound) window.SoloQuest.services.sound.play('click');
        navigate(btn.getAttribute('data-nav'));
      });
    });
  }

  function refreshHeaderStats() {
    const storage = window.SoloQuest.services.storage;
    const state = storage.getState();
    const avatar = storage.AVATARS.find((a) => a.id === state.avatarId) || storage.AVATARS[0];

    const xpEl = document.getElementById('hdr-xp');
    const gradeEl = document.getElementById('hdr-grade');
    const nickEl = document.getElementById('hdr-nick');
    const avEl = document.getElementById('hdr-avatar');
    const soundBtn = document.getElementById('hdr-sound-btn');

    if (xpEl) xpEl.textContent = `${state.xp} XP`;
    if (gradeEl) gradeEl.textContent = `${state.grade}-сын.`;
    if (nickEl) nickEl.textContent = state.nickname;
    if (avEl) avEl.textContent = avatar.emoji;
    if (soundBtn) soundBtn.textContent = state.soundEnabled ? '🔊 Дыбыс: Қосулы' : '🔇 Дыбыс: Өшірулі';
  }

  function navigate(pageId, params) {
    const pages = window.SoloQuest.pages || {};
    const targetPage = pages[pageId] ? pageId : 'home';
    currentPage = targetPage;

    if (window.SoloQuest.services.sound) {
      window.SoloQuest.services.sound.stopSpeaking();
    }

    renderNav();
    refreshHeaderStats();

    const main = document.getElementById('page-content');
    if (!main) return;

    main.innerHTML = '';
    pages[targetPage].render(main, params);
    window.SoloQuest.components.effects.animateSection(main);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function initWelcomeSplash() {
    const splash = document.getElementById('welcome-splash');
    const startBtn = document.getElementById('splash-start-btn');
    const lottieBox = document.getElementById('splash-lottie');
    if (!splash || !startBtn) return;

    if (window.lottie && lottieBox) {
      try {
        window.lottie.loadAnimation({
          container: lottieBox,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: WELCOME_STAR_LOTTIE
        });
      } catch (e) {}
    }

    if (window.gsap) {
      window.gsap.fromTo(
        '#splash-card',
        { opacity: 0, y: 30, scale: 0.92 },
        { opacity: 1, y: 0, scale: 1, duration: 0.75, ease: 'back.out(1.4)' }
      );
    }

    startBtn.addEventListener('click', () => {
      if (window.SoloQuest.services.sound) {
        window.SoloQuest.services.sound.play('unlock');
      }
      splash.classList.add('splash-hidden');
      setTimeout(() => {
        splash.classList.add('hidden');
      }, 620);
      window.SoloQuest.components.mascot.say('Қош келдің! Әдеби әлемге саяхатымызды бастайық!', 'celebrate');
      window.SoloQuest.components.effects.launchConfetti();
    });
  }

  function init() {
    window.SoloQuest.components.effects.initBackgroundParticles();
    window.SoloQuest.components.mascot.init();

    const soundBtn = document.getElementById('hdr-sound-btn');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        window.SoloQuest.services.sound.toggleSound();
        refreshHeaderStats();
      });
    }

    const profilePill = document.getElementById('hdr-profile-btn');
    if (profilePill) {
      profilePill.addEventListener('click', () => {
        window.SoloQuest.services.sound.play('click');
        navigate('profile');
      });
    }

    const logoBtn = document.getElementById('hdr-logo-btn');
    if (logoBtn) {
      logoBtn.addEventListener('click', () => {
        window.SoloQuest.services.sound.play('click');
        navigate('home');
      });
    }

    initWelcomeSplash();
    navigate('home');
  }

  window.SoloQuest.app = {
    init,
    navigate,
    refreshHeaderStats,
    showToast
  };

  document.addEventListener('DOMContentLoaded', init);
})();
