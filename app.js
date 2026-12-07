/* ==========================================================================
   SUPERGLEN — Awwwards Scroll-Choreographed Motion Engine
   1. Sticky 3-Act Pinned Hero + Circular Wipes + Z-Layer Occlusion Type
   2. Liquid Spotlight Touch Reveal (Glen Asli <-> Superglen 3D)
   3. Interactive 3D World Map Camera (Pan / Tilt / Zoom Pins)
   4. 3D Curved Perspective Gallery (Safe iOS Horizontal Scroll)
   5. Physics Impulse Momentum 8-Boss Arena
   6. Voice Quiz (4+) & Custom Traktir Daddy & Superglen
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
  document.querySelectorAll('[data-wa-share]').forEach((a) => {
    a.href = waShareHref;
    a.addEventListener('click', () => {
      const r = a.getBoundingClientRect();
      if (typeof burst === 'function') burst(r.left + r.width / 2, r.top + r.height / 2, 22);
      if (typeof addCoins === 'function') addCoins(15, 'Makasih sudah bagikan ke WA!', 'wa-share');
    });
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const range01 = (v, a, b) => clamp01((v - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ========================================================================
     1. WEB AUDIO SYNTHESIZER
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
    tone(f, dur, type = 'sine', vol = 0.1, delay = 0, endF = null) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, t);
      if (endF) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endF), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }
    pop() { this.tone(460, 0.08, 'triangle', 0.1, 0, 760); }
    coin() { this.tone(988, 0.08, 'sine', 0.1, 0); this.tone(1319, 0.18, 'sine', 0.11, 0.07); }
    laser() { this.tone(1220, 0.18, 'sawtooth', 0.06, 0, 320); this.tone(860, 0.16, 'triangle', 0.08, 0.04, 1500); }
    rocket() { this.tone(180, 0.42, 'sawtooth', 0.06, 0, 820); this.tone(360, 0.36, 'triangle', 0.07, 0.04, 1120); }
    bike() { this.tone(1568, 0.12, 'sine', 0.1, 0); this.tone(2093, 0.12, 'sine', 0.07, 0.02); this.tone(1568, 0.15, 'sine', 0.1, 0.15); }
    splash() { this.tone(360, 0.12, 'sine', 0.09, 0, 680); this.tone(540, 0.14, 'sine', 0.08, 0.08, 920); }
    tame() { [523, 659, 784, 1047].forEach((n, i) => this.tone(n, 0.15, 'triangle', 0.1, i * 0.055)); }
    win() { [523, 659, 784, 1047, 1319].forEach((n, i) => this.tone(n, 0.24, 'triangle', 0.11, i * 0.075)); }
    retry() { this.tone(330, 0.11, 'sine', 0.08, 0, 280); this.tone(280, 0.14, 'sine', 0.08, 0.09, 240); }
  }

  const sfx = new SoundFX();

  function speakID(text) {
    if (!sfx.on || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.rate = 0.96;
      u.pitch = 1.1;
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
    soundBtn.setAttribute('aria-pressed', String(sfx.on));
    icoOn.hidden = !sfx.on;
    icoOff.hidden = sfx.on;
    if (sfx.on) sfx.coin();
    else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  });

  /* ========================================================================
     2. CONFETTI / SPARKLE PARTICLE ENGINE (0% Idle CPU)
     ======================================================================== */
  const canvas = document.getElementById('fx-canvas');
  const ctx2d = canvas.getContext('2d');
  let particles = [];
  let fxRaf = 0;

  function resizeFx() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resizeFx();
  window.addEventListener('resize', resizeFx, { passive: true });

  function burst(x, y, count = 22, colors = ['#FFE156', '#F43F30', '#10B981', '#0EA5E9', '#FFFFFF']) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const sp = 3 + Math.random() * 6.5;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3,
        sz: 5 + Math.random() * 5, c: colors[i % colors.length],
        r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.25, life: 1, circ: i % 3 === 0,
      });
    }
    if (!fxRaf) fxRaf = requestAnimationFrame(tickFx);
  }

  function tickFx() {
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.vx *= 0.985; p.r += p.vr; p.life -= 0.022;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx2d.save();
      ctx2d.globalAlpha = Math.max(0, p.life);
      ctx2d.translate(p.x, p.y);
      ctx2d.rotate(p.r);
      ctx2d.fillStyle = p.c;
      if (p.circ) { ctx2d.beginPath(); ctx2d.arc(0, 0, p.sz * 0.52, 0, Math.PI * 2); ctx2d.fill(); }
      else { ctx2d.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz * 0.65); }
      ctx2d.restore();
    }
    fxRaf = particles.length ? requestAnimationFrame(tickFx) : 0;
  }

  /* ========================================================================
     3. HERO COINS HUD & SAFE HORIZONTAL SCROLL
     ======================================================================== */
  let coins = 0, toastT = 0;
  const rewarded = new Set();
  const coinPill = document.getElementById('coin-pill');
  const coinCount = document.getElementById('coin-count');
  const toastEl = document.getElementById('coin-toast');
  const toastText = document.getElementById('coin-toast-text');

  function addCoins(amt, label, key = null, el = null) {
    if (key && rewarded.has(key)) return;
    if (key) rewarded.add(key);
    coins += amt;
    coinCount.textContent = String(coins);
    coinPill.classList.remove('bump');
    void coinPill.offsetWidth;
    coinPill.classList.add('bump');
    toastText.textContent = `+${amt} Koin · ${label}`;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2000);
    if (el) {
      const r = el.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 16);
    }
  }

  coinPill.addEventListener('click', () => {
    sfx.coin();
    toastText.textContent = coins ? `Total ${coins} Koin Pahlawan!` : 'Sentuh monster, foto Glen, peta & kuis untuk Koin!';
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2200);
  });

  function centerInContainer(container, child) {
    if (!container || !child) return;
    const left = child.offsetLeft - (container.clientWidth - child.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }

  /* ========================================================================
     4. ACT 1 TOUCHABLE MONSTER BATTLE INSIDE STICKY CINEMA HERO
     ======================================================================== */
  const pinnedGlen = document.getElementById('pinned-glen');
  const actorElang = document.getElementById('actor-elang');
  const actorTikus = document.getElementById('actor-tikus');
  const tagElang = document.getElementById('tag-elang');
  const tagTikus = document.getElementById('tag-tikus');
  const cinemaBeam = document.getElementById('cinema-beam');
  const actPill = document.getElementById('act-pill');

  const heroTamed = { elang: false, tikus: false };

  function zapHeroMonster(which) {
    if (heroTamed.elang && heroTamed.tikus) {
      heroTamed.elang = false;
      heroTamed.tikus = false;
      actorElang.classList.remove('happy');
      actorTikus.classList.remove('happy');
      tagElang.textContent = 'Elang Belang 😠';
      tagTikus.textContent = 'Tikus Rakus 😠';
      actPill.textContent = '⚡ Monster balik lagi! Sentuh untuk jinakkan!';
      sfx.pop();
      return;
    }

    const key = which || (!heroTamed.tikus ? 'tikus' : 'elang');
    const el = key === 'elang' ? actorElang : actorTikus;
    const tag = key === 'elang' ? tagElang : tagTikus;

    pinnedGlen.classList.remove('zapping');
    cinemaBeam.classList.remove('fire-left', 'fire-right');
    void pinnedGlen.offsetWidth;
    pinnedGlen.classList.add('zapping');
    cinemaBeam.classList.add(key === 'elang' ? 'fire-left' : 'fire-right');
    sfx.laser();

    el.classList.add('hit');
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.45, 24, ['#FFE156', '#38BDF8', '#34D399', '#FFFFFF']);

    setTimeout(() => {
      el.classList.remove('hit');
      heroTamed[key] = true;
      el.classList.add('happy');
      tag.textContent = key === 'elang' ? 'Elang Belang 😊💛' : 'Tikus Rakus 😊💛';
      sfx.tame();
      addCoins(15, key === 'elang' ? 'Elang Jinak!' : 'Tikus Rakus Damai!', `act1-${key}`);
      if (heroTamed.elang && heroTamed.tikus) {
        actPill.textContent = '💛 Semua Damai! Scroll ke bawah lihat aksi terbang!';
        sfx.win();
        burst(window.innerWidth / 2, window.innerHeight * 0.42, 42);
      } else {
        actPill.textContent = key === 'elang' ? '💛 Elang jinak! Sentuh Tikus Rakus!' : '💛 Tikus damai! Sentuh Elang Belang!';
      }
    }, 220);
  }

  actorElang.addEventListener('click', () => zapHeroMonster('elang'));
  actorTikus.addEventListener('click', () => zapHeroMonster('tikus'));
  pinnedGlen.addEventListener('click', () => zapHeroMonster());

  /* ========================================================================
     5. STICKY 3-ACT SCROLL CHOREOGRAPHY + FULL-PAGE PARALLAX (60FPS LERP!)
     ======================================================================== */
  const cinemaTrack = document.getElementById('mulai');
  const bgAct2 = document.getElementById('bg-act-2');
  const bgAct3 = document.getElementById('bg-act-3');
  const cinemaCity = document.getElementById('cinema-city');
  const occ1 = document.getElementById('occ-1');
  const occ2 = document.getElementById('occ-2');
  const occ3 = document.getElementById('occ-3');
  const pinnedFlames = document.getElementById('pinned-flames');
  const actorNino = document.getElementById('actor-nino');
  const actorAara = document.getElementById('actor-aara');
  const orbitBadges = document.getElementById('orbit-badges');
  const dot1 = document.getElementById('dot-1');
  const dot2 = document.getElementById('dot-2');
  const dot3 = document.getElementById('dot-3');
  const cinemaHeadline = document.getElementById('cinema-headline');
  const cinemaSub = document.getElementById('cinema-sub');
  const scrollCue = document.getElementById('scroll-cue');
  const progressBar = document.getElementById('scroll-progress-bar');

  const scrollYNodes = [...document.querySelectorAll('section:not(#mulai) [data-scroll-y]')];
  const scrollXNodes = [...document.querySelectorAll('[data-scroll-x]')];

  // Subtle stars inside Section 5
  const supHearts = document.getElementById('support-hearts');
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span');
    s.className = 'sup-star';
    s.textContent = i % 2 === 0 ? '★' : '♥';
    s.style.left = `${(i * 19 + 4) % 94}%`;
    s.style.top = `${(i * 29 + 5) % 90}%`;
    s.style.fontSize = `${18 + (i % 4) * 7}px`;
    supHearts.appendChild(s);
  }

  let tmx = 0, tmy = 0, cmx = 0, cmy = 0;
  let smoothP = 0;
  let lastAct = 1;

  cinemaTrack.addEventListener('pointermove', (e) => {
    if (reducedMotion.matches) return;
    tmx = (e.clientX / window.innerWidth) * 2 - 1;
    tmy = (e.clientY / window.innerHeight) * 2 - 1;
  });
  cinemaTrack.addEventListener('pointerleave', () => { tmx = 0; tmy = 0; });

  window.addEventListener('deviceorientation', (e) => {
    if (reducedMotion.matches || e.gamma === null || e.beta === null) return;
    tmx = Math.max(-1, Math.min(1, e.gamma / 28));
    tmy = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  }, { passive: true });

  function updateChoreography() {
    const sy = window.scrollY || 0;
    const vh = window.innerHeight || 800;
    const maxS = Math.max(1, document.documentElement.scrollHeight - vh);
    progressBar.style.width = `${Math.min(100, (sy / maxS) * 100).toFixed(2)}%`;

    if (!reducedMotion.matches) {
      cmx = lerp(cmx, tmx, 0.085);
      cmy = lerp(cmy, tmy, 0.085);

      // Compute normalized scroll progress p (0..1) inside the sticky 3-Act hero
      const trackRect = cinemaTrack.getBoundingClientRect();
      const scrollable = Math.max(1, cinemaTrack.offsetHeight - vh);
      const targetP = clamp01(-trackRect.top / scrollable);
      smoothP = lerp(smoothP, targetP, 0.16);
      const p = smoothP;

      // 1. CREMA-Style Expanding Circular Background Wipes!
      const wipe2 = range01(p, 0.24, 0.50);
      const wipe3 = range01(p, 0.62, 0.86);
      bgAct2.style.clipPath = `circle(${(wipe2 * 140).toFixed(1)}% at 50% 48%)`;
      bgAct3.style.clipPath = `circle(${(wipe3 * 140).toFixed(1)}% at 50% 48%)`;

      // City silhouette gently drops away as Superglen takes off
      cinemaCity.style.transform = `translate3d(${(cmx * -14).toFixed(1)}px, ${(p * 90).toFixed(1)}px, 0) scale(${(1 + p * 0.12).toFixed(3)})`;

      // 2. Z-LAYER OCCLUSION TYPOGRAPHY (Gliding BEHIND Superglen!)
      const o1Out = range01(p, 0.18, 0.40);
      occ1.style.opacity = String(1 - o1Out);
      occ1.style.transform = `translate3d(${(cmx * -18 - o1Out * 120).toFixed(1)}px, ${(cmy * -10 - o1Out * 40).toFixed(1)}px, 0) scale(${(1 + o1Out * 0.18).toFixed(3)})`;

      const o2In = range01(p, 0.28, 0.46);
      const o2Out = range01(p, 0.60, 0.78);
      const o2Op = o2In * (1 - o2Out);
      occ2.style.opacity = o2Op.toFixed(3);
      occ2.style.transform = `translate3d(${(cmx * -16 + (1 - o2In) * 90 - o2Out * 90).toFixed(1)}px, ${(cmy * -8).toFixed(1)}px, 0) scale(${(0.92 + o2In * 0.12).toFixed(3)})`;

      const o3In = range01(p, 0.66, 0.86);
      occ3.style.opacity = o3In.toFixed(3);
      occ3.style.transform = `translate3d(${(cmx * -14).toFixed(1)}px, ${((1 - o3In) * 60).toFixed(1)}px, 0) scale(${(0.88 + o3In * 0.14).toFixed(3)})`;

      // 3. PINNED SUPERGLEN 3D CHOREOGRAPHY (Tilts into flight in Act 2, settles in Act 3!)
      const flyArc = Math.sin(range01(p, 0.25, 0.82) * Math.PI); // 0 -> 1 -> 0 smooth bell curve!
      const glenScale = 1 + flyArc * 0.12;
      const glenRot = -flyArc * 8 + cmx * 4;
      const glenY = -flyArc * 26 + cmy * 10;
      const glenX = cmx * 16;
      pinnedGlen.style.transform = `translate3d(${glenX.toFixed(1)}px, ${glenY.toFixed(1)}px, 0) rotate(${glenRot.toFixed(1)}deg) scale(${glenScale.toFixed(3)})`;

      // Scroll-synced Rocket Thruster Flames ignite during Act 2 flight!
      pinnedFlames.style.opacity = flyArc.toFixed(2);
      pinnedFlames.style.transform = `translateX(-50%) scale(${(0.3 + flyArc * 0.85).toFixed(2)})`;

      // 4. ACT 1 MONSTERS SWOOP OUT IN 3D DEPTH AS ACT 2 BEGINS
      const mOut = range01(p, 0.22, 0.48);
      const mOp = 1 - mOut;
      actorElang.style.opacity = mOp.toFixed(3);
      actorElang.style.pointerEvents = mOp > 0.35 ? 'auto' : 'none';
      actorElang.style.transform = `translate3d(${(-mOut * 160 + cmx * 24).toFixed(1)}px, ${(-mOut * 90 + cmy * 12).toFixed(1)}px, 0) scale(${(1 - mOut * 0.35).toFixed(3)}) rotate(${(-mOut * 18).toFixed(1)}deg)`;

      actorTikus.style.opacity = mOp.toFixed(3);
      actorTikus.style.pointerEvents = mOp > 0.35 ? 'auto' : 'none';
      actorTikus.style.transform = `translate3d(${(mOut * 160 + cmx * 20).toFixed(1)}px, ${(mOut * 80 + cmy * 10).toFixed(1)}px, 0) scale(${(1 - mOut * 0.35).toFixed(3)}) rotate(${(mOut * 16).toFixed(1)}deg)`;

      // 5. ACT 2–3 FRIENDS (NINO & AARA) ORBIT IN WITH 3D PERSPECTIVE!
      const fIn = range01(p, 0.34, 0.58);
      actorNino.style.opacity = fIn.toFixed(3);
      actorNino.style.transform = `translate3d(${((1 - fIn) * -130 + cmx * 22).toFixed(1)}px, ${((1 - fIn) * 60 + cmy * 8).toFixed(1)}px, 0) rotateY(${((1 - fIn) * 35).toFixed(1)}deg) scale(${(0.75 + fIn * 0.25).toFixed(3)})`;

      actorAara.style.opacity = fIn.toFixed(3);
      actorAara.style.transform = `translate3d(${((1 - fIn) * 130 + cmx * 18).toFixed(1)}px, ${((1 - fIn) * 60 + cmy * 8).toFixed(1)}px, 0) rotateY(${((1 - fIn) * -35).toFixed(1)}deg) scale(${(0.75 + fIn * 0.25).toFixed(3)})`;

      // 6. ACT 3 ORBITING TRUST CHIPS FAN OUT!
      const bIn = range01(p, 0.68, 0.90);
      orbitBadges.style.opacity = bIn.toFixed(3);
      orbitBadges.style.transform = `scale(${(0.84 + bIn * 0.16).toFixed(3)})`;

      // Update Act Indicators & Copy smoothly
      const currentAct = p < 0.34 ? 1 : p < 0.68 ? 2 : 3;
      if (currentAct !== lastAct) {
        lastAct = currentAct;
        dot1.classList.toggle('active', currentAct === 1);
        dot2.classList.toggle('active', currentAct === 2);
        dot3.classList.toggle('active', currentAct === 3);

        if (currentAct === 1) {
          if (!(heroTamed.elang && heroTamed.tikus)) actPill.textContent = '⚡ Sentuh Monster untuk Jinakkan!';
          cinemaHeadline.innerHTML = 'Main jadi pahlawan, <span>pulang bawa ilmu.</span>';
          cinemaSub.textContent = 'Game 3D gratis usia 4+ · Tanpa iklan · Langsung di browser HP.';
          scrollCue.textContent = '↓ Scroll pelan lihat aksinya';
        } else if (currentAct === 2) {
          actPill.textContent = '🚀 Roket Menyala · Jelajah Kota Botanica!';
          cinemaHeadline.innerHTML = 'Terbang, bermain, <span>sambil belajar.</span>';
          cinemaSub.textContent = 'Berhitung, membaca, Inggris & Mandarin bersama Nino & Aara.';
          scrollCue.textContent = '↓ Terus scroll ke kisah kami';
        } else {
          actPill.textContent = '🛡️ 100% Aman & Gratis untuk Anak 4+';
          cinemaHeadline.innerHTML = 'Seru buat anak, <span>tenang buat ortu.</span>';
          cinemaSub.textContent = 'Nol iklan, nol top-up, nol game over, nol kekerasan.';
          scrollCue.textContent = '↓ Lanjut ke Kisah Daddy & Glen';
        }
      }

      // 7. Full-page parallax elements below the hero
      for (const el of scrollYNodes) {
        const sec = el.closest('section') || el.parentElement;
        const r = sec.getBoundingClientRect();
        if (r.bottom > -80 && r.top < vh + 80) {
          const sp = Number(el.dataset.scrollY || 0);
          el.style.transform = `translate3d(0, ${(((r.top + r.height * 0.5) - vh * 0.5) * sp).toFixed(1)}px, 0)`;
        }
      }

      for (const el of scrollXNodes) {
        const par = el.parentElement;
        const r = par.getBoundingClientRect();
        if (r.bottom > -80 && r.top < vh + 80) {
          const sp = Number(el.dataset.scrollX || 0);
          el.style.transform = `translate3d(${((vh - r.top) * sp).toFixed(1)}px, 0, 0)`;
        }
      }
    }

    requestAnimationFrame(updateChoreography);
  }
  requestAnimationFrame(updateChoreography);

  // Scroll Reveal
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); revealObs.unobserve(en.target); }
    });
  }, { threshold: 0.04, rootMargin: '0px 0px 80px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el));

  /* ========================================================================
     6. SECTION 2: LIQUID SPOTLIGHT REVEAL (REAL GLEN <-> 3D SUPERGLEN!)
     ======================================================================== */
  const liquidCard = document.getElementById('liquid-card');
  const liquidMask = document.getElementById('liquid-mask');
  const liquidRing = document.getElementById('liquid-ring');
  const liquidToggleBtn = document.getElementById('liquid-toggle-btn');
  let liquidExpanded = false;

  function setLiquidPos(clientX, clientY) {
    if (liquidExpanded) return;
    const r = liquidCard.getBoundingClientRect();
    const xPct = clamp01((clientX - r.left) / r.width) * 100;
    const yPct = clamp01((clientY - r.top) / r.height) * 100;
    liquidMask.style.setProperty('--mx', `${xPct.toFixed(1)}%`);
    liquidMask.style.setProperty('--my', `${yPct.toFixed(1)}%`);
    liquidMask.style.setProperty('--mr', '30%');
    liquidRing.style.setProperty('--mx', `${xPct.toFixed(1)}%`);
    liquidRing.style.setProperty('--my', `${yPct.toFixed(1)}%`);
  }

  liquidCard.addEventListener('pointermove', (e) => {
    setLiquidPos(e.clientX, e.clientY);
    addCoins(10, 'Transformasi Glen → Superglen!', 'liquid-reveal');
  });

  liquidCard.addEventListener('pointerdown', (e) => {
    if (e.target === liquidToggleBtn) return;
    setLiquidPos(e.clientX, e.clientY);
    sfx.pop();
    addCoins(10, 'Transformasi Glen → Superglen!', 'liquid-reveal', liquidRing);
  });

  liquidToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    liquidExpanded = !liquidExpanded;
    liquidMask.style.setProperty('--mr', liquidExpanded ? '140%' : '26%');
    liquidRing.style.opacity = liquidExpanded ? '0' : '1';
    liquidToggleBtn.textContent = liquidExpanded ? 'Lihat Glen Asli' : 'Buka Penuh';
    sfx.tame();
    addCoins(10, 'Transformasi Glen → Superglen!', 'liquid-reveal', liquidToggleBtn);
  });

  // Glen Video Play/Pause
  const glenVideo = document.getElementById('glen-video');
  const videoFab = document.getElementById('video-fab');
  if (glenVideo && videoFab) {
    videoFab.addEventListener('click', () => {
      if (glenVideo.paused) { glenVideo.play().catch(() => {}); videoFab.textContent = '⏸'; }
      else { glenVideo.pause(); videoFab.textContent = '▶'; }
      sfx.pop();
    });
  }

  /* ========================================================================
     7. SECTION 3: INTERACTIVE 3D CLOSE-UP LANDMARK CAMERA (REAL GAME SHOTS!)
     ======================================================================== */
  const MAP_LOCS = [
    {
      badge: '🏯 Gedung Barongsai Tua',
      title: '🏯 Gedung Barongsai Tua',
      desc: 'Bangunan berkepala Barongsai ikonik di atas bukit pinus — tempat rahasia kostum super Glen & lab Nino!',
      img: './assets/world-bukit.webp',
      cam: 'rotateX(4deg) rotateY(-4deg) scale(1.04)',
      sfx: 'tame',
    },
    {
      badge: '🕰️ Alun-Alun & Menara Jam',
      title: '🕰️ Alun-Alun & Menara Jam',
      desc: 'Pusat keramaian Kota Botanica dengan menara jam, air mancur, koin melayang & gerbang lomba seru!',
      img: './assets/world-alun.webp',
      cam: 'rotateX(5deg) rotateY(4deg) scale(1.05)',
      sfx: 'coin',
    },
    {
      badge: '🍎 Pasar Botanica',
      title: '🍎 Pasar Botanica',
      desc: 'Kios warna-warni tempat warga berbelanja — dan lokasi misi seru menjinakkan Tikus Rakus!',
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
  const mapBtns = document.querySelectorAll('.mp-btn');

  function playSfxName(name) {
    if (name === 'rocket') sfx.rocket();
    else if (name === 'laser') sfx.laser();
    else if (name === 'bike') sfx.bike();
    else if (name === 'splash') sfx.splash();
    else if (name === 'tame') sfx.tame();
    else if (name === 'coin') sfx.coin();
    else sfx.pop();
  }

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
    mapBtns.forEach((b) => {
      const on = Number(b.dataset.pin) === idx;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    playSfxName(loc.sfx);
    addCoins(5, loc.title, `map-${idx}`);
  }

  mapBtns.forEach((b) => b.addEventListener('click', () => focusMapPin(Number(b.dataset.pin))));
  // Preload all 5 close-up landmark shots for instant zero-lag switching
  MAP_LOCS.forEach((l) => { const im = new Image(); im.src = l.img; });

  /* ========================================================================
     8. SECTION 3B: 3D PERSPECTIVE CURVED GALLERY (UNLISTED PAINTINGS STYLE)
     ======================================================================== */
  const GALLERY_ITEMS = [
    { id: 'fly', pill: '🚀 Terbang', tag: 'Favorit Anak', title: 'Terbang dengan Roket', desc: 'Melesat tinggi di langit Kota Botanica!', img: './assets/feat-fly.webp', sfx: 'rocket', sfxTxt: '🔊 Roket' },
    { id: 'laser', pill: '⚡ Lawan Bos', tag: 'Nol Kekerasan', title: 'Sinar Kebaikan', desc: 'Jinakkan Elang Belang & bos usil jadi sahabat.', img: './assets/feat-laser.webp', sfx: 'laser', sfxTxt: '🔊 Sinar' },
    { id: 'quiz', pill: '📚 Kuis 4+', tag: 'Favorit Ortu', title: 'Belajar Sambil Main', desc: 'Berhitung, membaca, Inggris & Mandarin bersuara.', img: './assets/feat-quiz.webp', sfx: 'coin', sfxTxt: '🔊 Koin' },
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
      addCoins(5, GALLERY_ITEMS[i].title, `g-${GALLERY_ITEMS[i].id}`);
    }
  }

  GALLERY_ITEMS.forEach((it, idx) => {
    const p = document.createElement('button');
    p.type = 'button';
    p.className = 'jump-pill' + (idx === 0 ? ' active' : '');
    p.textContent = it.pill;
    p.addEventListener('click', () => jumpGallery(idx, true));
    worldPills.appendChild(p);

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

  // 4-Costume Switcher
  const COSTUMES = [
    ['Merah Klasik', 'Kostum Barongsai pertama dari imajinasi Glen — ikonik & siap terbang!'],
    ['Emas Berkilau', 'Kostum Barongsai Emas dari koin hasil membantu warga Botanica!'],
    ['Merah Putih', 'Semangat pahlawan Indonesia saat melesat di langit Botanica!'],
    ['Hologram Neon', 'Teknologi rahasia lab Nino dengan aura cahaya keren!'],
  ];
  const cTitle = document.getElementById('costume-title');
  const cCopy = document.getElementById('costume-copy');
  const cSlots = document.querySelectorAll('.c-slot');
  const cPills = document.querySelectorAll('.c-pill');

  function pickCostume(i) {
    cTitle.textContent = COSTUMES[i][0];
    cCopy.textContent = COSTUMES[i][1];
    cSlots.forEach((s) => s.classList.toggle('selected', Number(s.dataset.costume) === i));
    cPills.forEach((p) => p.classList.toggle('selected', Number(p.dataset.costume) === i));
    sfx.tame();
    addCoins(5, `Kostum ${COSTUMES[i][0]}`, `cos-${i}`, cPills[i]);
  }
  cSlots.forEach((s) => s.addEventListener('click', () => pickCostume(Number(s.dataset.costume))));
  cPills.forEach((p) => p.addEventListener('click', () => pickCostume(Number(p.dataset.costume))));

  /* ========================================================================
     9. SECTION 4: PLAYBOX — VOICE QUIZ (4+) & LUSION PHYSICS 8-BOS ARENA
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

  // Voice Quiz
  const QUESTIONS = [
    { topic: 'Bahasa Inggris', emo: '🐱', text: 'Apa bahasa Inggrisnya “kucing”?', spk: 'Apa bahasa Inggrisnya kucing?', opts: ['bird', 'cat', 'dog'], ans: 'cat', ok: 'Betul! Kucing itu “cat”!' },
    { topic: 'Berhitung', emo: '🍎🍎 + 🍎🍎🍎', text: '2 apel ditambah 3 apel jadi berapa?', spk: 'Dua apel ditambah tiga apel jadi berapa?', opts: ['4', '5', '6'], ans: '5', ok: 'Pintar! 2 + 3 = 5 apel!' },
    { topic: 'Mandarin', emo: '👋🏮', text: '“Nǐ hǎo” (你好) artinya apa?', spk: 'Ni hao artinya apa?', opts: ['Terima kasih', 'Halo', 'Sampai jumpa'], ans: 'Halo', ok: 'Keren! Nǐ hǎo artinya Halo!' },
    { topic: 'Tebak Hewan', emo: '🥕👂', text: 'Hewan telinga panjang suka wortel?', spk: 'Hewan apa yang telinganya panjang dan suka wortel?', opts: ['Kelinci', 'Gajah', 'Bebek'], ans: 'Kelinci', ok: 'Tepat! Kelinci suka wortel!' },
  ];

  let qi = 0, answered = false;
  const qDone = new Set();
  const qTopic = document.getElementById('q-topic');
  const qDots = document.getElementById('q-dots');
  const qEmoji = document.getElementById('q-emoji');
  const qText = document.getElementById('q-text');
  const qOpts = document.getElementById('q-opts');
  const qFb = document.getElementById('q-feedback');
  const qFbTxt = document.getElementById('q-feedback-text');
  const qNext = document.getElementById('q-next-btn');
  const ninoBox = document.getElementById('nino-box');
  const ninoLine = document.getElementById('nino-line');

  function renderQuiz() {
    const q = QUESTIONS[qi];
    answered = false;
    qTopic.textContent = q.topic;
    qEmoji.textContent = q.emo;
    qText.textContent = q.text;
    qFb.hidden = true;
    qNext.hidden = true;
    ninoBox.classList.remove('happy');
    ninoLine.textContent = '“Pilih jawaban yang tepat ya! Belum lancar baca? Ketuk tombol suara!”';

    qDots.innerHTML = '';
    QUESTIONS.forEach((_, i) => {
      const d = document.createElement('span');
      d.className = 'q-dot' + (i === qi ? ' current' : '') + (qDone.has(i) ? ' done' : '');
      qDots.appendChild(d);
    });

    qOpts.innerHTML = '';
    q.opts.forEach((o) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'q-opt';
      b.textContent = o;
      b.addEventListener('click', () => {
        if (answered) return;
        if (o === q.ans) {
          answered = true;
          qDone.add(qi);
          b.classList.add('correct');
          qFb.hidden = false;
          qFb.className = 'q-feedback ok';
          qFbTxt.textContent = q.ok;
          qNext.textContent = qi === QUESTIONS.length - 1 ? 'Ulangi ↻' : 'Lanjut →';
          qNext.hidden = false;
          ninoBox.classList.add('happy');
          ninoLine.textContent = `“${q.ok}”`;
          sfx.win();
          addCoins(15, 'Kuis Benar!', `q-${qi}`, b);
          if (qDots.children[qi]) qDots.children[qi].classList.add('done');
        } else {
          b.classList.remove('wrong');
          void b.offsetWidth;
          b.classList.add('wrong');
          qFb.hidden = false;
          qFb.className = 'q-feedback no';
          qFbTxt.textContent = 'Hampir! Coba pilih jawaban lain ya!';
          qNext.hidden = true;
          ninoLine.textContent = '“Nggak apa-apa salah! Ayo coba lagi!”';
          sfx.retry();
        }
      });
      qOpts.appendChild(b);
    });
  }

  qNext.addEventListener('click', () => { sfx.pop(); qi = (qi + 1) % QUESTIONS.length; renderQuiz(); });
  document.getElementById('q-speak-btn').addEventListener('click', () => {
    sfx.pop(); speakID(QUESTIONS[qi].spk); addCoins(5, 'Suara Kuis', 'q-voice');
  });
  renderQuiz();

  // Lusion-Style Physics Impulse 8-Boss Arena!
  const BOSSES = [
    { id: 'curut', p: 'Part 1', n: 'Curut Cemberut', img: './assets/enemy-curut.webp', w: 'Suka cemberut', c: 'Sekarang tersenyum!' },
    { id: 'ular', p: 'Part 1', n: 'Ular Melar', img: './assets/enemy-ular.webp', w: 'Halangi jalan', c: 'Jadi jembatan seru!' },
    { id: 'elang', p: 'Part 1', n: 'Elang Belang', img: './assets/enemy-elang.webp', w: 'Sayap es & api', c: 'Antar pulang ramah!' },
    { id: 'gorila', p: 'Part 1', n: 'Gorilla Gembira', img: './assets/enemy-gorila.webp', w: 'Terlalu heboh', c: 'Bikin semua tertawa!' },
    { id: 'tikus', p: 'Part 1', n: 'Tikus Rakus', img: './assets/enemy-tikus.webp', w: 'Mau makan semua', c: 'Mau berbagi warga!' },
    { id: 'cheetah', p: 'Part 2', n: 'Cheetah Lincah', img: './assets/enemy-cheetah.webp', w: 'Cepat kilat', c: 'Teman lomba lari!' },
    { id: 'jerapah', p: 'Part 2', n: 'Jerapah Serakah', img: './assets/enemy-jerapah.webp', w: 'Petik semua buah', c: 'Bagi buah ke teman!' },
    { id: 'hiu', p: 'Part 2', n: 'Hiu Biru', img: './assets/enemy-hiu.webp', w: 'Usil di ombak', c: 'Sahabat berenang!' },
  ];

  const bossSet = new Set();
  const bossGrid = document.getElementById('boss-grid');
  const bossCounter = document.getElementById('boss-counter');
  const peaceBarFill = document.getElementById('peace-bar-fill');
  const springStates = [];
  let springRaf = 0;

  function stepSprings() {
    let anyActive = false;
    for (const st of springStates) {
      if (!st.active) continue;
      // Hooke's law damped spring for y-bounce & angular tumble!
      st.vy += -st.y * 0.22;
      st.vy *= 0.78;
      st.y += st.vy;

      st.vr += -st.rot * 0.18;
      st.vr *= 0.8;
      st.rot += st.vr;

      st.vs += (1 - st.sc) * 0.24;
      st.vs *= 0.76;
      st.sc += st.vs;

      st.img.style.transform = `translate3d(0, ${st.y.toFixed(1)}px, 0) rotate(${st.rot.toFixed(1)}deg) scale(${st.sc.toFixed(3)})`;
      if (Math.abs(st.y) < 0.2 && Math.abs(st.vy) < 0.2 && Math.abs(st.rot) < 0.3 && Math.abs(st.vr) < 0.3 && Math.abs(1 - st.sc) < 0.005) {
        st.y = 0; st.rot = 0; st.sc = 1; st.active = false;
        st.img.style.transform = '';
      } else {
        anyActive = true;
      }
    }
    springRaf = anyActive ? requestAnimationFrame(stepSprings) : 0;
  }

  BOSSES.forEach((b) => {
    const el = document.createElement('div');
    el.className = 'boss-card';
    el.innerHTML = `
      <span class="boss-part">${b.p}</span>
      <div class="boss-img"><img src="${b.img}" alt="${b.n}"></div>
      <h4>${b.n}</h4>
      <p>${b.w}</p>
      <button type="button" class="tame-chip">✨ Jinakkan</button>
    `;
    const imgEl = el.querySelector('img');
    const pEl = el.querySelector('p');
    const btn = el.querySelector('.tame-chip');
    const st = { img: imgEl, y: 0, vy: 0, rot: 0, vr: 0, sc: 1, vs: 0, active: false };
    springStates.push(st);

    el.addEventListener('click', () => {
      // Trigger Lusion-style physics click impulse!
      if (!reducedMotion.matches) {
        st.vy = -14 - Math.random() * 6;
        st.vr = (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 14);
        st.vs = 0.22;
        st.active = true;
        if (!springRaf) springRaf = requestAnimationFrame(stepSprings);
      }

      const on = !bossSet.has(b.id);
      if (on) {
        bossSet.add(b.id);
        el.classList.add('tamed');
        pEl.textContent = b.c;
        btn.textContent = '💛 Sahabat';
        sfx.tame();
        addCoins(10, `${b.n} Damai!`, `b-${b.id}`, btn);
        if (bossSet.size === BOSSES.length) {
          sfx.win();
          burst(window.innerWidth / 2, window.innerHeight / 2, 50);
        }
      } else {
        bossSet.delete(b.id);
        el.classList.remove('tamed');
        pEl.textContent = b.w;
        btn.textContent = '✨ Jinakkan';
        sfx.pop();
      }
      bossCounter.textContent = bossSet.size === BOSSES.length
        ? '8 / 8 · Semua Bos Jadi Sahabat! 🏆'
        : `${bossSet.size} / ${BOSSES.length} Dijinakkan · Fisika memantul`;
      peaceBarFill.style.width = `${(bossSet.size / BOSSES.length) * 100}%`;
    });
    bossGrid.appendChild(el);
  });

  /* ========================================================================
     10. SECTION 5: TRAKTIR DADDY & SUPERGLEN (PRESET + CUSTOM NOMINAL)
     ======================================================================== */
  const treatOpts = document.querySelectorAll('.treat-opt');
  const customBox = document.getElementById('custom-amt-box');
  const customInput = document.getElementById('custom-amt-input');
  const impactNote = document.getElementById('impact-note');
  const plaqueTier = document.getElementById('plaque-tier');
  const traktirCta = document.getElementById('traktir-main-cta');
  const wallInput = document.getElementById('wall-name-input');
  const wallApplyBtn = document.getElementById('wall-apply-btn');
  const plaqueName = document.getElementById('plaque-name');
  const wallTrack = document.getElementById('wall-track');

  const formatRp = (num) => 'Rp ' + Number(num).toLocaleString('id-ID');

  function applyPresetTreat(btn, withSfx = true) {
    const amt = Number(btn.dataset.amt);
    treatOpts.forEach((x) => x.classList.toggle('selected', x === btn));
    customBox.classList.remove('active');
    customInput.value = '';
    impactNote.textContent = btn.dataset.note;
    plaqueTier.textContent = btn.dataset.tier;
    traktirCta.textContent = `♥ Traktir Daddy & Superglen (${formatRp(amt)})`;
    if (withSfx) {
      sfx.pop();
      const r = btn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 12, ['#FFE156', '#F43F30', '#FFFFFF']);
    }
  }

  treatOpts.forEach((b) => b.addEventListener('click', () => applyPresetTreat(b, true)));

  document.querySelectorAll('[data-jump-treat]').forEach((qb) => {
    qb.addEventListener('click', () => {
      const match = [...treatOpts].find((t) => t.dataset.amt === qb.dataset.jumpTreat);
      if (match) applyPresetTreat(match, false);
      sfx.coin();
      document.getElementById('traktir').scrollIntoView({ behavior: 'smooth' });
    });
  });

  customInput.addEventListener('input', () => {
    const digits = customInput.value.replace(/\D/g, '');
    if (!digits) {
      customBox.classList.remove('active');
      traktirCta.textContent = '♥ Traktir Daddy & Superglen';
      return;
    }
    const num = Math.min(999999999, parseInt(digits, 10));
    customInput.value = num.toLocaleString('id-ID');
    treatOpts.forEach((x) => x.classList.remove('selected'));
    customBox.classList.add('active');

    let tier = 'Pendukung Superglen';
    let note = '💛 Terima kasih! Setiap traktiran bantu menjaga Superglen gratis tanpa iklan.';
    if (num >= 500000) {
      tier = '👑 Pahlawan Utama Botanica';
      note = '👑 Luar biasa! Dukungan sebesar ini bisa bantu wujudkan chapter & karakter baru sekaligus!';
    } else if (num >= 200000) {
      tier = '💎 Sponsor Besar Botanica';
      note = '💎 Wah terima kasih banyak! Sangat membantu server berbulan-bulan & fitur baru!';
    } else if (num >= 50000) {
      tier = '🌟 Pendukung Suara & Fitur';
      note = '🌟 Terima kasih! Bantu tambah kuis belajar & suara karakter baru bersama Glen!';
    }
    plaqueTier.textContent = tier;
    impactNote.textContent = note;
    traktirCta.textContent = `♥ Traktir Daddy & Superglen (${formatRp(num)})`;
  });

  // Live Dinding Pahlawan
  let userWall = '';
  const BASE_WALL = [
    'Keluarga Ayah & Bunda',
    'Sahabat Kota Botanica',
    'Pendukung Mimpi Anak',
    'Namamu tampil di sini',
    'Pahlawan Tanpa Iklan',
    'Traktir Daddy & Superglen',
  ];

  function renderWall() {
    const items = [...BASE_WALL];
    if (userWall) { items.splice(1, 0, userWall); items.splice(5, 0, userWall); }
    wallTrack.innerHTML = [...items, ...items].map((name) => {
      const star = userWall && name === userWall;
      return `<span class="wall-item ${star ? 'user-star' : ''}">★ ${name.replace(/[<>&"]/g, '')}</span>`;
    }).join('');
  }

  function applyWallName() {
    userWall = (wallInput.value || '').trim() || 'Keluarga Pahlawan';
    plaqueName.textContent = userWall;
    renderWall();
    sfx.win();
    addCoins(20, 'Tampil di Dinding Pahlawan!', 'wall-star', wallApplyBtn);
  }

  wallInput.addEventListener('input', () => {
    plaqueName.textContent = (wallInput.value || '').trim() || 'Namamu tampil di sini';
  });
  wallInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyWallName(); } });
  wallApplyBtn.addEventListener('click', applyWallName);
  traktirCta.addEventListener('click', () => {
    sfx.win();
    const r = traktirCta.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, 38, ['#FFE156', '#FFFFFF', '#10B981', '#F43F30']);
  });
  renderWall();
})();
