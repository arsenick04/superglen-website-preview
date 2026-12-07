/* ==========================================================================
   SUPERGLEN — Full-Page Multi-Section Parallax & Interactive Arcade Engine
   Zero dependencies · 60fps Lerp Parallax · Web Audio SFX · Speech Synthesis
   ========================================================================== */

(() => {
  'use strict';

  /**
   * PENGATURAN TAUTAN UTAMA (Silakan ubah sesuai akun asli Daddy & Glen)
   */
  const SUPERGLEN_CONFIG = {
    playUrl: 'https://main.superglen.id',
    saweriaUrl: 'https://saweria.co/superglen',
    socials: {
      tiktok: 'https://www.tiktok.com',
      instagram: 'https://www.instagram.com',
      threads: 'https://www.threads.net',
      x: 'https://x.com',
    },
  };

  document.querySelectorAll('[data-play-link]').forEach((a) => { a.href = SUPERGLEN_CONFIG.playUrl; });
  document.querySelectorAll('[data-saweria-link]').forEach((a) => { a.href = SUPERGLEN_CONFIG.saweriaUrl; });
  document.querySelectorAll('[data-social]').forEach((a) => {
    const key = a.dataset.social;
    if (SUPERGLEN_CONFIG.socials[key]) a.href = SUPERGLEN_CONFIG.socials[key];
  });

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ========================================================================
     1. WEB AUDIO SYNTHESIZER (Kid-Friendly Tactile Sound Effects)
     ======================================================================== */
  class SoundEngine {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tone(freq, duration, type = 'sine', volume = 0.11, startOffset = 0, endFreq = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playPop() { this.tone(440, 0.08, 'triangle', 0.1, 0, 700); }
    playCoin() {
      this.tone(987.77, 0.09, 'sine', 0.11, 0);
      this.tone(1318.51, 0.2, 'sine', 0.12, 0.075);
    }
    playRocket() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.tone(160, 0.5, 'sawtooth', 0.065, 0, 760);
      this.tone(320, 0.42, 'triangle', 0.08, 0.05, 1020);
      const bufferSize = Math.floor(ctx.sampleRate * 0.4);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(520, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2200, ctx.currentTime + 0.4);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    }
    playBikeBell() {
      this.tone(1568, 0.13, 'sine', 0.11, 0);
      this.tone(2093, 0.13, 'sine', 0.07, 0.02);
      this.tone(1568, 0.17, 'sine', 0.11, 0.15);
      this.tone(2093, 0.18, 'sine', 0.07, 0.17);
    }
    playLaser() {
      this.tone(1120, 0.18, 'sawtooth', 0.06, 0, 260);
      this.tone(860, 0.16, 'triangle', 0.07, 0.04, 340);
    }
    playSplash() {
      this.tone(340, 0.12, 'sine', 0.09, 0, 620);
      this.tone(520, 0.14, 'sine', 0.08, 0.09, 880);
    }
    playTameSparkle() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => this.tone(n, 0.17, 'triangle', 0.1, idx * 0.055));
    }
    playVictory() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, idx) => this.tone(n, 0.25, 'triangle', 0.12, idx * 0.08));
    }
    playGentleRetry() {
      this.tone(330, 0.12, 'sine', 0.08, 0, 290);
      this.tone(290, 0.14, 'sine', 0.08, 0.1, 260);
    }
  }

  const sfx = new SoundEngine();

  function speakIndonesian(text) {
    if (!sfx.enabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'id-ID';
      utter.rate = 0.96;
      utter.pitch = 1.1;
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('id'));
      if (idVoice) utter.voice = idVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  const soundToggle = document.getElementById('sound-toggle');
  const soundIconOn = document.getElementById('sound-icon-on');
  const soundIconOff = document.getElementById('sound-icon-off');

  soundToggle.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    soundToggle.setAttribute('aria-pressed', String(sfx.enabled));
    soundIconOn.hidden = !sfx.enabled;
    soundIconOff.hidden = sfx.enabled;
    if (sfx.enabled) sfx.playCoin();
    else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  });

  /* ========================================================================
     2. CONFETTI & SPARKLE CANVAS ENGINE (0% Idle CPU)
     ======================================================================== */
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  let particles = [];
  let fxRaf = 0;

  function resizeFx() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  resizeFx();
  window.addEventListener('resize', resizeFx, { passive: true });

  function spawnBurst(x, y, count = 22, palette = ['#FFC93C', '#D41E24', '#43AF56', '#32A8FF', '#FFFFFF']) {
    if (prefersReducedMotion.matches) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 2.8 + Math.random() * 6.2;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        size: 5 + Math.random() * 5.5,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1,
        shape: i % 3 === 0 ? 'circle' : 'rect',
      });
    }
    if (!fxRaf) fxRaf = requestAnimationFrame(tickFx);
  }

  function tickFx() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.985;
      p.rot += p.vrot;
      p.life -= 0.02;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.color;
      if (p.shape === 'circle') {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        fxCtx.fill();
      } else {
        fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      }
      fxCtx.restore();
    }
    fxRaf = particles.length > 0 ? requestAnimationFrame(tickFx) : 0;
  }

  /* ========================================================================
     3. HERO COIN HUD SYSTEM
     ======================================================================== */
  let coins = 0;
  let toastTimer = 0;
  const rewardedKeys = new Set();
  const coinCountEl = document.getElementById('coin-count');
  const coinHudBtn = document.getElementById('coin-hud-btn');
  const coinToast = document.getElementById('coin-toast');
  const coinToastText = document.getElementById('coin-toast-text');

  function awardCoins(amount, label, uniqueKey = null, originEl = null) {
    if (uniqueKey && rewardedKeys.has(uniqueKey)) return;
    if (uniqueKey) rewardedKeys.add(uniqueKey);
    coins += amount;
    coinCountEl.textContent = String(coins);
    coinHudBtn.classList.remove('bump');
    void coinHudBtn.offsetWidth;
    coinHudBtn.classList.add('bump');

    coinToastText.textContent = `+${amount} Koin · ${label}`;
    coinToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => coinToast.classList.remove('show'), 2200);

    if (originEl) {
      const r = originEl.getBoundingClientRect();
      spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 16, ['#FFC93C', '#FFE694', '#D41E24']);
    }
  }

  coinHudBtn.addEventListener('click', () => {
    sfx.playCoin();
    const r = coinHudBtn.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.bottom, 14, ['#FFC93C', '#FFE694']);
    coinToastText.textContent = coins === 0
      ? 'Ketuk Superglen, kartu, kuis & musuh untuk kumpulkan Koin!'
      : `Keren! Kamu sudah kumpulkan ${coins} Koin Pahlawan!`;
    coinToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => coinToast.classList.remove('show'), 2400);
  });

  /* ========================================================================
     4. FULL-PAGE MULTI-SECTION PARALLAX ENGINE (EVERY SECTION MOVES!)
     ======================================================================== */
  const heroEl = document.getElementById('mulai');
  const saweriaEl = document.getElementById('dukung');
  const scrollRailFill = document.getElementById('scroll-rail-fill');
  const floatingDock = document.getElementById('floating-dock');
  const dockCloseBtn = document.getElementById('dock-close');
  let dockDismissed = false;

  dockCloseBtn.addEventListener('click', () => {
    dockDismissed = true;
    floatingDock.classList.remove('visible');
    sfx.playPop();
  });

  // Populate Starfield in Section 6B & Floating Hearts in Section 8
  const starfield = document.getElementById('starfield');
  for (let i = 0; i < 40; i++) {
    const dot = document.createElement('span');
    dot.className = 'star-dot';
    const size = 2.5 + (i % 4) * 1.25;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${(i * 29) % 97}%`;
    dot.style.top = `${(i * 41) % 94}%`;
    dot.style.animationDelay = `${(i * 0.35) % 3}s`;
    if (i % 3 === 0) dot.style.background = '#FFFFFF';
    starfield.appendChild(dot);
  }

  const heartsBg = document.getElementById('saweria-hearts-bg');
  for (let i = 0; i < 14; i++) {
    const h = document.createElement('span');
    h.className = 'bg-heart';
    h.textContent = i % 2 === 0 ? '♥' : '★';
    h.style.left = `${(i * 19 + 4) % 94}%`;
    h.style.top = `${(i * 27 + 6) % 90}%`;
    h.style.fontSize = `${20 + (i % 4) * 8}px`;
    heartsBg.appendChild(h);
  }

  const heroParallaxNodes = [...heroEl.querySelectorAll('[data-px], [data-scroll-y]')];
  const scrollYNodes = [...document.querySelectorAll('section:not(#mulai) [data-scroll-y]')];
  const scrollXNodes = [...document.querySelectorAll('[data-scroll-x]')];
  const desktopParallaxNodes = [...document.querySelectorAll('[data-desktop-parallax]')];

  let targetMx = 0;
  let targetMy = 0;
  let currentMx = 0;
  let currentMy = 0;
  let smoothScroll = window.scrollY || 0;

  heroEl.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion.matches) return;
    const r = heroEl.getBoundingClientRect();
    targetMx = ((e.clientX - r.left) / r.width) * 2 - 1;
    targetMy = ((e.clientY - r.top) / r.height) * 2 - 1;
  });

  heroEl.addEventListener('pointerleave', () => { targetMx = 0; targetMy = 0; });

  window.addEventListener('deviceorientation', (e) => {
    if (prefersReducedMotion.matches || e.gamma === null || e.beta === null) return;
    targetMx = Math.max(-1, Math.min(1, e.gamma / 28));
    targetMy = Math.max(-1, Math.min(1, (e.beta - 45) / 32));
  }, { passive: true });

  function animateParallax() {
    const scrollY = window.scrollY || 0;
    const vh = window.innerHeight || 800;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    // Top scroll rail
    scrollRailFill.style.width = `${Math.min(100, (scrollY / maxScroll) * 100).toFixed(2)}%`;

    // Smart Dock visibility: hide while inside Hero, Saweria section, or Footer so ZERO overlap!
    const heroRect = heroEl.getBoundingClientRect();
    const saweriaRect = saweriaEl.getBoundingClientRect();
    const inHero = heroRect.bottom > vh * 0.45;
    const inSaweria = saweriaRect.top < vh * 0.85 && saweriaRect.bottom > vh * 0.15;
    const nearBottom = scrollY > maxScroll - 160;
    floatingDock.classList.toggle('visible', !dockDismissed && !inHero && !inSaweria && !nearBottom);

    if (!prefersReducedMotion.matches) {
      currentMx += (targetMx - currentMx) * 0.085;
      currentMy += (targetMy - currentMy) * 0.085;
      smoothScroll += (scrollY - smoothScroll) * 0.18;

      // 1. Hero multi-layer parallax (pointer + gyro + scroll)
      if (heroRect.bottom > -120) {
        const clamped = Math.max(0, Math.min(smoothScroll, 900));
        for (const el of heroParallaxNodes) {
          const px = Number(el.dataset.px || 0);
          const py = Number(el.dataset.py || 0);
          const sy = Number(el.dataset.scrollY || 0);
          const tx = currentMx * px;
          const ty = currentMy * py + clamped * sy;
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        }
      }

      // 2. Vertical parallax across Story, Trust, Quiz, Taming Moon/Stars, and Saweria Hearts!
      for (const el of scrollYNodes) {
        const parent = el.closest('section') || el.parentElement;
        const r = parent.getBoundingClientRect();
        if (r.bottom > -80 && r.top < vh + 80) {
          const speed = Number(el.dataset.scrollY || 0);
          const centerDelta = (r.top + r.height * 0.5) - vh * 0.5;
          const ty = centerDelta * speed;
          el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        }
      }

      // 3. Horizontal kinetic scroll-linked tracks & giant typography!
      for (const el of scrollXNodes) {
        const parent = el.parentElement;
        const r = parent.getBoundingClientRect();
        if (r.bottom > -80 && r.top < vh + 80) {
          const speed = Number(el.dataset.scrollX || 0);
          const progress = vh - r.top;
          const tx = progress * speed;
          el.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
        }
      }

      // 4. Desktop-only staggered Polaroid parallax (keeps mobile swipe deck crisp & straight)
      const isDesktop = window.innerWidth > 640;
      for (const el of desktopParallaxNodes) {
        if (!isDesktop) {
          if (el.style.transform) el.style.transform = '';
          continue;
        }
        const parent = el.closest('section');
        const r = parent.getBoundingClientRect();
        if (r.bottom > -80 && r.top < vh + 80) {
          const speed = Number(el.dataset.desktopParallax || 0);
          const delta = (r.top + r.height * 0.5) - vh * 0.5;
          el.style.transform = `translate3d(0, ${(delta * speed).toFixed(1)}px, 0)`;
        }
      }
    }

    requestAnimationFrame(animateParallax);
  }
  requestAnimationFrame(animateParallax);

  // Fast Scroll Reveal Observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.03, rootMargin: '0px 0px 90px 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  /* ========================================================================
     5. INTERACTIVE HERO STAGE
     ======================================================================== */
  const stageGlen = document.getElementById('stage-glen');
  const stageNino = document.getElementById('stage-nino');
  const stageAara = document.getElementById('stage-aara');
  const rocketBtn = document.getElementById('rocket-btn');
  const stageBubble = document.getElementById('stage-bubble');

  function setStageBubble(text) {
    stageBubble.textContent = text;
    stageBubble.classList.remove('pop');
    void stageBubble.offsetWidth;
    stageBubble.classList.add('pop');
  }

  function launchRocket() {
    if (stageGlen.classList.contains('launching')) return;
    stageGlen.classList.add('launching');
    sfx.playRocket();
    setStageBubble('WUUUSH! Ayo terbang keliling Kota Botanica! 🚀');
    const r = stageGlen.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.bottom - 40, 26, ['#FFC93C', '#FF6B00', '#FFF7B2', '#D41E24']);
    awardCoins(15, 'Roket Superglen Menyala!', 'rocket-first', rocketBtn);
    setTimeout(() => stageGlen.classList.remove('launching'), 1220);
  }

  rocketBtn.addEventListener('click', launchRocket);
  stageGlen.addEventListener('click', launchRocket);
  stageNino.addEventListener('click', () => {
    sfx.playPop();
    setStageBubble('Nino: “Halo! Siap pecahkan kuis seru bareng aku?” 💙');
    awardCoins(5, 'Menyapa Nino', 'greet-nino', stageNino);
  });
  stageAara.addEventListener('click', () => {
    sfx.playPop();
    setStageBubble('Aara: “Ayo cari jejak Tikus Rakus di Pasar!” ⭐');
    awardCoins(5, 'Menyapa Aara', 'greet-aara', stageAara);
  });

  /* ========================================================================
     6. SECTION 2: INTERACTIVE STORY BEATS & GLEN VIDEO PLAYER
     ======================================================================== */
  const STORY_BEATS = [
    'Saya bukan programmer. Tapi saya ingin Glen tumbuh dengan satu keyakinan: <strong>imajinasi anak itu berharga dan layak diwujudkan.</strong> Jadi malam demi malam setelah Glen tidur, saya belajar membangun dunianya pelan-pelan dibantu AI.',
    'Setiap pagi, Glen langsung jadi penguji pertamanya. Ia memilih warna kostum, kasih ide bos yang lucu, sampai menari-nari pakai kostum barongsai di depan TV setiap kali Superglen terbang!',
    'Melihat tawa Glen, semua rasa lelah langsung hilang. Sekarang Superglen kami bagikan <strong>gratis dan tanpa iklan</strong> supaya anak-anak Indonesia lain juga bisa ikut bermain sambil belajar.',
  ];

  const beatBtns = document.querySelectorAll('.beat-btn');
  const beatPanel = document.getElementById('story-beat-panel');

  beatBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.beat);
      beatBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      beatPanel.innerHTML = STORY_BEATS[idx];
      sfx.playPop();
      awardCoins(5, `Membaca Babak ${idx + 1}`, `story-beat-${idx}`, btn);
    });
  });

  const glenVideo = document.getElementById('glen-video');
  const videoToggleBtn = document.getElementById('video-toggle-btn');
  if (glenVideo && videoToggleBtn) {
    videoToggleBtn.addEventListener('click', () => {
      if (glenVideo.paused) {
        glenVideo.play().catch(() => {});
        videoToggleBtn.textContent = '⏸';
      } else {
        glenVideo.pause();
        videoToggleBtn.textContent = '▶';
      }
      sfx.playPop();
    });
  }

  /* ========================================================================
     7. SECTION 3: INTERACTIVE TAP-TO-VERIFY FATHER'S RULES
     ======================================================================== */
  document.querySelectorAll('[data-rule]').forEach((card, idx) => {
    const proof = card.querySelector('.rule-proof');
    const badge = card.querySelector('.rule-tap-badge');
    card.addEventListener('click', () => {
      const open = proof.hidden;
      proof.hidden = !open;
      card.classList.toggle('expanded', open);
      badge.textContent = open ? 'Tutup' : 'Ketuk info';
      sfx.playPop();
      if (open) awardCoins(5, 'Cek Aturan Ayah', `rule-${idx}`, card);
    });
  });

  /* ========================================================================
     8. SECTION 4: COMPACT SWIPEABLE BOTANICA DECK + JUMP PILLS + COSTUMES
     Zero scrolling back up — tapping a pill slides the card RIGHT HERE!
     ======================================================================== */
  const FEATURES = [
    {
      id: 'fly', pill: '🚀 Terbang', badge: 'Favorit Anak',
      title: 'Terbang dengan Roket',
      desc: 'Nyalakan roket dan melesat di atas Kota Botanica! Momen yang selalu bikin anak bersorak kegirangan.',
      img: './assets/feat-fly.webp', alt: 'Superglen terbang dengan roket di atas Kota Botanica',
      sfxLabel: '🔊 Roket!', sfxType: 'rocket',
    },
    {
      id: 'quiz', pill: '📚 Kuis Suara', badge: 'Favorit Orang Tua',
      title: 'Belajar Tanpa Terasa Dipaksa',
      desc: 'Kuis berhitung, membaca, Inggris & Mandarin muncul di tengah misi lengkap dibacakan dengan suara.',
      img: './assets/feat-quiz.webp', alt: 'Kuis bahasa Inggris di dalam game Superglen',
      sfxLabel: '🔊 Koin Benar!', sfxType: 'coin',
    },
    {
      id: 'laser', pill: '✨ Jinakkan', badge: 'Tanpa Kekerasan',
      title: 'Jinakkan Musuh Jadi Teman',
      desc: 'Hadapi Elang Belang dan bos usil lainnya pakai sinar kebaikan. Nol darah, nol kekerasan!',
      img: './assets/feat-laser.webp', alt: 'Superglen menjinakkan Elang Belang',
      sfxLabel: '🔊 Sinar!', sfxType: 'laser',
    },
    {
      id: 'bike', pill: '🚲 Sepeda', badge: 'Santai & Seru',
      title: 'Naik Sepeda Keliling Kota',
      desc: 'Ambil sepeda yang terparkir di pinggir jalan, lalu kayuh keliling taman sambil bunyikan bel!',
      img: './assets/feat-bike.webp', alt: 'Glen naik sepeda di Kota Botanica',
      sfxLabel: '🔔 Kring-Kring!', sfxType: 'bike',
    },
    {
      id: 'skate', pill: '🛹 Skateboard', badge: 'Bebas Jelajah',
      title: 'Meluncur di Alun-Alun',
      desc: 'Keluarkan papan luncur dan meluncur mulus melintasi alun-alun sambil kumpulkan koin emas.',
      img: './assets/feat-skate.webp', alt: 'Glen main skateboard di alun-alun',
      sfxLabel: '🔊 Meluncur!', sfxType: 'pop',
    },
    {
      id: 'cheetah', pill: '🐆 Cheetah', badge: 'Part 2', isPart2: true,
      title: 'Lomba Lari Lawan Cheetah',
      desc: 'Adu cepat melawan Cheetah Lincah di Padang Savana yang luas dan penuh kejutan!',
      img: './assets/feat-cheetah-race.webp', alt: 'Lomba lari melawan Cheetah Lincah',
      sfxLabel: '🔊 Lari Cepat!', sfxType: 'rocket',
    },
    {
      id: 'shark', pill: '🦈 Hiu Biru', badge: 'Part 2', isPart2: true,
      title: 'Balap Renang Lawan Hiu Biru',
      desc: 'Berenang secepatnya di teluk Pantai Botanica sampai Hiu Biru mau jadi teman berenang!',
      img: './assets/feat-shark-swim.webp', alt: 'Balap renang melawan Hiu Biru',
      sfxLabel: '🔊 Ombak!', sfxType: 'splash',
    },
    {
      id: 'botanica', pill: '🏙️ Kota', badge: 'Dunia 3D',
      title: 'Pusat Kota Botanica',
      desc: 'Kota kecil 3D warna-warni yang bebas dijelajahi anak — lengkap dengan peta mini di layar.',
      img: './assets/world-botanica.webp', alt: 'Pemandangan Kota Botanica dari atas',
      sfxLabel: '🔊 Kota!', sfxType: 'coin',
    },
    {
      id: 'bukit', pill: '🏯 Bukit', badge: 'Lokasi Rahasia',
      title: 'Bukit Gedung Barongsai',
      desc: 'Naiki perbukitan hijau untuk menemukan gedung Barongsai kuno dan lab rahasia milik Nino!',
      img: './assets/world-bukit.webp', alt: 'Bukit dengan gedung Barongsai tua',
      sfxLabel: '🔊 Ajaib!', sfxType: 'tame',
    },
    {
      id: 'pasar', pill: '🍎 Pasar', badge: 'Misi Seru',
      title: 'Pasar Botanica',
      desc: 'Susuri kios buah warna-warni dan bantu para pedagang menjaga makanan dari Tikus Rakus!',
      img: './assets/world-pasar.webp', alt: 'Pasar kota dengan kios warna-warni',
      sfxLabel: '🔔 Bel Pasar!', sfxType: 'bike',
    },
    {
      id: 'alun', pill: '🌳 Alun-alun', badge: 'Taman Kota',
      title: 'Alun-Alun Kota',
      desc: 'Hamparan taman terbuka tempat anak bebas berlari, melompat, dan mencoba trik skateboard.',
      img: './assets/world-alun.webp', alt: 'Alun-alun Kota Botanica',
      sfxLabel: '🔊 Ceria!', sfxType: 'pop',
    },
  ];

  const pillsBar = document.getElementById('feature-pills-bar');
  const featureDeck = document.getElementById('feature-deck');
  const deckPrev = document.getElementById('deck-prev');
  const deckNext = document.getElementById('deck-next');
  let activeFeatIdx = 0;

  function playFeatureSfx(type) {
    if (type === 'rocket') sfx.playRocket();
    else if (type === 'bike') sfx.playBikeBell();
    else if (type === 'laser') sfx.playLaser();
    else if (type === 'splash') sfx.playSplash();
    else if (type === 'tame') sfx.playTameSparkle();
    else if (type === 'coin') sfx.playCoin();
    else sfx.playPop();
  }

  function highlightFeature(idx) {
    activeFeatIdx = idx;
    [...pillsBar.children].forEach((p, i) => {
      p.classList.toggle('active', i === idx);
      p.setAttribute('aria-selected', String(i === idx));
    });
    [...featureDeck.children].forEach((c, i) => {
      c.classList.toggle('is-active', i === idx);
    });
  }

  function jumpToFeature(idx, withSound = true) {
    const safeIdx = Math.max(0, Math.min(FEATURES.length - 1, idx));
    highlightFeature(safeIdx);
    const card = featureDeck.children[safeIdx];
    const pill = pillsBar.children[safeIdx];
    if (card) {
      const targetLeft = card.offsetLeft - (featureDeck.clientWidth - card.clientWidth) / 2;
      featureDeck.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
    if (pill) {
      pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    if (withSound) {
      const item = FEATURES[safeIdx];
      playFeatureSfx(item.sfxType);
      awardCoins(5, `Intip ${item.title}`, `feat-${item.id}`);
    }
  }

  FEATURES.forEach((item, idx) => {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'feat-pill' + (idx === 0 ? ' active' : '');
    pill.role = 'tab';
    pill.setAttribute('aria-selected', String(idx === 0));
    pill.textContent = item.pill;
    pill.addEventListener('click', () => jumpToFeature(idx, true));
    pillsBar.appendChild(pill);

    const card = document.createElement('article');
    card.className = 'feature-card' + (idx === 0 ? ' is-active' : '');
    card.innerHTML = `
      <div class="feature-card-media">
        <img src="${item.img}" alt="${item.alt}">
        <span class="feature-card-badge ${item.isPart2 ? 'part2' : ''}">${item.badge}</span>
        <button type="button" class="card-sfx-btn">${item.sfxLabel}</button>
      </div>
      <div class="feature-card-body">
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </div>
    `;
    const sfxBtn = card.querySelector('.card-sfx-btn');
    sfxBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      playFeatureSfx(item.sfxType);
      const r = sfxBtn.getBoundingClientRect();
      spawnBurst(r.left + r.width / 2, r.top, 15);
      awardCoins(5, `Efek ${item.title}`, `sfx-${item.id}`);
    });
    card.addEventListener('click', () => jumpToFeature(idx, true));
    featureDeck.appendChild(card);
  });

  // Sync active pill when user swipes horizontally on iPhone
  let deckScrollDebounce = 0;
  featureDeck.addEventListener('scroll', () => {
    clearTimeout(deckScrollDebounce);
    deckScrollDebounce = setTimeout(() => {
      const center = featureDeck.scrollLeft + featureDeck.clientWidth / 2;
      let closest = 0;
      let minDist = Infinity;
      [...featureDeck.children].forEach((card, i) => {
        const cardCenter = card.offsetLeft + card.clientWidth / 2;
        const dist = Math.abs(center - cardCenter);
        if (dist < minDist) { minDist = dist; closest = i; }
      });
      if (closest !== activeFeatIdx) {
        highlightFeature(closest);
        const pill = pillsBar.children[closest];
        if (pill) pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }, 80);
  }, { passive: true });

  deckPrev.addEventListener('click', () => jumpToFeature(activeFeatIdx - 1, true));
  deckNext.addEventListener('click', () => jumpToFeature(activeFeatIdx + 1, true));

  // 4-Costume Spotlight Studio
  const COSTUMES = [
    { name: 'Merah Klasik', desc: 'Kostum Barongsai pertama dari imajinasi Glen — gagah, hangat, dan siap terbang menjaga kota!' },
    { name: 'Emas Berkilau', desc: 'Kostum Barongsai Emas spesial yang terbuka dari Koin hasil menolong warga dan jawab kuis!' },
    { name: 'Merah Putih', desc: 'Kostum kebanggaan pahlawan Indonesia — bersinar gagah saat melesat di langit Botanica!' },
    { name: 'Hologram Neon', desc: 'Kostum futuristik buatan laboratorium Nino dengan aura cahaya keren favorit anak-anak!' },
  ];

  const costumeNameEl = document.getElementById('costume-name');
  const costumeDescEl = document.getElementById('costume-desc');
  const costumeSlots = document.querySelectorAll('.costume-slot');
  const costumePills = document.querySelectorAll('.costume-pick-btn');

  function pickCostume(idx) {
    const c = COSTUMES[idx];
    costumeNameEl.textContent = c.name;
    costumeDescEl.textContent = c.desc;
    costumeSlots.forEach((s) => s.classList.toggle('selected', Number(s.dataset.costume) === idx));
    costumePills.forEach((p) => p.classList.toggle('selected', Number(p.dataset.costume) === idx));
    sfx.playTameSparkle();
    awardCoins(5, `Kostum ${c.name}`, `costume-${idx}`, costumePills[idx]);
  }

  costumeSlots.forEach((s) => s.addEventListener('click', () => pickCostume(Number(s.dataset.costume))));
  costumePills.forEach((p) => p.addEventListener('click', () => pickCostume(Number(p.dataset.costume))));

  /* ========================================================================
     9. SECTION 5: INTERACTIVE PRE-SD QUIZ ARENA WITH VOICE
     ======================================================================== */
  const QUIZ_QUESTIONS = [
    {
      topic: 'Bahasa Inggris', visual: '🐱',
      question: 'Apa bahasa Inggrisnya “kucing”?',
      spoken: 'Apa bahasa Inggrisnya kucing?',
      options: ['bird', 'cat', 'dog'], answer: 'cat',
      praise: 'Hebat, Pahlawan! Kucing bahasa Inggrisnya “cat”!',
    },
    {
      topic: 'Berhitung', visual: '🍎🍎 + 🍎🍎🍎',
      question: 'Ada 2 apel ditambah 3 apel. Jadi berapa?',
      spoken: 'Ada dua apel ditambah tiga apel. Jadi berapa?',
      options: ['4', '5', '6'], answer: '5',
      praise: 'Pintar sekali! 2 ditambah 3 sama dengan 5 apel!',
    },
    {
      topic: 'Bahasa Mandarin', visual: '👋🏮',
      question: '“Nǐ hǎo” (你好) artinya apa ya?',
      spoken: 'Ni hao artinya apa ya?',
      options: ['Terima kasih', 'Halo', 'Sampai jumpa'], answer: 'Halo',
      praise: 'Keren! Nǐ hǎo artinya Halo dalam bahasa Mandarin!',
    },
    {
      topic: 'Tebak Hewan', visual: '🥕👂',
      question: 'Hewan apa yang telinganya panjang dan suka wortel?',
      spoken: 'Hewan apa yang telinganya panjang dan suka makan wortel?',
      options: ['Kelinci', 'Gajah', 'Bebek'], answer: 'Kelinci',
      praise: 'Benar! Kelinci suka sekali makan wortel!',
    },
    {
      topic: 'Membaca Suku Kata', visual: '👕✨',
      question: 'Suku kata BA + JU dibaca...',
      spoken: 'Suku kata BA dan JU dibaca apa ya?',
      options: ['Bola', 'Baju', 'Buku'], answer: 'Baju',
      praise: 'Luar biasa! BA + JU dibaca Baju!',
    },
  ];

  let quizIdx = 0;
  const quizSolved = new Set();
  let currentAnswered = false;

  const quizTopicEl = document.getElementById('quiz-topic');
  const quizDotsEl = document.getElementById('quiz-dots');
  const quizVisualEl = document.getElementById('quiz-visual');
  const quizQuestionEl = document.getElementById('quiz-question');
  const quizOptionsEl = document.getElementById('quiz-options');
  const quizFeedbackEl = document.getElementById('quiz-feedback');
  const quizFeedbackMsgEl = document.getElementById('quiz-feedback-msg');
  const quizNextBtn = document.getElementById('quiz-next-btn');
  const quizSpeakBtn = document.getElementById('quiz-speak-btn');
  const ninoStageCard = document.getElementById('nino-stage-card');
  const ninoQuizLine = document.getElementById('nino-quiz-line');

  function renderQuiz() {
    const q = QUIZ_QUESTIONS[quizIdx];
    currentAnswered = false;
    quizTopicEl.textContent = q.topic;
    quizVisualEl.textContent = q.visual;
    quizQuestionEl.textContent = q.question;
    quizFeedbackEl.hidden = true;
    quizNextBtn.hidden = true;
    ninoStageCard.classList.remove('happy');
    ninoQuizLine.textContent = '“Ayo bantu aku pilih jawaban yang tepat! Kalau salah boleh coba lagi kok!”';

    quizDotsEl.innerHTML = '';
    QUIZ_QUESTIONS.forEach((_, i) => {
      const d = document.createElement('span');
      d.className = 'q-dot' + (i === quizIdx ? ' current' : '') + (quizSolved.has(i) ? ' done' : '');
      quizDotsEl.appendChild(d);
    });

    quizOptionsEl.innerHTML = '';
    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (currentAnswered) return;
        if (opt === q.answer) {
          currentAnswered = true;
          quizSolved.add(quizIdx);
          btn.classList.add('is-correct');
          quizFeedbackEl.hidden = false;
          quizFeedbackEl.className = 'quiz-feedback-bar success';
          quizFeedbackMsgEl.textContent = q.praise;
          quizNextBtn.textContent = quizIdx === QUIZ_QUESTIONS.length - 1 ? 'Main Lagi ↻' : 'Soal Berikutnya →';
          quizNextBtn.hidden = false;
          ninoStageCard.classList.add('happy');
          ninoQuizLine.textContent = `“${q.praise}”`;
          sfx.playVictory();
          awardCoins(15, 'Kuis Benar!', `quiz-${quizIdx}`, btn);
          const dots = quizDotsEl.querySelectorAll('.q-dot');
          if (dots[quizIdx]) dots[quizIdx].classList.add('done');
        } else {
          btn.classList.remove('is-wrong');
          void btn.offsetWidth;
          btn.classList.add('is-wrong');
          quizFeedbackEl.hidden = false;
          quizFeedbackEl.className = 'quiz-feedback-bar retry';
          quizFeedbackMsgEl.textContent = 'Hampir tepat! Tidak apa-apa, ayo coba pilihan lain ya!';
          quizNextBtn.hidden = true;
          ninoQuizLine.textContent = '“Nggak ada game over di Superglen! Coba sekali lagi ya!”';
          sfx.playGentleRetry();
        }
      });
      quizOptionsEl.appendChild(btn);
    });
  }

  quizNextBtn.addEventListener('click', () => {
    sfx.playPop();
    quizIdx = (quizIdx + 1) % QUIZ_QUESTIONS.length;
    renderQuiz();
  });

  quizSpeakBtn.addEventListener('click', () => {
    sfx.playPop();
    speakIndonesian(QUIZ_QUESTIONS[quizIdx].spoken);
    awardCoins(5, 'Mendengar Suara Nino', 'voice-quiz', quizSpeakBtn);
  });

  renderQuiz();

  /* ========================================================================
     10. SECTION 6B: JINAKKAN 8 MUSUH
     ======================================================================== */
  const ENEMIES = [
    { id: 'curut', part: 'Part 1', name: 'Curut Cemberut', img: './assets/enemy-curut.webp', wild: 'Mukanya selalu cemberut dan bikin ribut.', calm: 'Akhirnya bisa tersenyum lebar juga!' },
    { id: 'ular', part: 'Part 1', name: 'Ular Melar', img: './assets/enemy-ular.webp', wild: 'Badannya melar panjang menghalangi jalan.', calm: 'Sekarang jadi jembatan seru buat teman!' },
    { id: 'elang', part: 'Part 1', name: 'Elang Belang', img: './assets/enemy-elang.webp', wild: 'Sayapnya dua warna, es dan api yang usil.', calm: 'Terbang pelan, mengantar anak-anak pulang!' },
    { id: 'gorila', part: 'Part 1', name: 'Gorilla Gembira', img: './assets/enemy-gorila.webp', wild: 'Kalau terlalu heboh, semua jadi berantakan.', calm: 'Gembiranya sekarang bikin semua tertawa!' },
    { id: 'tikus', part: 'Part 1', name: 'Tikus Rakus', img: './assets/enemy-tikus.webp', wild: 'Semua makanan di pasar mau dihabiskan!', calm: 'Sekarang mau berbagi makanan dengan warga!' },
    { id: 'cheetah', part: 'Part 2', name: 'Cheetah Lincah', img: './assets/enemy-cheetah.webp', wild: 'Larinya secepat kilat di Padang Savana!', calm: 'Sekarang jadi teman lomba lari yang seru!' },
    { id: 'jerapah', part: 'Part 2', name: 'Jerapah Serakah', img: './assets/enemy-jerapah.webp', wild: 'Semua buah di kebun mau dipetik sendiri.', calm: 'Sekarang rajin memetik buah untuk dibagi!' },
    { id: 'hiu', part: 'Part 2', name: 'Hiu Biru', img: './assets/enemy-hiu.webp', wild: 'Penguasa ombak yang usil di teluk pantai.', calm: 'Sekarang jadi sahabat berenang di pantai!' },
  ];

  const tamedSet = new Set();
  const enemyGrid = document.getElementById('enemy-grid');
  const peaceCounter = document.getElementById('peace-counter');
  const peaceFill = document.getElementById('peace-fill');
  const peaceBarWrap = document.getElementById('peace-bar-wrap');
  const peaceVictory = document.getElementById('peace-victory');

  function updatePeace() {
    const n = tamedSet.size;
    peaceCounter.textContent = n === ENEMIES.length ? '8 / 8 · Botanica Damai! 🎉' : `${n} / ${ENEMIES.length} Dijinakkan`;
    peaceFill.style.width = `${(n / ENEMIES.length) * 100}%`;
    peaceBarWrap.setAttribute('aria-valuenow', String(n));
    peaceVictory.hidden = n !== ENEMIES.length;
  }

  ENEMIES.forEach((e) => {
    const card = document.createElement('article');
    card.className = 'enemy-card reveal';
    card.innerHTML = `
      <span class="enemy-part-badge">${e.part}</span>
      <span class="enemy-heart-badge" aria-hidden="true">💛</span>
      <div class="enemy-art"><img src="${e.img}" alt="${e.name}"></div>
      <h3>${e.name}</h3>
      <p class="enemy-line">${e.wild}</p>
      <button type="button" class="tame-btn">✨ Jinakkan!</button>
    `;
    const line = card.querySelector('.enemy-line');
    const btn = card.querySelector('.tame-btn');

    btn.addEventListener('click', () => {
      const tame = !tamedSet.has(e.id);
      if (tame) {
        tamedSet.add(e.id);
        card.classList.add('is-tamed');
        line.textContent = e.calm;
        btn.textContent = '✓ Sudah Jadi Teman';
        sfx.playTameSparkle();
        awardCoins(10, `${e.name} Jadi Teman!`, `tame-${e.id}`, btn);
        if (tamedSet.size === ENEMIES.length) {
          sfx.playVictory();
          spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 50);
          awardCoins(30, 'Semua Musuh Damai! 🏆', 'tame-all');
        }
      } else {
        tamedSet.delete(e.id);
        card.classList.remove('is-tamed');
        line.textContent = e.wild;
        btn.textContent = '✨ Jinakkan!';
        sfx.playPop();
      }
      updatePeace();
    });
    enemyGrid.appendChild(card);
    revealObserver.observe(card);
  });

  /* ========================================================================
     11. SECTION 7: LIVE CHILD NAME & VOICE PREVIEW
     ======================================================================== */
  const childNameInput = document.getElementById('child-name-input');
  const parentMsgInput = document.getElementById('parent-msg-input');
  const rolePills = document.querySelectorAll('#parent-role-pills .role-pill');
  const previewSuperName = document.getElementById('preview-super-name');
  const previewEndingTitle = document.getElementById('preview-ending-title');
  const previewEndingMsg = document.getElementById('preview-ending-msg');
  const speakHeroNameBtn = document.getElementById('speak-hero-name-btn');
  let parentRole = 'Ayah';

  function cleanName(raw) {
    const t = (raw || '').trim();
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Raka';
  }

  function updateMagic() {
    const n = cleanName(childNameInput.value);
    const m = (parentMsgInput.value || '').trim() || 'bermimpilah dan berimajinasilah sepuas kamu.';
    previewSuperName.textContent = `Super ${n}`;
    previewEndingTitle.textContent = `Dari ${parentRole}, untuk ${n}.`;
    previewEndingMsg.textContent = `${n}, ${m}`;
  }

  childNameInput.addEventListener('input', updateMagic);
  parentMsgInput.addEventListener('input', updateMagic);
  rolePills.forEach((p) => p.addEventListener('click', () => {
    parentRole = p.dataset.role;
    rolePills.forEach((x) => x.classList.toggle('active', x === p));
    sfx.playPop();
    updateMagic();
  }));

  speakHeroNameBtn.addEventListener('click', () => {
    const n = cleanName(childNameInput.value);
    sfx.playPop();
    speakIndonesian(`Cepat ke pasar, Super ${n}! Warga Kota Botanica butuh bantuanmu!`);
    awardCoins(10, `Nino Memanggil Super ${n}!`, 'name-voice', speakHeroNameBtn);
  });
  updateMagic();

  /* ========================================================================
     12. SECTION 8: SAWERIA TREAT PICKER & LIVE DINDING PAHLAWAN
     ======================================================================== */
  const TREATS = [
    { price: 'Rp 15.000', tier: 'Pendukung Es Krim Glen', impact: '🍦 <strong>Es Krim Glen:</strong> Bantu biaya server harian supaya anak-anak bisa main lancar tanpa iklan.' },
    { price: 'Rp 35.000', tier: 'Pendukung Kopi Begadang', impact: '☕ <strong>Kopi Begadang Daddy:</strong> Menemani Daddy bikin fitur baru, kostum baru, dan menjaga game tetap lancar tanpa iklan.' },
    { price: 'Rp 75.000', tier: 'Sponsor Suara Karakter', impact: '🎙️ <strong>Suara &amp; Kuis Baru:</strong> Bantu tambah soal kuis pra-SD baru dan suara karakter Nino, Aara, dan teman-teman.' },
    { price: 'Rp 150.000', tier: 'Sponsor Kota Botanica', impact: '🏰 <strong>Sponsor Chapter Baru:</strong> Ikut mewujudkan peta petualangan baru dan bos lucu di chapter berikutnya!' },
  ];

  const treatBtns = document.querySelectorAll('.treat-btn');
  const treatImpactEl = document.getElementById('treat-impact');
  const saweriaMainCta = document.getElementById('saweria-main-cta');
  const plaqueTierEl = document.getElementById('plaque-tier');
  const donorNameInput = document.getElementById('donor-name-input');
  const previewWallBtn = document.getElementById('preview-wall-btn');
  const plaqueNameEl = document.getElementById('plaque-name');
  const heroWallTrack = document.getElementById('hero-wall-track');
  let userWallName = '';

  const BASE_WALL = [
    'Keluarga Ayah & Bunda',
    'Sahabat Kota Botanica',
    'Pendukung Mimpi Anak',
    'Namamu bisa di sini',
    'Pahlawan Tanpa Iklan',
    'Traktir Daddy & Glen',
  ];

  function renderWall() {
    const list = [...BASE_WALL];
    if (userWallName) {
      list.splice(1, 0, userWallName);
      list.splice(5, 0, userWallName);
    }
    heroWallTrack.innerHTML = [...list, ...list].map((name) => {
      const isUser = userWallName && name === userWallName;
      return `<span class="wall-chip ${isUser ? 'is-user-preview' : ''}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#D41E24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z"></path></svg>
        ${name.replace(/[<>&"]/g, '')}
      </span>`;
    }).join('');
  }

  treatBtns.forEach((b) => b.addEventListener('click', () => {
    const idx = Number(b.dataset.treat);
    const t = TREATS[idx];
    treatBtns.forEach((x) => {
      const on = x === b;
      x.classList.toggle('selected', on);
      x.setAttribute('aria-checked', String(on));
    });
    treatImpactEl.innerHTML = t.impact;
    plaqueTierEl.textContent = t.tier;
    saweriaMainCta.textContent = `♥ Traktir lewat Saweria (${t.price})`;
    sfx.playPop();
    const r = b.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 12, ['#FFC93C', '#FFFFFF', '#D41E24']);
  }));

  function applyWall() {
    userWallName = (donorNameInput.value || '').trim() || 'Keluarga Pahlawan';
    plaqueNameEl.textContent = userWallName;
    renderWall();
    sfx.playVictory();
    awardCoins(20, 'Tampil di Dinding Pahlawan! ♥', 'wall-preview', previewWallBtn);
  }

  donorNameInput.addEventListener('input', () => {
    plaqueNameEl.textContent = (donorNameInput.value || '').trim() || 'Namamu bisa tampil di sini';
  });
  donorNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyWall(); } });
  previewWallBtn.addEventListener('click', applyWall);

  saweriaMainCta.addEventListener('click', () => {
    sfx.playVictory();
    const r = saweriaMainCta.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top, 36, ['#FFC93C', '#FFFFFF', '#43AF56']);
  });

  renderWall();
})();
