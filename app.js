/* ==========================================================================
   SUPERGLEN — PALA-INSPIRED TACTILE INTERACTIVE ENGINE
   1. Morphing Skeuomorphic Sticky Navbar + Live Basket Counter
   2. Orbital Arc Dial Hero + Full-Palette Morphing + Elang & Gorila Battle
   3. 5-Step "Bagaimana Superglen Lahir" Studio Board + Liquid AI Spotlight
   4. Illustrated Storybook SVG Map + Looping Arrows + 5 Real Close-Up 3D Shots
   5. 3D Curved Perspective Gallery (Safe iOS Horizontal Scroll)
   6. Playbox: Voice Quiz (Usia 4+) & Physics Impulse 8-Bos Arena
   7. Vibrant Red Finale: Live Stacking Kraft Boxes + (- 1 +) Traktir Cart
   ========================================================================== */

(() => {
  'use strict';

  const CONFIG = {
    playUrl: 'https://main.superglen.id',
    traktirUrl: 'https://saweria.co/superglen',
    shareUrl: '', // Kosongkan agar otomatis pakai alamat web aktif (atau isi 'https://superglen.id')
    shareText:
      'Barusan nemu game 3D Barongsai seru buat anak 4+: *Superglen*! 🦁🚀\n\nDibuat seorang ayah Indonesia pakai AI untuk mewujudkan imajinasi anaknya bareng keluarga. Mainnya seru, tetap ada kuis suara belajar (berhitung, baca, Indo–Inggris–Mandarin), 0 iklan, 0 chat, dan langsung jalan di browser HP tanpa download.\n\nCoba mainin gratis bareng si kecil di sini:',
  };

  const activeShareUrl = CONFIG.shareUrl
    || (window.location.protocol.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://superglen.id');
  const waShareHref = `https://wa.me/?text=${encodeURIComponent(`${CONFIG.shareText} ${activeShareUrl}`)}`;

  document.querySelectorAll('[data-play-link]').forEach((a) => { a.href = CONFIG.playUrl; });
  document.querySelectorAll('[data-saweria-link]').forEach((a) => { a.href = CONFIG.traktirUrl; });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const formatRp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

  /* ========================================================================
     1. WEB AUDIO SYNTHESIZER & SPEECH
     ======================================================================== */
  class SoundFX {
    constructor() { this.on = true; this.ctx = null; }
    ensure() {
      if (!this.on) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    tone(f1, f2, dur, type = 'sine', vol = 0.14, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, t);
      if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + dur + 0.02);
    }
    coin() { this.tone(988, 988, 0.07, 'triangle', 0.14, 0); this.tone(1318, 1318, 0.17, 'triangle', 0.15, 0.06); }
    laser() { this.tone(760, 210, 0.22, 'sawtooth', 0.1); this.tone(1120, 440, 0.16, 'triangle', 0.08, 0.03); }
    rocket() { this.tone(140, 560, 0.34, 'sawtooth', 0.1); this.tone(240, 820, 0.28, 'triangle', 0.07, 0.05); }
    bike() { this.tone(1420, 1420, 0.12, 'sine', 0.14, 0); this.tone(1820, 1820, 0.16, 'sine', 0.14, 0.11); }
    splash() { this.tone(360, 140, 0.16, 'sine', 0.12, 0); this.tone(600, 260, 0.18, 'triangle', 0.1, 0.08); }
    pop() { this.tone(420, 680, 0.09, 'sine', 0.12); }
    dial() { this.tone(320, 540, 0.14, 'triangle', 0.11); }
    tame() { [523, 659, 784].forEach((f, i) => this.tone(f, f, 0.13, 'triangle', 0.13, i * 0.065)); }
    win() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.18, 'triangle', 0.15, i * 0.08)); }
    oops() { this.tone(310, 240, 0.17, 'sine', 0.11); }
  }
  const sfx = new SoundFX();

  function playSfxName(name) {
    if (name === 'rocket') sfx.rocket();
    else if (name === 'laser') sfx.laser();
    else if (name === 'bike') sfx.bike();
    else if (name === 'splash') sfx.splash();
    else if (name === 'coin') sfx.coin();
    else sfx.pop();
  }

  function speakID(text) {
    if (!sfx.on || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID'; u.rate = 0.96; u.pitch = 1.08;
      const v = window.speechSynthesis.getVoices().find((x) => x.lang && x.lang.toLowerCase().startsWith('id'));
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  const soundBtn = document.getElementById('sound-btn');
  const icoOn = document.getElementById('ico-sound-on');
  const icoOff = document.getElementById('ico-sound-off');
  soundBtn.addEventListener('click', () => {
    sfx.on = !sfx.on;
    soundBtn.classList.toggle('muted', !sfx.on);
    soundBtn.setAttribute('aria-pressed', String(sfx.on));
    icoOn.hidden = !sfx.on;
    icoOff.hidden = sfx.on;
    if (sfx.on) sfx.coin();
  });

  /* ========================================================================
     2. CONFETTI FX & COIN SYSTEM
     ======================================================================== */
  const canvas = document.getElementById('fx-canvas');
  const ctx2d = canvas.getContext('2d');
  let particles = [];
  let rafParticles = 0;

  function resizeFx() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resizeFx();
  window.addEventListener('resize', resizeFx, { passive: true });

  function burst(x, y, count = 24, palette = ['#FFB800', '#F43F30', '#0EA5E9', '#10B981', '#FFFFFF']) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const sp = 3 + Math.random() * 6.5;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.6,
        size: 4 + Math.random() * 5,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.28,
        life: 1,
        star: i % 3 === 0,
      });
    }
    if (!rafParticles) rafParticles = requestAnimationFrame(tickFx);
  }

  function tickFx() {
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.rot += p.vrot; p.life -= 0.023;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx2d.save();
      ctx2d.globalAlpha = p.life;
      ctx2d.translate(p.x, p.y);
      ctx2d.rotate(p.rot);
      ctx2d.fillStyle = p.color;
      if (p.star) {
        ctx2d.beginPath(); ctx2d.arc(0, 0, p.size * 0.55, 0, Math.PI * 2); ctx2d.fill();
      } else {
        ctx2d.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      }
      ctx2d.restore();
    }
    rafParticles = particles.length ? requestAnimationFrame(tickFx) : 0;
  }

  let coins = 0;
  const rewarded = new Set();
  const coinPill = document.getElementById('coin-pill');
  const coinCount = document.getElementById('coin-count');
  const toastEl = document.getElementById('coin-toast');
  const toastText = document.getElementById('coin-toast-text');
  let toastT = 0;

  function addCoins(amount, label, key, el) {
    if (key && rewarded.has(key)) return;
    if (key) rewarded.add(key);
    coins += amount;
    coinCount.textContent = String(coins);
    coinPill.classList.remove('pop');
    void coinPill.offsetWidth;
    coinPill.classList.add('pop');
    toastText.textContent = `+${amount} Koin · ${label}`;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2200);
    if (el) {
      const r = el.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 16);
    }
  }

  coinPill.addEventListener('click', () => {
    sfx.coin();
    toastText.textContent = coins ? `Total ${coins} Koin Pahlawan!` : 'Sentuh bos, dial, peta & kuis untuk Koin!';
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2200);
  });

  document.querySelectorAll('[data-wa-share]').forEach((a) => {
    a.href = waShareHref;
    a.addEventListener('click', () => {
      const r = a.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 22);
      addCoins(15, 'Makasih sudah bagikan ke WA!', 'wa-share');
    });
  });

  function centerInContainer(container, child) {
    if (!container || !child) return;
    const left = child.offsetLeft - (container.clientWidth - child.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }

  /* ========================================================================
     3. MORPHING SKEUOMORPHIC NAVBAR ON SCROLL (PALA Peel Effect!)
     ======================================================================== */
  const topbar = document.getElementById('topbar');
  function syncNavbar() {
    topbar.classList.toggle('scrolled', window.scrollY > 120);
  }
  window.addEventListener('scroll', syncNavbar, { passive: true });
  syncNavbar();

  /* ========================================================================
     4. SECTION 1: PALA-STYLE ORBITAL ARC DIAL HERO + BOSS BATTLE
     ======================================================================== */
  const ORBIT_MODES = [
    {
      word: 'SUPERGLEN',
      pill: '⚡ Sentuh Elang & Gorila atau putar dial!',
      headline: 'Main jadi pahlawan, <span>pulang bawa ilmu.</span>',
      sub: 'Game 3D seru & mendidik untuk anak 4+ tahun · Tanpa iklan · Langsung di browser HP.',
      dot: [122, 117],
      props: ['🏮', '⚡', '🪙', '✨'],
      thumb: './assets/hero-superglen.webp',
      mist: './assets/world-bukit.webp',
      battle: true,
      leftImg: './assets/enemy-elang.webp',
      rightImg: './assets/enemy-gorila.webp',
      leftTag: 'Elang Belang 😠',
      rightTag: 'Raja Gorila 😠',
    },
    {
      word: 'LAWAN BOS',
      pill: '🦍 Ketuk Raja Gorila & Elang Belang untuk Jinakkan!',
      headline: 'Jinakkan Gorila & Elang <span>jadi sahabat!</span>',
      sub: 'Tembakkan Sinar Kebaikan tanpa kekerasan — 8 bos seru siap diajak berteman.',
      dot: [236, 51],
      props: ['⚡', '🦍', '🦅', '💛'],
      thumb: './assets/enemy-gorila.webp',
      mist: './assets/world-alun.webp',
      battle: true,
      leftImg: './assets/enemy-elang.webp',
      rightImg: './assets/enemy-gorila.webp',
      leftTag: 'Elang Belang 😠',
      rightTag: 'Raja Gorila 😠',
    },
    {
      word: 'TERBANG',
      pill: '🚀 Roket Menyala · Jelajah Kota Botanica 3D!',
      headline: 'Terbang bebas <span>di langit Kota Botanica.</span>',
      sub: 'Keliling Gedung Barongsai, Pasar, Alun-Alun, sampai Sekolah berbendera Merah Putih.',
      dot: [364, 51],
      props: ['🚀', '☁️', '🏯', '🌟'],
      thumb: './assets/feat-fly.webp',
      mist: './assets/world-botanica.webp',
      battle: false,
      leftImg: './assets/enemy-elang.webp',
      rightImg: './assets/enemy-gorila.webp',
      leftTag: '',
      rightTag: '',
    },
    {
      word: 'AMAN & GRATIS',
      pill: '🛡️ 100% Aman & Gratis · Usia 4+ Tahun',
      headline: 'Seru buat anak, <span>tenang buat ortu.</span>',
      sub: 'Kuis suara berhitung, baca, Inggris & Mandarin bareng Nino & Aara — nol iklan!',
      dot: [478, 117],
      props: ['📚', '🔢', '🇬🇧', '🇨🇳'],
      thumb: './assets/char-nino.webp',
      mist: './assets/world-sekolah.webp',
      battle: false,
      leftImg: './assets/char-nino.webp',
      rightImg: './assets/char-aara.webp',
      leftTag: 'Nino · AI',
      rightTag: 'Aara · Sahabat',
    },
  ];

  const heroEl = document.getElementById('mulai');
  const heroMist = document.getElementById('hero-city-mist');
  const wordmarkEl = document.getElementById('orbital-wordmark');
  const actPill = document.getElementById('act-pill');
  const cinemaHeadline = document.getElementById('cinema-headline');
  const cinemaSub = document.getElementById('cinema-sub');
  const orbitDot = document.getElementById('orbit-dot');
  const orbitDotGlow = document.getElementById('orbit-dot-glow');
  const orbitTabs = document.querySelectorAll('.orbit-tab');
  const orbitalActors = document.getElementById('orbital-actors');
  const dialPrev = document.getElementById('dial-prev');
  const dialNext = document.getElementById('dial-next');
  const dialPrevImg = document.getElementById('dial-prev-img');
  const dialNextImg = document.getElementById('dial-next-img');
  const propEls = ['hp-tl', 'hp-tr', 'hp-bl', 'hp-br'].map((id) => document.getElementById(id));

  const pinnedGlen = document.getElementById('pinned-glen');
  const actorLeft = document.getElementById('actor-left');
  const actorRight = document.getElementById('actor-right');
  const actorLeftImg = document.getElementById('actor-left-img');
  const actorRightImg = document.getElementById('actor-right-img');
  const actorLeftTag = document.getElementById('actor-left-tag');
  const actorRightTag = document.getElementById('actor-right-tag');
  const cinemaBeam = document.getElementById('cinema-beam');

  let orbitIdx = 0;
  const heroTamed = { left: false, right: false };

  function setOrbitMode(idx, dir = 1, silent = false) {
    const nextIdx = (idx + ORBIT_MODES.length) % ORBIT_MODES.length;
    const m = ORBIT_MODES[nextIdx];
    orbitIdx = nextIdx;

    if (!silent) {
      orbitalActors.classList.add(dir >= 0 ? 'swing-next' : 'swing-prev');
      sfx.dial();
    }

    heroEl.classList.remove('theme-0', 'theme-1', 'theme-2', 'theme-3');
    heroEl.classList.add(`theme-${nextIdx}`);
    heroMist.style.backgroundImage = `url('${m.mist}')`;

    orbitDot.setAttribute('cx', String(m.dot[0]));
    orbitDot.setAttribute('cy', String(m.dot[1]));
    orbitDotGlow.setAttribute('cx', String(m.dot[0]));
    orbitDotGlow.setAttribute('cy', String(m.dot[1]));

    orbitTabs.forEach((t) => {
      const on = Number(t.dataset.mode) === nextIdx;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });

    const prevMode = ORBIT_MODES[(nextIdx - 1 + ORBIT_MODES.length) % ORBIT_MODES.length];
    const afterMode = ORBIT_MODES[(nextIdx + 1) % ORBIT_MODES.length];
    dialPrevImg.src = prevMode.thumb;
    dialNextImg.src = afterMode.thumb;

    propEls.forEach((el, i) => { el.textContent = m.props[i]; });

    setTimeout(() => {
      wordmarkEl.textContent = m.word;
      actPill.textContent = m.pill;
      cinemaHeadline.innerHTML = m.headline;
      cinemaSub.textContent = m.sub;

      actorLeftImg.src = m.leftImg;
      actorRightImg.src = m.rightImg;
      if (m.battle) {
        actorLeft.classList.toggle('happy', heroTamed.left);
        actorRight.classList.toggle('happy', heroTamed.right);
        actorLeftTag.textContent = heroTamed.left ? 'Elang Belang 😊💛' : m.leftTag;
        actorRightTag.textContent = heroTamed.right ? 'Raja Gorila 😊💛' : m.rightTag;
      } else {
        actorLeft.classList.remove('happy');
        actorRight.classList.remove('happy');
        actorLeftTag.textContent = m.leftTag;
        actorRightTag.textContent = m.rightTag;
      }
      orbitalActors.classList.remove('swing-next', 'swing-prev');
    }, silent ? 0 : 150);

    if (!silent) {
      if (nextIdx === 2) sfx.rocket();
      addCoins(5, `Mode ${m.word}`, `orb-${nextIdx}`);
    }
  }

  orbitTabs.forEach((t) => t.addEventListener('click', () => {
    const target = Number(t.dataset.mode);
    setOrbitMode(target, target >= orbitIdx ? 1 : -1, false);
  }));
  dialPrev.addEventListener('click', () => setOrbitMode(orbitIdx - 1, -1, false));
  dialNext.addEventListener('click', () => setOrbitMode(orbitIdx + 1, 1, false));

  // Swipe left/right on Hero orbital stage (iPhone friendly!)
  let touchStartX = 0;
  const orbitalStage = document.getElementById('orbital-stage');
  orbitalStage.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  orbitalStage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 54) setOrbitMode(orbitIdx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, false);
  }, { passive: true });

  // Touchable Hero Boss Battle (Elang Belang & Raja Gorila!)
  function zapHeroBoss(side) {
    const m = ORBIT_MODES[orbitIdx];
    if (!m.battle) {
      // In Flight or Learn mode, tapping Superglen fires joyful rocket/sparkle!
      pinnedGlen.classList.remove('zapping');
      void pinnedGlen.offsetWidth;
      pinnedGlen.classList.add('zapping');
      sfx.rocket();
      const r = pinnedGlen.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.4, 24);
      return;
    }

    if (heroTamed.left && heroTamed.right) {
      heroTamed.left = false;
      heroTamed.right = false;
      actorLeft.classList.remove('happy');
      actorRight.classList.remove('happy');
      actorLeftTag.textContent = 'Elang Belang 😠';
      actorRightTag.textContent = 'Raja Gorila 😠';
      actPill.textContent = '⚡ Elang & Gorila balik lagi! Sentuh untuk jinakkan!';
      sfx.pop();
      return;
    }

    const key = side || (!heroTamed.right ? 'right' : 'left');
    const el = key === 'left' ? actorLeft : actorRight;
    const tag = key === 'left' ? actorLeftTag : actorRightTag;

    pinnedGlen.classList.remove('zapping');
    cinemaBeam.classList.remove('fire-left', 'fire-right');
    void pinnedGlen.offsetWidth;
    pinnedGlen.classList.add('zapping');
    cinemaBeam.classList.add(key === 'left' ? 'fire-left' : 'fire-right');
    sfx.laser();

    el.classList.add('hit');
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.45, 24, ['#FFE156', '#38BDF8', '#34D399', '#FFFFFF']);

    setTimeout(() => {
      el.classList.remove('hit');
      heroTamed[key] = true;
      el.classList.add('happy');
      tag.textContent = key === 'left' ? 'Elang Belang 😊💛' : 'Raja Gorila 😊💛';
      sfx.tame();
      addCoins(15, key === 'left' ? 'Elang Belang Jinak!' : 'Raja Gorila Damai!', `act1-${key}`);
      if (heroTamed.left && heroTamed.right) {
        actPill.textContent = '💛 Elang & Gorila Damai! Putar dial lihat mode lain!';
        sfx.win();
        burst(window.innerWidth / 2, window.innerHeight * 0.42, 42);
      } else {
        actPill.textContent = key === 'left' ? '💛 Elang jinak! Sekarang sentuh Raja Gorila!' : '💛 Gorila damai! Sekarang sentuh Elang Belang!';
      }
    }, 220);
  }

  actorLeft.addEventListener('click', () => zapHeroBoss('left'));
  actorRight.addEventListener('click', () => zapHeroBoss('right'));
  pinnedGlen.addEventListener('click', () => zapHeroBoss());
  setOrbitMode(0, 1, true);

  /* ========================================================================
     5. SECTION 2: PALA-STYLE 5-STEP "BAGAIMANA SUPERGLEN LAHIR" STUDIO BOARD
     ======================================================================== */
  const METHOD_STEPS = [
    {
      title: '1. Mulai dari celotehan & imajinasi Glen',
      sub: 'Glen suka banget Barongsai & ngayal jadi pahlawan yang bisa terbang.',
      lead: 'Berawal dari celotehan Glen sebelum tidur yang ingin jadi pahlawan Barongsai — lalu Daddy wujudkan malam demi malam dibantu AI bersama keluarga.',
      sfx: 'pop',
    },
    {
      title: '2. Wujudkan imajinasi anak lewat AI',
      sub: 'Geser jari di foto di atas untuk melihat Glen berubah jadi Superglen 3D!',
      lead: 'Bukan programmer studio besar — lewat bantuan AI, ide liar anak umur 4 tahun bisa diwujudkan jadi karakter 3D yang benar-benar bisa ia mainkan.',
      sfx: 'coin',
    },
    {
      title: '3. Bangun Kota Botanica 3D yang akrab',
      sub: 'Gedung Barongsai Tua, Pasar, Alun-Alun, sampai Sekolah berbendera Merah Putih.',
      lead: 'Bukan latar asing, melainkan kota 3D hangat khas keseharian anak Indonesia — bisa dijelajahi bebas naik sepeda, skateboard, atau terbang pakai roket.',
      sfx: 'rocket',
    },
    {
      title: '4. Pertarungan seru melawan Elang & Gorila',
      sub: 'Tembakkan Sinar Kebaikan — monster usil dijinakkan jadi teman!',
      lead: 'Mainnya tetap seru dan menegangkan untuk anak, tapi 100% nol kekerasan. Raja Gorila, Elang Belang, dan 8 bos lainnya berubah jadi sahabat ceria.',
      sfx: 'laser',
    },
    {
      title: '5. Hiburan yang tetap membawa ilmu (4+)',
      sub: 'Kuis suara berhitung, baca, Inggris & Mandarin — tanpa iklan, tanpa Game Over.',
      lead: 'Sentuhan keluarga hadir di tengah petualangan: unsur belajar masuk alami lewat kuis suara bersama Nino & Aara. Dibuka gratis untuk semua anak Indonesia.',
      sfx: 'tame',
    },
  ];

  const mSteps = document.querySelectorAll('.m-step');
  const bLayers = document.querySelectorAll('.board-layer');
  const boardTitle = document.getElementById('board-title');
  const boardSub = document.getElementById('board-sub');
  const methodCopy = document.getElementById('method-step-copy');
  const stepPrev = document.getElementById('step-prev');
  const stepNext = document.getElementById('step-next');
  let methodIdx = 0;

  function setMethodStep(idx, withSound = true) {
    methodIdx = (idx + METHOD_STEPS.length) % METHOD_STEPS.length;
    const st = METHOD_STEPS[methodIdx];
    mSteps.forEach((btn, i) => {
      const on = i === methodIdx;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    bLayers.forEach((ly, i) => ly.classList.toggle('active', i === methodIdx));
    boardTitle.textContent = st.title;
    boardSub.textContent = st.sub;
    methodCopy.textContent = st.lead;
    stepNext.textContent = methodIdx === METHOD_STEPS.length - 1 ? 'Ulang ↻' : 'Lanjut ›';
    if (withSound) {
      playSfxName(st.sfx);
      addCoins(5, `Tahap ${methodIdx + 1}`, `mstep-${methodIdx}`);
    }
  }

  mSteps.forEach((btn) => btn.addEventListener('click', () => setMethodStep(Number(btn.dataset.step), true)));
  stepPrev.addEventListener('click', () => setMethodStep(methodIdx - 1, true));
  stepNext.addEventListener('click', () => setMethodStep(methodIdx + 1, true));

  // Interactive Liquid Spotlight inside Step 2 ("Proses AI")
  const liquidCard = document.getElementById('liquid-card');
  const liquidMask = document.getElementById('liquid-mask');
  const liquidRing = document.getElementById('liquid-ring');
  const liquidToggleBtn = document.getElementById('liquid-toggle-btn');
  let liquidFull = false;

  function moveSpotlight(clientX, clientY) {
    if (liquidFull) return;
    const r = liquidCard.getBoundingClientRect();
    const px = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
    const py = Math.max(8, Math.min(92, ((clientY - r.top) / r.height) * 100));
    liquidMask.style.setProperty('--mx', `${px.toFixed(1)}%`);
    liquidMask.style.setProperty('--my', `${py.toFixed(1)}%`);
    liquidMask.style.setProperty('--mr', '36%');
    liquidRing.style.setProperty('--mx', `${px.toFixed(1)}%`);
    liquidRing.style.setProperty('--my', `${py.toFixed(1)}%`);
    liquidRing.style.opacity = '1';
  }

  liquidCard.addEventListener('pointermove', (e) => {
    moveSpotlight(e.clientX, e.clientY);
    addCoins(10, 'Transformasi AI Glen → Superglen!', 'liquid-reveal');
  });
  liquidCard.addEventListener('pointerdown', (e) => {
    if (e.target === liquidToggleBtn) return;
    moveSpotlight(e.clientX, e.clientY);
    sfx.pop();
    addCoins(10, 'Transformasi AI Glen → Superglen!', 'liquid-reveal');
  });

  liquidToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    liquidFull = !liquidFull;
    liquidMask.style.setProperty('--mr', liquidFull ? '145%' : '28%');
    liquidRing.style.opacity = liquidFull ? '0' : '1';
    liquidToggleBtn.textContent = liquidFull ? 'Lihat Glen Asli' : 'Buka Penuh';
    sfx.tame();
    addCoins(10, 'Transformasi AI Glen → Superglen!', 'liquid-reveal', liquidToggleBtn);
  });

  // Glen dance video toggle
  const glenVideo = document.getElementById('glen-video');
  const videoFab = document.getElementById('video-fab');
  videoFab.addEventListener('click', () => {
    if (glenVideo.paused) { glenVideo.play().catch(() => {}); videoFab.textContent = '⏸'; }
    else { glenVideo.pause(); videoFab.textContent = '▶'; }
    sfx.pop();
  });

  /* ========================================================================
     6. SECTION 3: ILLUSTRATED SVG STORYBOOK MAP + 5 REAL CLOSE-UP 3D SHOTS
     ======================================================================== */
  const MAP_LOCS = [
    {
      badge: '🏯 Gedung Barongsai Tua',
      title: '🏯 Gedung Barongsai Tua',
      desc: 'Bangunan berkepala Barongsai ikonik di atas bukit pinus — tempat rahasia kostum super Glen & lab Nino!',
      img: './assets/world-bukit.webp',
      cam: 'rotateX(4deg) rotateY(-4deg) scale(1.04)',
      sfx: 'rocket',
    },
    {
      badge: '🕰️ Alun-Alun & Menara Jam',
      title: '🕰️ Alun-Alun & Menara Jam',
      desc: 'Pusat kota ceria dengan air mancur, koin melayang, serta gerbang balap Cheetah & Hiu Biru!',
      img: './assets/world-alun.webp',
      cam: 'rotateX(5deg) rotateY(4deg) scale(1.05)',
      sfx: 'coin',
    },
    {
      badge: '🍎 Pasar Botanica',
      title: '🍎 Pasar Botanica',
      desc: 'Deretan kios warna-warni, Vespa klasik, dan warga ramah — seru dijelajahi naik sepeda!',
      img: './assets/world-pasar.webp',
      cam: 'rotateX(4deg) rotateY(-5deg) scale(1.05)',
      sfx: 'bike',
    },
    {
      badge: '🏫 Sekolah Glen & Aara',
      title: '🏫 Sekolah Glen & Aara',
      desc: 'Sekolah ceria dengan bendera Merah Putih berkibar — titik awal petualangan Glen dan Aara!',
      img: './assets/world-sekolah.webp',
      cam: 'rotateX(5deg) rotateY(3deg) scale(1.05)',
      sfx: 'pop',
    },
    {
      badge: '🏮 Menara Lampion',
      title: '🏮 Menara Lampion & Bukit',
      desc: 'Sudut jalanan asri dengan sepeda terparkir dan Gedung Barongsai terlihat gagah di puncak bukit!',
      img: './assets/world-botanica.webp',
      cam: 'rotateX(4deg) rotateY(-3deg) scale(1.04)',
      sfx: 'rocket',
    },
  ];

  const mapCamera = document.getElementById('map3d-camera');
  const mapMainImg = document.getElementById('map-main-img');
  const mapLiveBadge = document.getElementById('map-live-badge');
  const mapLocTitle = document.getElementById('map-loc-title');
  const mapLocDesc = document.getElementById('map-loc-desc');
  const svgNodes = document.querySelectorAll('.svg-node');
  const svgLeaders = document.querySelectorAll('.svg-leader');
  const landmarkTiles = document.querySelectorAll('.l-tile');
  const landmarkTray = document.getElementById('map-pin-pills');

  function focusMapPin(idx) {
    const loc = MAP_LOCS[idx];
    mapCamera.style.transform = loc.cam;
    mapMainImg.style.opacity = '0.35';
    setTimeout(() => {
      mapMainImg.src = loc.img;
      mapMainImg.alt = loc.title;
      mapMainImg.style.opacity = '1';
    }, 110);
    mapLiveBadge.textContent = loc.badge;
    mapLocTitle.textContent = loc.title;
    mapLocDesc.textContent = loc.desc;

    svgNodes.forEach((n) => n.classList.toggle('active', Number(n.dataset.pin) === idx));
    svgLeaders.forEach((l) => l.classList.toggle('active', Number(l.dataset.leader) === idx));
    landmarkTiles.forEach((b) => {
      const on = Number(b.dataset.pin) === idx;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
      if (on) centerInContainer(landmarkTray, b);
    });
    playSfxName(loc.sfx);
    addCoins(5, loc.title, `map-${idx}`);
  }

  svgNodes.forEach((n) => n.addEventListener('click', () => focusMapPin(Number(n.dataset.pin))));
  landmarkTiles.forEach((b) => b.addEventListener('click', () => focusMapPin(Number(b.dataset.pin))));
  MAP_LOCS.forEach((l) => { const im = new Image(); im.src = l.img; });

  /* ========================================================================
     7. SECTION 3B: 3D CURVED PERSPECTIVE ACTION GALLERY
     ======================================================================== */
  const GALLERY_ITEMS = [
    { id: 'fly', pill: '🚀 Terbang', tag: 'Favorit Anak', title: 'Terbang dengan Roket', desc: 'Melesat tinggi di langit Kota Botanica!', img: './assets/feat-fly.webp', sfx: 'rocket', sfxTxt: '🔊 Roket' },
    { id: 'laser', pill: '⚡ Lawan Bos', tag: 'Seru & Aman', title: 'Lawan Gorila & Elang', desc: 'Jinakkan Raja Gorila, Elang Belang & 8 bos usil jadi sahabat!', img: './assets/feat-laser.webp', sfx: 'laser', sfxTxt: '🔊 Sinar' },
    { id: 'quiz', pill: '📚 Kuis Usia 4+', tag: 'Favorit Ortu', title: 'Belajar Sambil Main', desc: 'Berhitung, membaca, Inggris & Mandarin bersuara.', img: './assets/feat-quiz.webp', sfx: 'coin', sfxTxt: '🔊 Koin' },
    { id: 'bike', pill: '🚲 Sepeda', tag: 'Eksplorasi', title: 'Gowes Keliling Kota', desc: 'Ambil sepeda terparkir dan bunyikan belnya!', img: './assets/feat-bike.webp', sfx: 'bike', sfxTxt: '🔔 Kring!' },
    { id: 'skate', pill: '🛹 Skateboard', tag: 'Eksplorasi', title: 'Meluncur di Alun-Alun', desc: 'Koleksi koin emas sambil main papan luncur.', img: './assets/feat-skate.webp', sfx: 'pop', sfxTxt: '🔊 Meluncur' },
    { id: 'cheetah', pill: '🐆 Cheetah', tag: 'Part 2', p2: true, title: 'Lomba Lari Cheetah', desc: 'Adu cepat di Padang Savana melawan Cheetah!', img: './assets/feat-cheetah-race.webp', sfx: 'rocket', sfxTxt: '🔊 Cepat!' },
    { id: 'shark', pill: '🦈 Hiu Biru', tag: 'Part 2', p2: true, title: 'Balap Renang Hiu Biru', desc: 'Berenang seru di Pantai Botanica bersama Hiu Biru.', img: './assets/feat-shark-swim.webp', sfx: 'splash', sfxTxt: '🔊 Ombak' },
  ];

  const worldPills = document.getElementById('world-pills');
  const worldDeck = document.getElementById('world-deck');
  let galIdx = 0;

  function applyCurved3D() {
    if (reducedMotion.matches) return;
    const deckCenter = worldDeck.scrollLeft + worldDeck.clientWidth / 2;
    const cards = [...worldDeck.children];
    let best = 0, minDist = Infinity;
    cards.forEach((card, i) => {
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const offset = (cardCenter - deckCenter) / Math.max(240, card.clientWidth);
      const clamped = Math.max(-1.4, Math.min(1.4, offset));
      const rotY = -clamped * 20;
      const scale = 1 - Math.abs(clamped) * 0.1;
      const z = (1 - Math.abs(clamped)) * 24;
      card.style.transform = `perspective(900px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)}) translateZ(${z.toFixed(1)}px)`;
      if (Math.abs(cardCenter - deckCenter) < minDist) { minDist = Math.abs(cardCenter - deckCenter); best = i; }
    });
    if (best !== galIdx) {
      galIdx = best;
      [...worldPills.children].forEach((p, i) => p.classList.toggle('active', i === best));
      centerInContainer(worldPills, worldPills.children[best]);
    }
  }

  function jumpGallery(idx, withSound = true) {
    const i = Math.max(0, Math.min(GALLERY_ITEMS.length - 1, idx));
    galIdx = i;
    [...worldPills.children].forEach((p, k) => p.classList.toggle('active', k === i));
    centerInContainer(worldDeck, worldDeck.children[i]);
    centerInContainer(worldPills, worldPills.children[i]);
    if (withSound) {
      playSfxName(GALLERY_ITEMS[i].sfx);
      addCoins(5, GALLERY_ITEMS[i].title, `gal-${GALLERY_ITEMS[i].id}`);
    }
  }

  GALLERY_ITEMS.forEach((it, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `pill-tab${idx === 0 ? ' active' : ''}`;
    b.textContent = it.pill;
    b.addEventListener('click', () => jumpGallery(idx, true));
    worldPills.appendChild(b);

    const c = document.createElement('article');
    c.className = 'c3d-card';
    c.innerHTML = `
      <div class="c3d-card-img">
        <img src="${it.img}" alt="${it.title}">
        <span class="c3d-tag ${it.p2 ? 'p2' : ''}">${it.tag}</span>
        <button type="button" class="c3d-sfx">${it.sfxTxt}</button>
      </div>
      <div class="c3d-body">
        <h3>${it.title}</h3>
        <p>${it.desc}</p>
      </div>
    `;
    const sb = c.querySelector('.c3d-sfx');
    sb.addEventListener('click', (e) => {
      e.stopPropagation();
      playSfxName(it.sfx);
      const r = sb.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, 14);
      addCoins(5, it.title, `gsfx-${it.id}`);
    });
    c.addEventListener('click', () => jumpGallery(idx, true));
    worldDeck.appendChild(c);
  });

  worldDeck.addEventListener('scroll', () => requestAnimationFrame(applyCurved3D), { passive: true });
  requestAnimationFrame(applyCurved3D);

  /* ========================================================================
     8. SECTION 4: PLAYBOX — VOICE QUIZ (USIA 4+) & PHYSICS 8-BOS ARENA
     ======================================================================== */
  const modeTabs = document.querySelectorAll('.mode-tab');
  const panelQuiz = document.getElementById('panel-quiz');
  const panelBoss = document.getElementById('panel-boss');

  modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const m = tab.dataset.mode;
      modeTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });
      panelQuiz.hidden = m !== 'quiz';
      panelBoss.hidden = m !== 'boss';
      sfx.pop();
    });
  });

  const QUESTIONS = [
    { topic: 'Bahasa Inggris · 4+', emoji: '🐱', q: 'Apa bahasa Inggrisnya "kucing"?', speak: 'Apa bahasa Inggrisnya kucing?', opts: ['bird', 'cat', 'dog'], ans: 1, ok: 'Hebat! "Cat" artinya kucing!' },
    { topic: 'Berhitung · 4+', emoji: '🍎🍎 + 🍎', q: '2 apel ditambah 1 apel jadi berapa?', speak: 'Dua apel ditambah satu apel jadi berapa?', opts: ['2', '3', '4'], ans: 1, ok: 'Betul! 2 ditambah 1 sama dengan 3!' },
    { topic: 'Bahasa Mandarin · 4+', emoji: '👋', q: 'Apa arti "Nǐ hǎo" (你好)?', speak: 'Apa arti Ni hao dalam bahasa Mandarin?', opts: ['Halo', 'Tidur', 'Makan'], ans: 0, ok: 'Keren! Ni hao artinya Halo!' },
    { topic: 'Membaca · 4+', emoji: '🦁', q: 'Kata "BA-RONG-SAI" diawali huruf apa?', speak: 'Kata Barongsai diawali huruf apa?', opts: ['B', 'M', 'S'], ans: 0, ok: 'Pintar! Barongsai diawali huruf B!' },
  ];

  let qIdx = 0;
  let qLocked = false;
  const qDone = new Set();
  const qTopic = document.getElementById('q-topic');
  const qDots = document.getElementById('q-dots');
  const qEmoji = document.getElementById('q-emoji');
  const qText = document.getElementById('q-text');
  const qOpts = document.getElementById('q-opts');
  const qFb = document.getElementById('q-feedback');
  const qFbText = document.getElementById('q-feedback-text');
  const qNextBtn = document.getElementById('q-next-btn');
  const ninoBox = document.getElementById('nino-box');
  const ninoMsg = document.getElementById('nino-msg');
  const voiceBtn = document.getElementById('voice-btn');

  function renderQ() {
    const q = QUESTIONS[qIdx];
    qLocked = false;
    qTopic.textContent = q.topic;
    qEmoji.textContent = q.emoji;
    qText.textContent = q.q;
    qFb.hidden = true;
    ninoBox.classList.remove('happy');
    qDots.innerHTML = QUESTIONS.map((_, i) => `<span class="q-dot ${i === qIdx ? 'current' : qDone.has(i) ? 'done' : ''}"></span>`).join('');
    qOpts.innerHTML = '';
    q.opts.forEach((opt, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'q-opt';
      b.textContent = opt;
      b.addEventListener('click', () => answerQ(i, b));
      qOpts.appendChild(b);
    });
  }

  function answerQ(i, btn) {
    if (qLocked) return;
    const q = QUESTIONS[qIdx];
    if (i === q.ans) {
      qLocked = true;
      qDone.add(qIdx);
      btn.classList.add('correct');
      qFb.hidden = false;
      qFb.className = 'q-feedback ok';
      qFbText.textContent = `🎉 ${q.ok}`;
      ninoBox.classList.add('happy');
      ninoMsg.textContent = q.ok;
      sfx.win();
      addCoins(20, 'Kuis Benar!', `q-${qIdx}`, btn);
      qNextBtn.textContent = qIdx === QUESTIONS.length - 1 ? 'Main Ulang ↻' : 'Soal Berikutnya →';
    } else {
      btn.classList.add('wrong');
      qFb.hidden = false;
      qFb.className = 'q-feedback no';
      qFbText.textContent = '💛 Hampir tepat! Coba pilihan lain — di Superglen tidak ada Game Over.';
      ninoMsg.textContent = 'Santai, coba lagi ya! Kamu pasti bisa.';
      sfx.oops();
      setTimeout(() => btn.classList.remove('wrong'), 420);
    }
  }

  voiceBtn.addEventListener('click', () => {
    sfx.pop();
    speakID(QUESTIONS[qIdx].speak);
    ninoMsg.textContent = '🔊 Nino sedang membacakan soalnya untuk si kecil...';
  });
  qNextBtn.addEventListener('click', () => { qIdx = (qIdx + 1) % QUESTIONS.length; sfx.pop(); renderQ(); });
  renderQ();

  // Physics Impulse 8-Boss Arena
  const BOSSES = [
    { id: 'gorila', name: 'Raja Gorila', part: 'Part 1', img: './assets/enemy-gorila.webp', bad: 'Terlalu heboh', good: 'Suka joget bareng!' },
    { id: 'elang', name: 'Elang Belang', part: 'Part 1', img: './assets/enemy-elang.webp', bad: 'Sayap es & api', good: 'Teman terbang!' },
    { id: 'curut', name: 'Curut Cemberut', part: 'Part 1', img: './assets/enemy-curut.webp', bad: 'Suka cemberut', good: 'Jadi suka senyum!' },
    { id: 'ular', name: 'Ular Melar', part: 'Part 1', img: './assets/enemy-ular.webp', bad: 'Halangi jalan', good: 'Penjaga taman!' },
    { id: 'tikus', name: 'Tikus Rakus', part: 'Part 1', img: './assets/enemy-tikus.webp', bad: 'Ambil buah pasar', good: 'Suka berbagi!' },
    { id: 'jerapah', name: 'Jerapah Tinggi', part: 'Part 2', img: './assets/enemy-jerapah.webp', bad: 'Suka melamun', good: 'Penunjuk arah!' },
    { id: 'cheetah', name: 'Cheetah Cepat', part: 'Part 2', img: './assets/enemy-cheetah.webp', bad: 'Tantang lari', good: 'Sahabat olahraga!' },
    { id: 'hiu', name: 'Hiu Biru', part: 'Part 2', img: './assets/enemy-hiu.webp', bad: 'Bikin ombak', good: 'Pemandu pantai!' },
  ];

  const bossGrid = document.getElementById('boss-grid');
  const bossCounter = document.getElementById('boss-counter');
  const peaceBarFill = document.getElementById('peace-bar-fill');
  const bossSet = new Set();
  const springStates = new Map();
  let springRaf = 0;

  function stepSprings() {
    let active = false;
    springStates.forEach((st, el) => {
      st.vy += (0 - st.y) * 0.22; st.vy *= 0.72; st.y += st.vy;
      st.vr += (0 - st.r) * 0.20; st.vr *= 0.74; st.r += st.vr;
      st.vs += (1 - st.s) * 0.24; st.vs *= 0.72; st.s += st.vs;
      if (Math.abs(st.y) > 0.1 || Math.abs(st.vy) > 0.1 || Math.abs(st.r) > 0.1 || Math.abs(st.s - 1) > 0.005) {
        el.style.transform = `translate3d(0, ${st.y.toFixed(1)}px, 0) rotate(${st.r.toFixed(1)}deg) scale(${st.s.toFixed(3)})`;
        active = true;
      } else {
        el.style.transform = '';
        springStates.delete(el);
      }
    });
    springRaf = active ? requestAnimationFrame(stepSprings) : 0;
  }

  function kickPhysics(el) {
    if (reducedMotion.matches) return;
    springStates.set(el, { y: -6, vy: -9.5, r: 0, vr: (Math.random() > 0.5 ? 1 : -1) * 14, s: 1.14, vs: -0.05 });
    if (!springRaf) springRaf = requestAnimationFrame(stepSprings);
  }

  BOSSES.forEach((b) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'boss-card';
    card.innerHTML = `
      <span class="boss-part">${b.part}</span>
      <div class="boss-img"><img src="${b.img}" alt="${b.name}"></div>
      <h4>${b.name}</h4>
      <p>${b.bad}</p>
      <span class="tame-chip">✨ Jinakkan</span>
    `;
    const imgEl = card.querySelector('img');
    card.addEventListener('click', () => {
      const desc = card.querySelector('p');
      const chip = card.querySelector('.tame-chip');
      kickPhysics(imgEl);
      if (bossSet.has(b.id)) {
        bossSet.delete(b.id);
        card.classList.remove('tamed');
        desc.textContent = b.bad;
        chip.textContent = '✨ Jinakkan';
        sfx.pop();
      } else {
        bossSet.add(b.id);
        card.classList.add('tamed');
        desc.textContent = b.good;
        chip.textContent = '💛 Sahabat!';
        sfx.tame();
        const r = card.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 18, ['#FFE156', '#34D399', '#38BDF8', '#FFFFFF']);
        addCoins(10, `${b.name} Damai!`, `boss-${b.id}`);
        if (bossSet.size === BOSSES.length) {
          sfx.win();
          burst(window.innerWidth / 2, window.innerHeight * 0.45, 50);
          addCoins(30, 'Semua Bos Damai!', 'boss-all');
        }
      }
      bossCounter.textContent = bossSet.size === BOSSES.length
        ? '🎉 8 / 8 Semua Bos Jadi Sahabat Superglen!'
        : `${bossSet.size} / ${BOSSES.length} Dijinakkan · Fisika memantul`;
      peaceBarFill.style.width = `${(bossSet.size / BOSSES.length) * 100}%`;
    });
    bossGrid.appendChild(card);
  });

  /* ========================================================================
     9. SECTION 5: PALA-STYLE (- 1 +) TRAKTIR CART + LIVE STACKING KRAFT BOXES
     ======================================================================== */
  const CART_META = {
    es: { emo: '🍦', label: 'Es Krim Glen', price: 15000 },
    kopi: { emo: '☕', label: 'Kopi Daddy', price: 35000 },
    kuis: { emo: '🎙️', label: 'Suara & Kuis', price: 75000 },
    chapter: { emo: '🏰', label: 'Chapter Baru', price: 150000 },
  };
  const cartQty = { es: 0, kopi: 1, kuis: 0, chapter: 0 };
  let customAmt = 0;

  const cartRows = document.querySelectorAll('.cart-row');
  const cartSubCount = document.getElementById('cart-sub-count');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const navCartBadge = document.getElementById('nav-cart-badge');
  const customBox = document.getElementById('custom-amt-box');
  const customInput = document.getElementById('custom-amt-input');
  const traktirCta = document.getElementById('traktir-main-cta');
  const plaqueTier = document.getElementById('plaque-tier');
  const kraftStack = document.getElementById('kraft-stack');
  const boxTreatsFloat = document.getElementById('box-treats-float');
  const boxCaption = document.getElementById('box-caption');

  function renderCart(withAnim = false) {
    let totalItems = 0;
    let totalRp = 0;
    const chips = [];

    Object.keys(CART_META).forEach((key) => {
      const q = cartQty[key];
      totalItems += q;
      totalRp += q * CART_META[key].price;
      const qtyEl = document.querySelector(`[data-qty="${key}"]`);
      const rowEl = document.querySelector(`.cart-row[data-key="${key}"]`);
      if (qtyEl) qtyEl.textContent = String(q);
      if (rowEl) rowEl.classList.toggle('active', q > 0);
      if (q > 0) chips.push(`<span class="bt-chip">${CART_META[key].emo} ×${q}</span>`);
    });

    const finalRp = customAmt > 0 ? totalRp + customAmt : totalRp;
    const displayRp = finalRp > 0 ? finalRp : 15000;
    const badgeCount = totalItems + (customAmt > 0 ? 1 : 0);

    navCartBadge.textContent = String(badgeCount);
    cartSubCount.textContent = badgeCount
      ? `${badgeCount} paket kebaikan dipilih`
      : 'Pilih item atau tulis nominal bebas';
    cartSubtotalEl.textContent = formatRp(displayRp);
    traktirCta.textContent = `♥ Traktir Daddy & Superglen (${formatRp(displayRp)}) ›`;

    let tier = 'Pendukung Es Krim Glen';
    if (displayRp >= 250000) tier = '👑 Pahlawan Utama Botanica';
    else if (displayRp >= 150000) tier = '🏰 Sponsor Chapter Baru';
    else if (displayRp >= 75000) tier = '🎙️ Sponsor Suara & Kuis';
    else if (displayRp >= 35000) tier = '☕ Pendukung Kopi Daddy';
    plaqueTier.textContent = tier;

    if (customAmt > 0) chips.push(`<span class="bt-chip">💎 +${formatRp(customAmt)}</span>`);
    boxTreatsFloat.innerHTML = chips.length ? chips.join('') : '<span class="bt-chip">💛 Pilih traktiranmu</span>';

    // Physically stack kraft boxes (1 to 5 visible stacked boxes!)
    const boxCount = Math.max(1, Math.min(5, badgeCount || 1));
    const currentBoxes = kraftStack.children.length;
    if (currentBoxes !== boxCount || withAnim) {
      kraftStack.innerHTML = '';
      for (let i = 0; i < boxCount; i++) {
        const rot = (i % 2 === 0 ? -1.4 : 1.5) * (1 + i * 0.25);
        const box = document.createElement('div');
        box.className = 'kraft-box';
        box.style.setProperty('--rot', `${rot.toFixed(1)}deg`);
        box.innerHTML = `
          <div class="kraft-lid">
            <span class="kraft-logo">🦁 SUPERGLEN</span>
            <span class="kraft-seal">${i === boxCount - 1 ? '100% GRATIS' : 'PAKET #' + (i + 1)}</span>
          </div>
          <div class="kraft-side">TRAKTIRAN KEBAIKAN · DADDY &amp; GLEN</div>
        `;
        kraftStack.appendChild(box);
      }
    }
    boxCaption.textContent = badgeCount > 5
      ? `🎉 ${badgeCount} paket traktiran siap dikirim untuk Daddy & Glen!`
      : `${Math.max(1, badgeCount)} kotak traktiran siap dikirim untuk Daddy & Glen!`;
  }

  cartRows.forEach((row) => {
    const key = row.dataset.key;
    row.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'plus') {
          cartQty[key] = Math.min(20, cartQty[key] + 1);
          sfx.coin();
          const r = btn.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top, 10, ['#FFE156', '#FFFFFF', '#F43F30']);
        } else {
          cartQty[key] = Math.max(0, cartQty[key] - 1);
          sfx.pop();
        }
        renderCart(true);
      });
    });
  });

  customInput.addEventListener('input', () => {
    const digits = customInput.value.replace(/\D/g, '');
    customAmt = digits ? Number(digits) : 0;
    customInput.value = digits ? Number(digits).toLocaleString('id-ID') : '';
    customBox.classList.toggle('active', customAmt > 0);
    renderCart(false);
  });

  // Early Traktir quick-add buttons in Section 2
  document.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.quickAdd;
      if (cartQty[key] !== undefined) {
        cartQty[key] = Math.min(20, cartQty[key] + 1);
        renderCart(true);
        sfx.coin();
        const r = btn.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top, 16);
      }
      document.getElementById('traktir').scrollIntoView({ behavior: 'smooth' });
    });
  });

  renderCart(false);

  // Live Hero Wall
  const HERO_NAMES = [
    '★ Mama Rafa (Jakarta)', '★ Papah Kenzo (Surabaya)', '★ Bunda Aisyah (Bandung)',
    '★ Om Budi (Semarang)', '★ Keluarga Nara (Yogyakarta)', '★ Mama Chloe (Medan)',
    '★ Ayah Arka (Bekasi)', '★ Tante Siska (Bali)',
  ];
  const wallInput = document.getElementById('wall-name-input');
  const wallApplyBtn = document.getElementById('wall-apply-btn');
  const plaqueName = document.getElementById('plaque-name');
  const wallTrack = document.getElementById('wall-track');

  function renderWall(custom) {
    const list = custom ? [`★ ${custom} (Baru!)`, ...HERO_NAMES] : [...HERO_NAMES];
    const html = list.map((n, i) => `<span class="wall-item${custom && i === 0 ? ' user-star' : ''}">${n}</span>`).join('');
    wallTrack.innerHTML = html + html;
  }
  renderWall('');

  function applyWall() {
    const v = wallInput.value.trim();
    if (!v) return;
    plaqueName.textContent = v;
    renderWall(v);
    sfx.win();
    addCoins(15, `Nama ${v} terpasang!`, 'wall-name', wallApplyBtn);
  }
  wallApplyBtn.addEventListener('click', applyWall);
  wallInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyWall(); });

  /* ========================================================================
     10. SCROLL REVEAL OBSERVER
     ======================================================================== */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.02, rootMargin: '0px 0px 90px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
})();
