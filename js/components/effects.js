window.SoloQuest = window.SoloQuest || {};
window.SoloQuest.components = window.SoloQuest.components || {};

(function () {
  // 1. Background Floating Particles Canvas
  function initBackgroundParticles() {
    const canvas = document.getElementById('bg-particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const colors = ['rgba(6,182,212,0.22)', 'rgba(250,204,21,0.28)', 'rgba(139,92,246,0.18)', 'rgba(249,115,22,0.16)', 'rgba(255,255,255,0.45)'];
    const particles = Array.from({ length: 28 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 3 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.18 - Math.random() * 0.35,
      kind: idx % 3 === 0 ? 'star' : 'bubble',
      color: colors[idx % colors.length],
      phase: Math.random() * Math.PI * 2
    }));

    function drawStar(cx, cy, r, color) {
      ctx.save();
      ctx.beginPath();
      ctx.fillStyle = color;
      for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.25;
        p.y += p.vy;
        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        if (p.kind === 'star') {
          drawStar(p.x, p.y, p.r * 1.4, p.color);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    }

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    tick();
  }

  // 2. Confetti Burst Engine
  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette = ['#06b6d4', '#facc15', '#f97316', '#8b5cf6', '#10b981', '#ec4899', '#0284c7'];
    const pieces = Array.from({ length: 110 }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 11,
      w: 7 + Math.random() * 7,
      h: 5 + Math.random() * 6,
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 14,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1
    }));

    let frame = 0;
    function step() {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.34;
        p.vx *= 0.99;
        p.rot += p.vRot;
        if (frame > 65) p.alpha -= 0.025;
        if (p.alpha > 0 && p.y < canvas.height + 40) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
      if (alive && frame < 140) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    step();
  }

  // 3. GSAP Animation Helpers with graceful fallback
  function animateSection(el) {
    if (!el) return;
    if (window.gsap) {
      window.gsap.fromTo(
        el,
        { opacity: 0, y: 20, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }

  function staggerCards(selector, container) {
    const scope = container || document;
    const nodes = scope.querySelectorAll(selector);
    if (!nodes.length) return;
    if (window.gsap) {
      window.gsap.fromTo(
        nodes,
        { opacity: 0, y: 18, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, stagger: 0.055, ease: 'back.out(1.2)', clearProps: 'transform' }
      );
    }
  }

  function popElement(el) {
    if (!el) return;
    if (window.gsap) {
      window.gsap.fromTo(el, { scale: 0.88 }, { scale: 1, duration: 0.38, ease: 'elastic.out(1, 0.5)' });
    }
  }

  function shakeElement(el) {
    if (!el) return;
    el.classList.remove('animate-shake');
    void el.offsetWidth;
    el.classList.add('animate-shake');
  }

  // 4. Illustrated SVG Scenes for Literary Tasks & Speaking Lab
  function getSceneSvg(sceneKey) {
    if (sceneKey === 'swans_aral') {
      return `
      <svg viewBox="0 0 460 210" class="w-full h-48 rounded-2xl shadow-inner border-2 border-cyan-200 bg-gradient-to-b from-sky-200 via-cyan-100 to-sky-400">
        <defs>
          <linearGradient id="seaGrad1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
        </defs>
        <circle cx="385" cy="48" r="26" fill="#fde047" opacity="0.9"/>
        <ellipse cx="110" cy="45" rx="44" ry="15" fill="#ffffff" opacity="0.85"/>
        <ellipse cx="138" cy="40" rx="28" ry="13" fill="#ffffff" opacity="0.9"/>
        <ellipse cx="275" cy="56" rx="38" ry="12" fill="#ffffff" opacity="0.75"/>
        <rect x="0" y="132" width="460" height="78" fill="url(#seaGrad1)"/>
        <path d="M0 144 Q60 132 120 144 T240 144 T360 144 T460 144" stroke="#bae6fd" stroke-width="3" fill="none"/>
        <path d="M20 172 Q85 160 150 172 T280 172 T430 172" stroke="#7dd3fc" stroke-width="2.5" fill="none"/>
        <!-- Sand shore -->
        <path d="M0 190 Q120 175 230 192 T460 185 L460 210 L0 210 Z" fill="#f5e6c8"/>
        <!-- Flying Swans -->
        <g transform="translate(155,70)" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round">
          <path d="M0 18 Q18 0 34 14 Q48 2 62 16"/>
          <path d="M28 16 Q38 14 44 8" stroke="#f8fafc" stroke-width="3"/>
          <circle cx="45" cy="7" r="2.2" fill="#f97316" stroke="none"/>
        </g>
        <g transform="translate(245,92) scale(0.85)" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round">
          <path d="M0 18 Q18 0 34 14 Q48 2 62 16"/>
          <circle cx="45" cy="7" r="2.2" fill="#f97316" stroke="none"/>
        </g>
        <!-- Seagull near shore -->
        <g transform="translate(95,122)" fill="#ffffff">
          <ellipse cx="20" cy="14" rx="14" ry="7"/>
          <path d="M30 12 Q36 3 41 7" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>
          <polygon points="41,6 47,8 41,10" fill="#f97316"/>
        </g>
      </svg>`;
    }

    if (sceneKey === 'fisherman_boat') {
      return `
      <svg viewBox="0 0 460 210" class="w-full h-48 rounded-2xl shadow-inner border-2 border-amber-200 bg-gradient-to-b from-amber-100 via-sky-200 to-cyan-400">
        <circle cx="90" cy="58" r="28" fill="#fbbf24"/>
        <rect x="0" y="130" width="460" height="80" fill="#0284c7"/>
        <path d="M0 142 Q55 130 110 142 T220 142 T330 142 T460 142" stroke="#67e8f9" stroke-width="3" fill="none"/>
        <path d="M25 168 Q95 158 165 168 T305 168 T445 168" stroke="#bae6fd" stroke-width="2" fill="none"/>
        <!-- Boat with sail -->
        <g transform="translate(185,78)">
          <path d="M12 62 L106 62 L90 80 L28 80 Z" fill="#ea580c"/>
          <rect x="54" y="8" width="4" height="56" fill="#78350f"/>
          <polygon points="58,10 100,52 58,52" fill="#fffdf7" stroke="#fed7aa" stroke-width="2"/>
          <polygon points="54,16 20,52 54,52" fill="#fef08a"/>
          <!-- Fisherman silhouette -->
          <circle cx="42" cy="52" r="5" fill="#0f2942"/>
          <path d="M36 62 Q42 54 48 62" fill="#0f2942"/>
        </g>
      </svg>`;
    }

    // zhyrau_dombra / tilashar scene
    return `
    <svg viewBox="0 0 460 210" class="w-full h-48 rounded-2xl shadow-inner border-2 border-purple-200 bg-gradient-to-b from-amber-50 via-orange-100 to-amber-200">
      <circle cx="380" cy="52" r="26" fill="#facc15" opacity="0.85"/>
      <!-- Yurt / Shanyrak motif -->
      <path d="M40 175 Q130 85 220 175 Z" fill="#fdf6e3" stroke="#d97706" stroke-width="3"/>
      <path d="M98 110 L162 110" stroke="#ea580c" stroke-width="4"/>
      <!-- Open Book & Pen -->
      <g transform="translate(245,95)">
        <path d="M10 45 Q45 30 80 45 L80 90 Q45 75 10 90 Z" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>
        <path d="M80 45 Q115 30 150 45 L150 90 Q115 75 80 90 Z" fill="#f0f9ff" stroke="#0284c7" stroke-width="2.5"/>
        <text x="26" y="68" font-size="14" font-weight="bold" fill="#0369a1">Әліппе</text>
        <text x="98" y="68" font-size="13" font-weight="bold" fill="#7c3aed">Білім</text>
      </g>
      <!-- Dombra -->
      <g transform="translate(155,82) rotate(-22)">
        <ellipse cx="24" cy="68" rx="18" ry="23" fill="#b45309" stroke="#78350f" stroke-width="2"/>
        <rect x="21" y="8" width="6" height="44" fill="#92400e"/>
        <circle cx="24" cy="68" r="4" fill="#451a03"/>
      </g>
    </svg>`;
  }

  window.SoloQuest.components.effects = {
    initBackgroundParticles,
    launchConfetti,
    animateSection,
    staggerCards,
    popElement,
    shakeElement,
    getSceneSvg
  };
})();
