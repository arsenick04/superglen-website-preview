/* ==========================================================================
   SUPERGLEN — Interactive Storybook Arcade Engine
   Zero dependencies · 60fps Lerp Parallax · Web Audio SFX · Speech Synthesis
   ========================================================================== */

(() => {
  'use strict';

  /**
   * PENGATURAN TAUTAN UTAMA (Silakan ubah sesuai akun asli Daddy & Glen)
   */
  const SUPERGLEN_CONFIG = {
    playUrl: 'https://main.superglen.id',
    saweriaUrl: 'https://saweria.co/superglen', // <- Ganti dengan link Saweria asli jika berbeda
    socials: {
      tiktok: 'https://www.tiktok.com',
      instagram: 'https://www.instagram.com',
      threads: 'https://www.threads.net',
      x: 'https://x.com',
    },
  };

  // Apply configured URLs cleanly across the page
  document.querySelectorAll('[data-play-link]').forEach((a) => {
    a.href = SUPERGLEN_CONFIG.playUrl;
  });
  document.querySelectorAll('[data-saweria-link]').forEach((a) => {
    a.href = SUPERGLEN_CONFIG.saweriaUrl;
  });
  document.querySelectorAll('[data-social]').forEach((a) => {
    const key = a.dataset.social;
    if (SUPERGLEN_CONFIG.socials[key]) a.href = SUPERGLEN_CONFIG.socials[key];
  });

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ========================================================================
     1. WEB AUDIO SYNTHESIZER (Playful, Gentle, Kid-Friendly Sound Effects)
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

    tone(freq, duration, type = 'sine', volume = 0.12, startOffset = 0, endFreq = null) {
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

    playPop() {
      this.tone(420, 0.09, 'triangle', 0.1, 0, 680);
    }

    playCoin() {
      this.tone(987.77, 0.09, 'sine', 0.11, 0);
      this.tone(1318.51, 0.22, 'sine', 0.12, 0.08);
    }

    playRocket() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      // Rising synth jet + soft noise burst
      this.tone(160, 0.55, 'sawtooth', 0.07, 0, 760);
      this.tone(320, 0.45, 'triangle', 0.08, 0.05, 1040);
      const bufferSize = ctx.sampleRate * 0.45;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(500, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2200, ctx.currentTime + 0.45);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    }

    playBikeBell() {
      this.tone(1568, 0.14, 'sine', 0.11, 0);
      this.tone(2093, 0.14, 'sine', 0.08, 0.02);
      this.tone(1568, 0.18, 'sine', 0.11, 0.16);
      this.tone(2093, 0.2, 'sine', 0.08, 0.18);
    }

    playLaser() {
      this.tone(1100, 0.18, 'sawtooth', 0.06, 0, 260);
      this.tone(880, 0.16, 'triangle', 0.07, 0.04, 340);
    }

    playSplash() {
      this.tone(340, 0.12, 'sine', 0.09, 0, 620);
      this.tone(520, 0.14, 'sine', 0.08, 0.09, 880);
    }

    playTameSparkle() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => this.tone(n, 0.18, 'triangle', 0.11, idx * 0.06));
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, idx) => this.tone(n, 0.28, 'triangle', 0.13, idx * 0.085));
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
      utter.pitch = 1.12;
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('id'));
      if (idVoice) utter.voice = idVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {
      // Speech synthesis gracefully skipped if unavailable
    }
  }

  // Sound toggle button
  const soundToggle = document.getElementById('sound-toggle');
  const soundIconOn = document.getElementById('sound-icon-on');
  const soundIconOff = document.getElementById('sound-icon-off');

  soundToggle.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    soundToggle.setAttribute('aria-pressed', String(sfx.enabled));
    soundToggle.setAttribute(
      'aria-label',
      sfx.enabled ? 'Suara efek aktif, klik untuk mematikan' : 'Suara efek mati, klik untuk mengaktifkan'
    );
    soundIconOn.hidden = !sfx.enabled;
    soundIconOff.hidden = sfx.enabled;
    if (sfx.enabled) {
      sfx.playCoin();
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  });

  /* ========================================================================
     2. LIGHTWEIGHT CONFETTI & SPARKLE CANVAS ENGINE (0% Idle CPU)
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

  function spawnBurst(x, y, count = 24, palette = ['#FFC93C', '#D41E24', '#45B058', '#38B0FF', '#FFFFFF']) {
    if (prefersReducedMotion.matches) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 3 + Math.random() * 6.5;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 5 + Math.random() * 6,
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
      p.life -= 0.018;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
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
    if (particles.length > 0) {
      fxRaf = requestAnimationFrame(tickFx);
    } else {
      fxRaf = 0;
    }
  }

  /* ========================================================================
     3. GAMIFIED HERO COIN HUD SYSTEM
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
    toastTimer = setTimeout(() => coinToast.classList.remove('show'), 2300);

    if (originEl) {
      const rect = originEl.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16, ['#FFC93C', '#FFE694', '#D41E24']);
    }
  }

  coinHudBtn.addEventListener('click', () => {
    sfx.playCoin();
    const rect = coinHudBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.bottom, 14, ['#FFC93C', '#FFE694']);
    coinToastText.textContent = coins === 0
      ? 'Klik Superglen, Kuis & Musuh untuk kumpulkan Koin!'
      : `Keren! Kamu sudah kumpulkan ${coins} Koin Pahlawan!`;
    coinToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => coinToast.classList.remove('show'), 2500);
  });

  /* ========================================================================
     4. 60FPS SMOOTH-LERPED MULTI-LAYER PARALLAX + SCROLL PROGRESS + DOCK
     ======================================================================== */
  const heroEl = document.getElementById('mulai');
  const heroParallaxNodes = [...heroEl.querySelectorAll('[data-parallax-x], [data-scroll-speed]')];
  const parallaxWords = document.getElementById('parallax-words');
  const starfield = document.getElementById('starfield');
  const storyBigG = document.getElementById('story-big-g');
  const scrollRailFill = document.getElementById('scroll-rail-fill');
  const floatingDock = document.getElementById('floating-dock');
  const dockCloseBtn = document.getElementById('dock-close');
  let dockDismissed = false;

  if (dockCloseBtn) {
    dockCloseBtn.addEventListener('click', () => {
      dockDismissed = true;
      floatingDock.classList.remove('visible');
      sfx.playPop();
    });
  }

  // Generate twinkling stars inside the Taming Arena starfield
  for (let i = 0; i < 36; i++) {
    const dot = document.createElement('span');
    dot.className = 'star-dot';
    const size = 2.5 + (i % 4) * 1.3;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${(i * 29) % 98}%`;
    dot.style.top = `${(i * 43) % 94}%`;
    dot.style.animationDelay = `${(i * 0.37) % 3.2}s`;
    if (i % 3 === 0) dot.style.background = '#FFFFFF';
    starfield.appendChild(dot);
  }

  let targetMx = 0;
  let targetMy = 0;
  let currentMx = 0;
  let currentMy = 0;
  let currentScroll = window.scrollY || 0;

  heroEl.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion.matches) return;
    const rect = heroEl.getBoundingClientRect();
    targetMx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    targetMy = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  });

  heroEl.addEventListener('pointerleave', () => {
    targetMx = 0;
    targetMy = 0;
  });

  // Gentle mobile tilt support if available
  window.addEventListener('deviceorientation', (e) => {
    if (prefersReducedMotion.matches || e.gamma === null || e.beta === null) return;
    targetMx = Math.max(-1, Math.min(1, e.gamma / 30));
    targetMy = Math.max(-1, Math.min(1, (e.beta - 45) / 35));
  }, { passive: true });

  function updateParallaxFrame() {
    const scrollY = window.scrollY || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    // Update scroll rail & floating dock
    scrollRailFill.style.width = `${Math.min(100, (scrollY / maxScroll) * 100).toFixed(2)}%`;
    const dockThreshold = 520;
    const nearFooter = scrollY > maxScroll - 260;
    floatingDock.classList.toggle('visible', !dockDismissed && scrollY > dockThreshold && !nearFooter);

    if (!prefersReducedMotion.matches) {
      // Smooth lerp for silky pointer parallax
      currentMx += (targetMx - currentMx) * 0.08;
      currentMy += (targetMy - currentMy) * 0.08;
      currentScroll += (scrollY - currentScroll) * 0.16;

      // Hero layers (only animate when hero is near viewport)
      const heroRect = heroEl.getBoundingClientRect();
      if (heroRect.bottom > -120) {
        const clampedScroll = Math.max(0, Math.min(currentScroll, 900));
        for (const node of heroParallaxNodes) {
          const px = Number(node.dataset.parallaxX || 0);
          const py = Number(node.dataset.parallaxY || 0);
          const sp = Number(node.dataset.scrollSpeed || 0);
          const tx = currentMx * px;
          const ty = currentMy * py + clampedScroll * sp;
          node.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        }
      }

      // Explorer horizontal marquee words parallax
      if (parallaxWords) {
        const r = parallaxWords.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          const offset = (window.innerHeight - r.top) * -0.22;
          parallaxWords.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
        }
      }

      // Starfield vertical parallax
      if (starfield) {
        const r = starfield.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          const offset = (r.top - window.innerHeight * 0.5) * 0.14;
          starfield.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      }

      // Story section giant "G" watermark parallax
      if (storyBigG) {
        const r = storyBigG.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          const offset = (r.top - window.innerHeight * 0.4) * -0.14;
          storyBigG.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      }
    }

    requestAnimationFrame(updateParallaxFrame);
  }
  requestAnimationFrame(updateParallaxFrame);

  // Scroll Reveal Observer (fast & responsive on anchor jumps too)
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
     5. INTERACTIVE HERO STAGE (ROCKET LAUNCH + CHARACTER GREETINGS)
     ======================================================================== */
  const stageGlen = document.getElementById('stage-glen');
  const stageNino = document.getElementById('stage-nino');
  const stageAara = document.getElementById('stage-aara');
  const rocketBtn = document.getElementById('rocket-btn');
  const stageBubble = document.getElementById('stage-bubble');
  let bubbleTimer = 0;

  function showStageBubble(message) {
    stageBubble.textContent = message;
    stageBubble.classList.add('visible');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => stageBubble.classList.remove('visible'), 2600);
  }

  function triggerRocketLaunch() {
    if (stageGlen.classList.contains('launching')) return;
    stageGlen.classList.add('launching');
    sfx.playRocket();
    showStageBubble('WUUUSH! Ayo terbang keliling Kota Botanica! 🚀');

    const rect = stageGlen.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.bottom - 50, 26, ['#FFC93C', '#FF6B00', '#FFF7B2', '#D41E24']);
    awardCoins(15, 'Roket Superglen Menyala!', 'rocket-first', rocketBtn);

    setTimeout(() => {
      stageGlen.classList.remove('launching');
    }, 1260);
  }

  rocketBtn.addEventListener('click', triggerRocketLaunch);
  stageGlen.addEventListener('click', triggerRocketLaunch);
  stageGlen.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerRocketLaunch();
    }
  });

  function greetNino() {
    sfx.playPop();
    showStageBubble('Nino: "Halo! Siap pecahkan kuis seru bersamaku?" 💙');
    awardCoins(5, 'Menyapa Nino', 'greet-nino', stageNino);
  }

  function greetAara() {
    sfx.playPop();
    showStageBubble('Aara: "Ayo cari jejak Tikus Rakus di Pasar!" ⭐');
    awardCoins(5, 'Menyapa Aara', 'greet-aara', stageAara);
  }

  stageNino.addEventListener('click', greetNino);
  stageNino.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); greetNino(); } });
  stageAara.addEventListener('click', greetAara);
  stageAara.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); greetAara(); } });

  // Welcome bubble shortly after load
  setTimeout(() => showStageBubble('Ketuk Superglen atau klik tombol roket! 🚀'), 1100);

  /* ========================================================================
     6. INTERACTIVE KOTA BOTANICA EXPLORER + 4-COSTUME SPOTLIGHT STUDIO
     ======================================================================== */
  const EXPLORER_DATA = {
    aksi: [
      {
        id: 'fly',
        emoji: '🚀',
        tag: 'Part 1',
        title: 'Terbang dengan Roket',
        mini: 'Melesat di langit Botanica',
        badge: 'Momen Favorit Anak',
        desc: 'Roket menyala dan Superglen melesat di atas Kota Botanica. Momen yang selalu bikin anak teriak kegirangan!',
        img: './assets/feat-fly.webp',
        alt: 'Superglen terbang dengan roket di atas Kota Botanica',
        sfxLabel: '🔊 Bunyi Roket!',
        sfxType: 'rocket',
      },
      {
        id: 'quiz',
        emoji: '📚',
        tag: 'Edukasi',
        title: 'Belajar Tanpa Terasa',
        mini: 'Berhitung, Inggris, Mandarin',
        badge: 'Favorit Orang Tua',
        desc: 'Kuis muncul di tengah petualangan lengkap dengan suara. Anak menjawab dengan senang hati karena ingin lanjut main!',
        img: './assets/feat-quiz.webp',
        alt: 'Tampilan kuis bahasa Inggris di dalam game Superglen',
        sfxLabel: '🔊 Bunyi Koin Benar!',
        sfxType: 'coin',
      },
      {
        id: 'laser',
        emoji: '✨',
        tag: 'Tanpa Kekerasan',
        title: 'Jinakkan Musuh',
        mini: 'Seru tanpa darah & game over',
        badge: 'Aman untuk Anak',
        desc: 'Hadapi Elang Belang dan bos nakal lainnya dengan sinar kebaikan. Tidak ada yang mati — musuh jadi jinak dan berteman!',
        img: './assets/feat-laser.webp',
        alt: 'Superglen menembakkan sinar kebaikan ke Elang Belang',
        sfxLabel: '🔊 Sinar Kebaikan!',
        sfxType: 'laser',
      },
      {
        id: 'bike',
        emoji: '🚲',
        tag: 'Eksplorasi',
        title: 'Naik Sepeda Keliling Kota',
        mini: 'Bunyikan bel kring-kring!',
        badge: 'Santai & Seru',
        desc: 'Ambil sepeda yang terparkir di pinggir jalan, lalu kayuh keliling taman dan pasar sambil membunyikan bel!',
        img: './assets/feat-bike.webp',
        alt: 'Glen mengendarai sepeda di jalan Kota Botanica',
        sfxLabel: '🔔 Kring-Kring!',
        sfxType: 'bike',
      },
      {
        id: 'skate',
        emoji: '🛹',
        tag: 'Eksplorasi',
        title: 'Meluncur Skateboard',
        mini: 'Gaya keren di alun-alun',
        badge: 'Bebas Jelajah',
        desc: 'Keluarkan papan luncur dan meluncur mulus melintasi alun-alun Kota Botanica sambil mengumpulkan koin emas.',
        img: './assets/feat-skate.webp',
        alt: 'Glen bermain skateboard di alun-alun kota',
        sfxLabel: '🔊 Efek Meluncur!',
        sfxType: 'pop',
      },
      {
        id: 'cheetah',
        emoji: '🐆',
        tag: 'Part 2',
        isPart2: true,
        title: 'Lomba Lari Cheetah',
        mini: 'Adu cepat di Padang Savana',
        badge: 'Petualangan Part 2',
        desc: 'Berlari sekencang angin melawan Cheetah Lincah di Padang Savana yang luas dan penuh kejutan!',
        img: './assets/feat-cheetah-race.webp',
        alt: 'Lomba lari Superglen melawan Cheetah Lincah',
        sfxLabel: '🔊 Efek Lari Cepat!',
        sfxType: 'rocket',
      },
      {
        id: 'shark',
        emoji: '🦈',
        tag: 'Part 2',
        isPart2: true,
        title: 'Balap Renang Hiu Biru',
        mini: 'Menyelam di Pantai Botanica',
        badge: 'Petualangan Part 2',
        desc: 'Berenang secepatnya melawan Hiu Biru di teluk Pantai Botanica sampai ia jadi teman berenang!',
        img: './assets/feat-shark-swim.webp',
        alt: 'Balap renang melawan Hiu Biru di pantai Botanica',
        sfxLabel: '🔊 Cipratan Ombak!',
        sfxType: 'splash',
      },
    ],
    kota: [
      {
        id: 'botanica',
        emoji: '🏙️',
        tag: 'Peta Utama',
        title: 'Pusat Kota Botanica',
        mini: 'Kota 3D cerah & ramah anak',
        badge: 'Dunia Terbuka 3D',
        desc: 'Kota kecil warna-warni yang aman dijelajahi anak secara bebas — lengkap dengan peta mini di pojok layar.',
        img: './assets/world-botanica.webp',
        alt: 'Pemandangan Kota Botanica dari atas',
        sfxLabel: '🔊 Suara Kota!',
        sfxType: 'coin',
      },
      {
        id: 'bukit',
        emoji: '🏯',
        tag: 'Misteri',
        title: 'Bukit Gedung Barongsai',
        mini: 'Asal kostum super Glen',
        badge: 'Lokasi Bersejarah',
        desc: 'Naiki perbukitan hijau untuk menemukan gedung Barongsai kuno dan laboratorium rahasia milik Nino!',
        img: './assets/world-bukit.webp',
        alt: 'Bukit dengan gedung Barongsai tua',
        sfxLabel: '🔊 Efek Ajaib!',
        sfxType: 'tame',
      },
      {
        id: 'pasar',
        emoji: '🍎',
        tag: 'Misi Seru',
        title: 'Pasar Botanica',
        mini: 'Kios buah & jajanan warga',
        badge: 'Misi Tikus Rakus',
        desc: 'Susuri deretan kios warna-warni dan bantu para pedagang menjaga makanan kota dari keusilan Tikus Rakus!',
        img: './assets/world-pasar.webp',
        alt: 'Pasar kota dengan kios warna-warni',
        sfxLabel: '🔔 Bel Sepeda Pasar!',
        sfxType: 'bike',
      },
      {
        id: 'alun',
        emoji: '🌳',
        tag: 'Taman',
        title: 'Alun-Alun Kota',
        mini: 'Tempat favorit main skateboard',
        badge: 'Ruang Terbuka',
        desc: 'Hamparan taman luas di tengah kota tempat anak bebas berlari, melompat, dan mencoba trik skateboard.',
        img: './assets/world-alun.webp',
        alt: 'Alun-alun Kota Botanica',
        sfxLabel: '🔊 Efek Ceria!',
        sfxType: 'pop',
      },
    ],
  };

  let activeTab = 'aksi';
  let activeExplorerItem = EXPLORER_DATA.aksi[0];
  const activityGrid = document.getElementById('activity-grid');
  const consoleScreen = document.getElementById('console-screen');
  const consoleImg = document.getElementById('console-img');
  const consoleBadge = document.getElementById('console-badge');
  const consoleTitle = document.getElementById('console-title');
  const consoleDesc = document.getElementById('console-desc');
  const consoleSfxBtn = document.getElementById('console-sfx-btn');

  function playExplorerSfx(type) {
    if (type === 'rocket') sfx.playRocket();
    else if (type === 'bike') sfx.playBikeBell();
    else if (type === 'laser') sfx.playLaser();
    else if (type === 'splash') sfx.playSplash();
    else if (type === 'tame') sfx.playTameSparkle();
    else if (type === 'coin') sfx.playCoin();
    else sfx.playPop();
  }

  function selectExplorerItem(item, withSound = true) {
    activeExplorerItem = item;
    consoleScreen.classList.add('switching');
    setTimeout(() => {
      consoleImg.src = item.img;
      consoleImg.alt = item.alt;
      consoleBadge.textContent = item.badge;
      consoleTitle.textContent = item.title;
      consoleDesc.textContent = item.desc;
      consoleSfxBtn.textContent = item.sfxLabel;
      consoleScreen.classList.remove('switching');
    }, 110);

    activityGrid.querySelectorAll('.activity-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === item.id);
    });

    if (withSound) {
      playExplorerSfx(item.sfxType);
      awardCoins(5, `Mengintip ${item.title}`, `exp-${item.id}`);
    }
  }

  function renderExplorerGrid() {
    const items = EXPLORER_DATA[activeTab];
    activityGrid.innerHTML = '';
    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'activity-btn' + (item.id === activeExplorerItem.id ? ' active' : '');
      btn.dataset.id = item.id;
      btn.innerHTML = `
        <div class="activity-btn-top">
          <span class="activity-emoji" aria-hidden="true">${item.emoji}</span>
          <span class="activity-tag ${item.isPart2 ? 'part2' : ''}">${item.tag}</span>
        </div>
        <strong>${item.title}</strong>
        <span class="mini-desc">${item.mini}</span>
      `;
      btn.addEventListener('click', () => selectExplorerItem(item, true));
      activityGrid.appendChild(btn);
    });
  }

  document.querySelectorAll('.picker-tab').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      activeTab = tabBtn.dataset.tab;
      document.querySelectorAll('.picker-tab').forEach((t) => {
        t.setAttribute('aria-selected', String(t === tabBtn));
      });
      activityGrid.setAttribute('aria-labelledby', tabBtn.id);
      activeExplorerItem = EXPLORER_DATA[activeTab][0];
      renderExplorerGrid();
      selectExplorerItem(activeExplorerItem, true);
    });
  });

  // Preload explorer images for instant zero-lag switching
  [...EXPLORER_DATA.aksi, ...EXPLORER_DATA.kota].forEach((item) => {
    const preload = new Image();
    preload.src = item.img;
  });

  consoleSfxBtn.addEventListener('click', () => {
    playExplorerSfx(activeExplorerItem.sfxType);
    const rect = consoleSfxBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top, 14);
  });

  renderExplorerGrid();
  selectExplorerItem(EXPLORER_DATA.aksi[0], false);

  // Interactive 4-Costume Studio
  const COSTUMES = [
    {
      name: 'Merah Klasik',
      desc: 'Kostum Barongsai pertama hasil imajinasi Glen — ikonik, hangat, dan siap terbang menjaga Kota Botanica!',
    },
    {
      name: 'Emas Berkilau',
      desc: 'Kostum Barongsai Emas spesial yang terbuka dari Koin hasil membantu warga dan menjawab kuis!',
    },
    {
      name: 'Merah Putih',
      desc: 'Kostum kebanggaan pahlawan Indonesia — bersinar gagah saat melesat di langit Botanica!',
    },
    {
      name: 'Hologram Neon',
      desc: 'Teknologi canggih dari laboratorium Nino dengan aura cahaya futuristik — favorit anak-anak!',
    },
  ];

  const costumeNameEl = document.getElementById('costume-name');
  const costumeDescEl = document.getElementById('costume-desc');
  const costumeSlots = document.querySelectorAll('.costume-slot');
  const costumePills = document.querySelectorAll('.costume-pick-btn');

  function pickCostume(idx, withSound = true) {
    const c = COSTUMES[idx];
    costumeNameEl.textContent = c.name;
    costumeDescEl.textContent = c.desc;
    costumeSlots.forEach((s) => s.classList.toggle('selected', Number(s.dataset.costume) === idx));
    costumePills.forEach((p) => p.classList.toggle('selected', Number(p.dataset.costume) === idx));
    if (withSound) {
      sfx.playTameSparkle();
      awardCoins(5, `Coba Kostum ${c.name}`, `costume-${idx}`);
    }
  }

  costumeSlots.forEach((s) => s.addEventListener('click', () => pickCostume(Number(s.dataset.costume))));
  costumePills.forEach((p) => p.addEventListener('click', () => pickCostume(Number(p.dataset.costume))));

  /* ========================================================================
     7. INTERACTIVE PRE-SD QUIZ ARENA (5 CURRICULUM QUESTIONS + VOICE!)
     ======================================================================== */
  const QUIZ_QUESTIONS = [
    {
      topic: 'Bahasa Inggris',
      visual: '🐱',
      question: 'Apa bahasa Inggrisnya “kucing”?',
      spoken: 'Apa bahasa Inggrisnya kucing?',
      options: ['bird', 'cat', 'dog'],
      answer: 'cat',
      praise: 'Hebat, Pahlawan! Kucing bahasa Inggrisnya “cat”!',
    },
    {
      topic: 'Berhitung',
      visual: '🍎🍎 + 🍎🍎🍎',
      question: 'Ada 2 apel ditambah 3 apel. Jadi berapa?',
      spoken: 'Ada dua apel ditambah tiga apel. Jadi berapa?',
      options: ['4', '5', '6'],
      answer: '5',
      praise: 'Pintar sekali! 2 ditambah 3 sama dengan 5 apel!',
    },
    {
      topic: 'Bahasa Mandarin',
      visual: '👋🏮',
      question: '“Nǐ hǎo” (你好) artinya apa ya?',
      spoken: 'Ni hao artinya apa ya?',
      options: ['Terima kasih', 'Halo', 'Sampai jumpa'],
      answer: 'Halo',
      praise: 'Wah keren! Nǐ hǎo artinya Halo dalam bahasa Mandarin!',
    },
    {
      topic: 'Tebak Hewan',
      visual: '🥕👂',
      question: 'Hewan apa yang telinganya panjang dan suka wortel?',
      spoken: 'Hewan apa yang telinganya panjang dan suka makan wortel?',
      options: ['Kelinci', 'Gajah', 'Bebek'],
      answer: 'Kelinci',
      praise: 'Benar! Kelinci suka sekali makan wortel!',
    },
    {
      topic: 'Membaca Suku Kata',
      visual: '👕✨',
      question: 'Suku kata BA + JU dibaca...',
      spoken: 'Suku kata BA dan JU dibaca apa ya?',
      options: ['Bola', 'Baju', 'Buku'],
      answer: 'Baju',
      praise: 'Luar biasa! BA + JU dibaca Baju! Kamu sudah siap ke Kota Botanica!',
    },
  ];

  let quizIdx = 0;
  let quizSolved = new Set();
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
    ninoQuizLine.textContent = '“Ayo pilih jawaban yang paling tepat, Pahlawan! Kalau salah boleh coba lagi kok!”';

    // Dots
    quizDotsEl.innerHTML = '';
    QUIZ_QUESTIONS.forEach((_, idx) => {
      const d = document.createElement('span');
      d.className = 'q-dot' + (idx === quizIdx ? ' current' : '') + (quizSolved.has(idx) ? ' done' : '');
      quizDotsEl.appendChild(d);
    });

    // Options
    quizOptionsEl.innerHTML = '';
    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleQuizPick(btn, opt, q));
      quizOptionsEl.appendChild(btn);
    });
  }

  function handleQuizPick(btn, opt, q) {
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
      awardCoins(15, 'Jawaban Kuis Benar!', `quiz-${quizIdx}`, btn);
      // Update dot immediately
      const dots = quizDotsEl.querySelectorAll('.q-dot');
      if (dots[quizIdx]) dots[quizIdx].classList.add('done');
    } else {
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      quizFeedbackEl.hidden = false;
      quizFeedbackEl.className = 'quiz-feedback-bar retry';
      quizFeedbackMsgEl.textContent = 'Hampir tepat! Tidak apa-apa, ayo coba pilih jawaban lain ya!';
      quizNextBtn.hidden = true;
      ninoQuizLine.textContent = '“Tidak ada game over di Superglen! Coba lagi sekali lagi ya!”';
      sfx.playGentleRetry();
    }
  }

  quizNextBtn.addEventListener('click', () => {
    sfx.playPop();
    quizIdx = (quizIdx + 1) % QUIZ_QUESTIONS.length;
    renderQuiz();
  });

  quizSpeakBtn.addEventListener('click', () => {
    const q = QUIZ_QUESTIONS[quizIdx];
    sfx.playPop();
    speakIndonesian(q.spoken);
    awardCoins(5, 'Mendengar Suara Nino', 'voice-quiz', quizSpeakBtn);
  });

  renderQuiz();

  /* ========================================================================
     8. MINI-GAME: JINAKKAN 8 MUSUH KOTA BOTANICA!
     ======================================================================== */
  const ENEMIES = [
    {
      id: 'curut',
      part: 'Part 1',
      name: 'Curut Cemberut',
      img: './assets/enemy-curut.webp',
      wild: 'Mukanya selalu cemberut dan suka bikin ribut.',
      calm: 'Akhirnya bisa tersenyum lebar dan tertawa!',
    },
    {
      id: 'ular',
      part: 'Part 1',
      name: 'Ular Melar',
      img: './assets/enemy-ular.webp',
      wild: 'Badannya melar panjang menghalangi jalan kota.',
      calm: 'Sekarang jadi jembatan seru buat teman-teman!',
    },
    {
      id: 'elang',
      part: 'Part 1',
      name: 'Elang Belang',
      img: './assets/enemy-elang.webp',
      wild: 'Sayapnya dua warna, es dan api yang usil.',
      calm: 'Terbang pelan, mengantar anak-anak pulang!',
    },
    {
      id: 'gorila',
      part: 'Part 1',
      name: 'Gorilla Gembira',
      img: './assets/enemy-gorila.webp',
      wild: 'Kalau terlalu bersemangat, semua jadi berantakan.',
      calm: 'Gembiranya sekarang bikin seisi kota ikut tertawa!',
    },
    {
      id: 'tikus',
      part: 'Part 1',
      name: 'Tikus Rakus',
      img: './assets/enemy-tikus.webp',
      wild: 'Semua makanan di Pasar Botanica mau dihabiskan!',
      calm: 'Sekarang mau berbagi makanan dengan seluruh warga!',
    },
    {
      id: 'cheetah',
      part: 'Part 2',
      name: 'Cheetah Lincah',
      img: './assets/enemy-cheetah.webp',
      wild: 'Larinya secepat kilat di Padang Savana!',
      calm: 'Sekarang jadi teman lomba lari yang sportif!',
    },
    {
      id: 'jerapah',
      part: 'Part 2',
      name: 'Jerapah Serakah',
      img: './assets/enemy-jerapah.webp',
      wild: 'Semua buah di kebun mau dipetik sendiri.',
      calm: 'Sekarang rajin memetik buah untuk dibagi-bagi!',
    },
    {
      id: 'hiu',
      part: 'Part 2',
      name: 'Hiu Biru',
      img: './assets/enemy-hiu.webp',
      wild: 'Penguasa ombak yang usil di teluk pantai.',
      calm: 'Sekarang jadi sahabat berenang di Pantai Botanica!',
    },
  ];

  const tamedSet = new Set();
  const enemyGrid = document.getElementById('enemy-grid');
  const peaceCounter = document.getElementById('peace-counter');
  const peaceFill = document.getElementById('peace-fill');
  const peaceBarWrap = document.getElementById('peace-bar-wrap');
  const peaceVictory = document.getElementById('peace-victory');

  function updatePeaceMeter() {
    const count = tamedSet.size;
    const total = ENEMIES.length;
    peaceCounter.textContent = count === total
      ? '8 / 8 · Kota Botanica Damai! 🎉'
      : `${count} / ${total} Dijinakkan`;
    peaceFill.style.width = `${(count / total) * 100}%`;
    peaceBarWrap.setAttribute('aria-valuenow', String(count));
    peaceVictory.hidden = count !== total;
  }

  ENEMIES.forEach((enemy) => {
    const card = document.createElement('article');
    card.className = 'enemy-card reveal';
    card.innerHTML = `
      <span class="enemy-part-badge">${enemy.part}</span>
      <span class="enemy-heart-badge" aria-hidden="true">💛</span>
      <div class="enemy-art">
        <img src="${enemy.img}" alt="${enemy.name}">
      </div>
      <h3>${enemy.name}</h3>
      <p class="enemy-line">${enemy.wild}</p>
      <button type="button" class="tame-btn">✨ Jinakkan!</button>
    `;

    const lineEl = card.querySelector('.enemy-line');
    const btn = card.querySelector('.tame-btn');

    btn.addEventListener('click', () => {
      const nowTamed = !tamedSet.has(enemy.id);
      if (nowTamed) {
        tamedSet.add(enemy.id);
        card.classList.add('is-tamed');
        lineEl.textContent = enemy.calm;
        btn.textContent = '✓ Sudah Jadi Teman';
        sfx.playTameSparkle();
        awardCoins(10, `${enemy.name} Dijinakkan!`, `tame-${enemy.id}`, btn);

        if (tamedSet.size === ENEMIES.length) {
          sfx.playVictory();
          spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 55);
          awardCoins(30, 'Semua Musuh Damai! 🏆', 'tame-all');
        }
      } else {
        tamedSet.delete(enemy.id);
        card.classList.remove('is-tamed');
        lineEl.textContent = enemy.wild;
        btn.textContent = '✨ Jinakkan!';
        sfx.playPop();
      }
      updatePeaceMeter();
    });

    enemyGrid.appendChild(card);
    revealObserver.observe(card);
  });

  /* ========================================================================
     9. LIVE "COBA NAMA SI KECIL" PERSONAL MAGIC PREVIEW
     ======================================================================== */
  const childNameInput = document.getElementById('child-name-input');
  const parentMsgInput = document.getElementById('parent-msg-input');
  const rolePills = document.querySelectorAll('#parent-role-pills .role-pill');
  const previewSuperName = document.getElementById('preview-super-name');
  const previewEndingTitle = document.getElementById('preview-ending-title');
  const previewEndingMsg = document.getElementById('preview-ending-msg');
  const speakHeroNameBtn = document.getElementById('speak-hero-name-btn');

  let currentParentRole = 'Ayah';

  function sanitizeName(raw) {
    const clean = (raw || '').trim();
    if (!clean) return 'Raka';
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }

  function updateNameMagic() {
    const name = sanitizeName(childNameInput.value);
    const msg = (parentMsgInput.value || '').trim() || 'bermimpilah dan berimajinasilah sepuas kamu.';
    previewSuperName.textContent = `Super ${name}`;
    previewEndingTitle.textContent = `Dari ${currentParentRole}, untuk ${name}.`;
    previewEndingMsg.textContent = `${name}, ${msg}`;
  }

  childNameInput.addEventListener('input', updateNameMagic);
  parentMsgInput.addEventListener('input', updateNameMagic);

  rolePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      currentParentRole = pill.dataset.role;
      rolePills.forEach((p) => p.classList.toggle('active', p === pill));
      sfx.playPop();
      updateNameMagic();
    });
  });

  speakHeroNameBtn.addEventListener('click', () => {
    const name = sanitizeName(childNameInput.value);
    sfx.playPop();
    speakIndonesian(`Cepat ke pasar, Super ${name}! Warga Kota Botanica butuh bantuanmu!`);
    awardCoins(10, `Nino Memanggil Super ${name}!`, 'name-magic-voice', speakHeroNameBtn);
  });

  updateNameMagic();

  /* ========================================================================
     10. AUTHENTIC GLEN VIDEO PLAY/PAUSE TOGGLE
     ======================================================================== */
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
     11. SAWERIA INTERACTIVE TREAT PICKER & LIVE DINDING PAHLAWAN
     ======================================================================== */
  const TREATS = [
    {
      icon: '🍦',
      price: 'Rp 15.000',
      label: 'Es Krim Glen',
      tier: 'Pendukung Es Krim Glen',
      impact: '🍦 <strong>Dampaknya:</strong> Membantu biaya server harian supaya ratusan anak Indonesia bisa main lancar tanpa iklan!',
    },
    {
      icon: '☕',
      price: 'Rp 35.000',
      label: 'Kopi Begadang Daddy',
      tier: 'Pendukung Kopi Begadang',
      impact: '☕ <strong>Dampaknya:</strong> Menemani Daddy mengembangkan fitur baru, kostum baru, dan memastikan game tetap mulus di semua HP!',
    },
    {
      icon: '🎙️',
      price: 'Rp 75.000',
      label: 'Suara & Kuis Baru',
      tier: 'Sponsor Suara Karakter',
      impact: '🎙️ <strong>Dampaknya:</strong> Membantu menambah puluhan soal kuis pra-SD baru dan sulih suara Nino, Aara, dan teman-teman!',
    },
    {
      icon: '🏰',
      price: 'Rp 150.000',
      label: 'Sponsor Chapter Baru',
      tier: 'Sponsor Kota Botanica',
      impact: '🏰 <strong>Dampaknya:</strong> Ikut mewujudkan peta petualangan baru, bos lucu baru, dan cerita seru di Part 2 & Part 3!',
    },
  ];

  const treatBtns = document.querySelectorAll('.treat-btn');
  const treatImpactEl = document.getElementById('treat-impact');
  const saweriaMainCta = document.getElementById('saweria-main-cta');
  const plaqueTierEl = document.getElementById('plaque-tier');
  const donorNameInput = document.getElementById('donor-name-input');
  const previewWallBtn = document.getElementById('preview-wall-btn');
  const plaqueNameEl = document.getElementById('plaque-name');
  const heroWallTrack = document.getElementById('hero-wall-track');

  let selectedTreat = TREATS[1];
  let userWallName = '';

  const BASE_HERO_WALL = [
    'Keluarga Ayah & Bunda',
    'Sahabat Kota Botanica',
    'Pendukung Mimpi Anak',
    'Namamu bisa di sini',
    'Pahlawan Tanpa Iklan',
    'Traktir Daddy & Glen',
  ];

  function renderHeroWall() {
    const names = [...BASE_HERO_WALL];
    if (userWallName) {
      names.splice(1, 0, userWallName);
      names.splice(5, 0, userWallName);
    }
    // Duplicate list for seamless infinite CSS marquee
    const fullList = [...names, ...names];
    heroWallTrack.innerHTML = fullList
      .map((name) => {
        const isUser = userWallName && name === userWallName;
        return `<span class="wall-chip ${isUser ? 'is-user-preview' : ''}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#D41E24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z"></path></svg>
          ${name.replace(/[<>&"]/g, '')}
        </span>`;
      })
      .join('');
  }

  function selectTreat(idx, withSound = true) {
    selectedTreat = TREATS[idx];
    treatBtns.forEach((b) => {
      const isSel = Number(b.dataset.treat) === idx;
      b.classList.toggle('selected', isSel);
      b.setAttribute('aria-checked', String(isSel));
    });
    treatImpactEl.innerHTML = selectedTreat.impact;
    plaqueTierEl.textContent = selectedTreat.tier;
    saweriaMainCta.textContent = `♥ Traktir lewat Saweria (${selectedTreat.price})`;
    if (withSound) sfx.playPop();
  }

  treatBtns.forEach((b) => b.addEventListener('click', () => selectTreat(Number(b.dataset.treat))));

  function applyWallPreview() {
    const clean = (donorNameInput.value || '').trim();
    userWallName = clean || 'Keluarga Pahlawan';
    plaqueNameEl.textContent = userWallName;
    renderHeroWall();
    sfx.playVictory();
    awardCoins(20, 'Tampil di Dinding Pahlawan! ♥', 'hero-wall-preview', previewWallBtn);
  }

  donorNameInput.addEventListener('input', () => {
    const clean = (donorNameInput.value || '').trim();
    plaqueNameEl.textContent = clean || 'Namamu bisa tampil di sini';
  });

  donorNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyWallPreview();
    }
  });

  previewWallBtn.addEventListener('click', applyWallPreview);

  saweriaMainCta.addEventListener('click', () => {
    sfx.playVictory();
    const rect = saweriaMainCta.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top, 36, ['#FFC93C', '#FFFFFF', '#FFE694', '#45B058']);
  });

  renderHeroWall();
})();
