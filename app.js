/* ==========================================================================
   SUPERGLEN — Interactive Battle Hero, Full Parallax & Traktir Engine
   Zero dependencies · iOS Safari Safe Scroll · Custom Traktir Nominal
   ========================================================================== */

(() => {
  'use strict';

  /**
   * PENGATURAN TAUTAN UTAMA (Ubah sesuai link asli Daddy & Glen)
   */
  const CONFIG = {
    playUrl: 'https://main.superglen.id',
    traktirUrl: 'https://saweria.co/superglen',
  };

  document.querySelectorAll('[data-play-link]').forEach((a) => { a.href = CONFIG.playUrl; });
  document.querySelectorAll('[data-saweria-link]').forEach((a) => { a.href = CONFIG.traktirUrl; });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ========================================================================
     1. WEB AUDIO SYNTHESIZER (Playful Toybox SFX)
     ======================================================================== */
  class SoundFX {
    constructor() {
      this.on = true;
      this.ctx = null;
    }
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
    pop() { this.tone(460, 0.08, 'triangle', 0.1, 0, 740); }
    coin() { this.tone(988, 0.08, 'sine', 0.1, 0); this.tone(1319, 0.18, 'sine', 0.11, 0.07); }
    laser() {
      this.tone(1200, 0.18, 'sawtooth', 0.06, 0, 320);
      this.tone(860, 0.16, 'triangle', 0.08, 0.04, 1480);
    }
    rocket() {
      this.tone(180, 0.45, 'sawtooth', 0.06, 0, 820);
      this.tone(360, 0.38, 'triangle', 0.07, 0.04, 1120);
    }
    bike() {
      this.tone(1568, 0.12, 'sine', 0.1, 0);
      this.tone(2093, 0.12, 'sine', 0.07, 0.02);
      this.tone(1568, 0.16, 'sine', 0.1, 0.15);
    }
    splash() {
      this.tone(360, 0.12, 'sine', 0.09, 0, 680);
      this.tone(540, 0.14, 'sine', 0.08, 0.08, 920);
    }
    tame() {
      [523, 659, 784, 1047].forEach((n, i) => this.tone(n, 0.16, 'triangle', 0.1, i * 0.055));
    }
    win() {
      [523, 659, 784, 1047, 1319].forEach((n, i) => this.tone(n, 0.24, 'triangle', 0.11, i * 0.075));
    }
    retry() {
      this.tone(330, 0.11, 'sine', 0.08, 0, 280);
      this.tone(280, 0.14, 'sine', 0.08, 0.09, 240);
    }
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
     2. PARTICLE BURST CANVAS (0% Idle CPU)
     ======================================================================== */
  const canvas = document.getElementById('fx-canvas');
  const ctx2d = canvas.getContext('2d');
  let particles = [];
  let fxRaf = 0;

  function resizeFx() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeFx();
  window.addEventListener('resize', resizeFx, { passive: true });

  function burst(x, y, count = 22, colors = ['#FFD23F', '#F43F30', '#10B981', '#0EA5E9', '#FFFFFF']) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const sp = 3 + Math.random() * 6.5;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 3,
        sz: 5 + Math.random() * 5,
        c: colors[i % colors.length],
        r: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.25,
        life: 1,
        circ: i % 3 === 0,
      });
    }
    if (!fxRaf) fxRaf = requestAnimationFrame(tickFx);
  }

  function tickFx() {
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.985;
      p.r += p.vr;
      p.life -= 0.022;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx2d.save();
      ctx2d.globalAlpha = Math.max(0, p.life);
      ctx2d.translate(p.x, p.y);
      ctx2d.rotate(p.r);
      ctx2d.fillStyle = p.c;
      if (p.circ) {
        ctx2d.beginPath();
        ctx2d.arc(0, 0, p.sz * 0.52, 0, Math.PI * 2);
        ctx2d.fill();
      } else {
        ctx2d.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz * 0.65);
      }
      ctx2d.restore();
    }
    fxRaf = particles.length ? requestAnimationFrame(tickFx) : 0;
  }

  /* ========================================================================
     3. HERO COINS & TOAST
     ======================================================================== */
  let coins = 0;
  let toastT = 0;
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
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2100);
    if (el) {
      const r = el.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 16);
    }
  }

  coinPill.addEventListener('click', () => {
    sfx.coin();
    toastText.textContent = coins ? `Total ${coins} Koin Pahlawan terkumpul!` : 'Sentuh monster, kartu & kuis untuk kumpulkan koin!';
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2200);
  });

  // Safe horizontal centering inside a scroll container (NEVER shifts whole iOS viewport!)
  function centerInContainer(container, child) {
    if (!container || !child) return;
    const left = child.offsetLeft - (container.clientWidth - child.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }

  /* ========================================================================
     4. SCREEN 1 INTERACTIVE BATTLE ARENA (SUPERGLEN vs MONSTERS!)
     ======================================================================== */
  const fighterGlen = document.getElementById('fighter-glen');
  const fighterElang = document.getElementById('fighter-elang');
  const fighterTikus = document.getElementById('fighter-tikus');
  const badgeElang = document.getElementById('badge-elang');
  const badgeTikus = document.getElementById('badge-tikus');
  const beamLine = document.getElementById('beam-line');
  const battleHearts = document.getElementById('battle-hearts');
  const battleStatus = document.getElementById('battle-status');
  const zapBtn = document.getElementById('zap-btn');

  const heroTamed = { elang: false, tikus: false };

  function updateBattleHUD() {
    const count = (heroTamed.elang ? 1 : 0) + (heroTamed.tikus ? 1 : 0);
    battleHearts.textContent = (heroTamed.elang ? '💛' : '🤍') + (heroTamed.tikus ? '💛' : '🤍');
    if (count === 2) {
      battleStatus.textContent = 'Hore! Keduanya jadi sahabat! Ketuk lagi untuk ulang!';
      zapBtn.textContent = '🔄 Main Lagi';
    } else {
      zapBtn.textContent = '⚡ Sinar Kebaikan!';
    }
  }

  function zapMonster(which) {
    // If both already tamed, reset playfully so kids can keep tapping!
    if (heroTamed.elang && heroTamed.tikus) {
      heroTamed.elang = false;
      heroTamed.tikus = false;
      fighterElang.classList.remove('is-happy');
      fighterTikus.classList.remove('is-happy');
      badgeElang.textContent = 'Elang Belang 😠';
      badgeTikus.textContent = 'Tikus Rakus 😠';
      battleStatus.textContent = 'Monster muncul lagi! Ayo jinakkan!';
      sfx.pop();
      updateBattleHUD();
      return;
    }

    const targetKey = which || (!heroTamed.tikus ? 'tikus' : 'elang');
    const targetEl = targetKey === 'elang' ? fighterElang : fighterTikus;
    const badgeEl = targetKey === 'elang' ? badgeElang : badgeTikus;

    // Superglen attack lunge + laser beam!
    fighterGlen.classList.remove('attacking');
    beamLine.classList.remove('fire-high', 'fire-low');
    void fighterGlen.offsetWidth;
    fighterGlen.classList.add('attacking');
    beamLine.classList.add(targetKey === 'elang' ? 'fire-high' : 'fire-low');
    sfx.laser();

    targetEl.classList.add('is-hit');
    const r = targetEl.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.45, 24, ['#FFD23F', '#38BDF8', '#34D399', '#FFFFFF']);

    setTimeout(() => {
      targetEl.classList.remove('is-hit');
      heroTamed[targetKey] = true;
      targetEl.classList.add('is-happy');
      badgeEl.textContent = targetKey === 'elang' ? 'Elang Belang 😊💛' : 'Tikus Rakus 😊💛';
      battleStatus.textContent = targetKey === 'elang'
        ? 'Elang Belang jadi ramah! Sentuh Tikus Rakus!'
        : 'Tikus Rakus mau berbagi! Sentuh Elang Belang!';
      sfx.tame();
      addCoins(15, targetKey === 'elang' ? 'Elang Dijinakkan!' : 'Tikus Rakus Damai!', `hero-${targetKey}`);
      updateBattleHUD();
      if (heroTamed.elang && heroTamed.tikus) {
        sfx.win();
        burst(window.innerWidth / 2, r.top, 42);
      }
    }, 240);
  }

  fighterElang.addEventListener('click', () => zapMonster('elang'));
  fighterTikus.addEventListener('click', () => zapMonster('tikus'));
  fighterGlen.addEventListener('click', () => zapMonster());
  zapBtn.addEventListener('click', () => zapMonster());

  /* ========================================================================
     5. FULL-PAGE 60FPS PARALLAX ENGINE (SCROLL + POINTER + GYRO)
     ======================================================================== */
  const heroSec = document.getElementById('mulai');
  const progressBar = document.getElementById('scroll-progress-bar');
  const heroLayers = [...heroSec.querySelectorAll('[data-px], [data-scroll-y]')];
  const scrollYNodes = [...document.querySelectorAll('section:not(#mulai) [data-scroll-y]')];
  const scrollXNodes = [...document.querySelectorAll('[data-scroll-x]')];

  // Populate subtle floating stars in Section 5 (Traktir)
  const supportHearts = document.getElementById('support-hearts');
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span');
    s.className = 'sup-star';
    s.textContent = i % 2 === 0 ? '★' : '♥';
    s.style.left = `${(i * 19 + 4) % 94}%`;
    s.style.top = `${(i * 29 + 5) % 90}%`;
    s.style.fontSize = `${18 + (i % 4) * 7}px`;
    supportHearts.appendChild(s);
  }

  let tmx = 0, tmy = 0, cmx = 0, cmy = 0, smoothY = window.scrollY || 0;

  heroSec.addEventListener('pointermove', (e) => {
    if (reducedMotion.matches) return;
    const r = heroSec.getBoundingClientRect();
    tmx = ((e.clientX - r.left) / r.width) * 2 - 1;
    tmy = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  heroSec.addEventListener('pointerleave', () => { tmx = 0; tmy = 0; });

  window.addEventListener('deviceorientation', (e) => {
    if (reducedMotion.matches || e.gamma === null || e.beta === null) return;
    tmx = Math.max(-1, Math.min(1, e.gamma / 28));
    tmy = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  }, { passive: true });

  function tickParallax() {
    const sy = window.scrollY || 0;
    const vh = window.innerHeight || 800;
    const maxS = Math.max(1, document.documentElement.scrollHeight - vh);
    progressBar.style.width = `${Math.min(100, (sy / maxS) * 100).toFixed(2)}%`;

    if (!reducedMotion.matches) {
      cmx += (tmx - cmx) * 0.085;
      cmy += (tmy - cmy) * 0.085;
      smoothY += (sy - smoothY) * 0.18;

      const hr = heroSec.getBoundingClientRect();
      if (hr.bottom > -100) {
        const clamped = Math.max(0, Math.min(smoothY, 800));
        for (const el of heroLayers) {
          const px = Number(el.dataset.px || 0);
          const py = Number(el.dataset.py || 0);
          const sp = Number(el.dataset.scrollY || 0);
          el.style.transform = `translate3d(${(cmx * px).toFixed(1)}px, ${(cmy * py + clamped * sp).toFixed(1)}px, 0)`;
        }
      }

      for (const el of scrollYNodes) {
        const sec = el.closest('section') || el.parentElement;
        const r = sec.getBoundingClientRect();
        if (r.bottom > -80 && r.top < vh + 80) {
          const sp = Number(el.dataset.scrollY || 0);
          const delta = (r.top + r.height * 0.5) - vh * 0.5;
          el.style.transform = `translate3d(0, ${(delta * sp).toFixed(1)}px, 0)`;
        }
      }

      for (const el of scrollXNodes) {
        const p = el.parentElement;
        const r = p.getBoundingClientRect();
        if (r.bottom > -80 && r.top < vh + 80) {
          const sp = Number(el.dataset.scrollX || 0);
          el.style.transform = `translate3d(${((vh - r.top) * sp).toFixed(1)}px, 0, 0)`;
        }
      }
    }
    requestAnimationFrame(tickParallax);
  }
  requestAnimationFrame(tickParallax);

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('is-visible');
        revealObs.unobserve(en.target);
      }
    });
  }, { threshold: 0.04, rootMargin: '0px 0px 80px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el));

  /* ========================================================================
     6. SECTION 2: GLEN VIDEO TOGGLE & EARLY TRAKTIR QUICK PILLS
     ======================================================================== */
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
     7. SECTION 3: BIG-IMAGE BOTANICA SWIPE DECK + 4 KOSTUM
     ======================================================================== */
  const WORLD_ITEMS = [
    { id: 'fly', pill: '🚀 Terbang', tag: 'Favorit Anak', title: 'Terbang dengan Roket', desc: 'Melesat tinggi di langit Kota Botanica!', img: './assets/feat-fly.webp', sfx: 'rocket', sfxTxt: '🔊 Roket' },
    { id: 'laser', pill: '⚡ Lawan Bos', tag: 'Nol Kekerasan', title: 'Sinar Kebaikan', desc: 'Jinakkan Elang Belang & bos usil jadi sahabat.', img: './assets/feat-laser.webp', sfx: 'laser', sfxTxt: '🔊 Sinar' },
    { id: 'quiz', pill: '📚 Kuis 4+', tag: 'Favorit Ortu', title: 'Belajar Sambil Main', desc: 'Berhitung, membaca, Inggris & Mandarin bersuara.', img: './assets/feat-quiz.webp', sfx: 'coin', sfxTxt: '🔊 Koin' },
    { id: 'bike', pill: '🚲 Sepeda', tag: 'Eksplorasi', title: 'Gowes Keliling Kota', desc: 'Ambil sepeda terparkir dan bunyikan belnya!', img: './assets/feat-bike.webp', sfx: 'bike', sfxTxt: '🔔 Kring!' },
    { id: 'skate', pill: '🛹 Skateboard', tag: 'Eksplorasi', title: 'Meluncur di Alun-Alun', desc: 'Koleksi koin emas sambil main papan luncur.', img: './assets/feat-skate.webp', sfx: 'pop', sfxTxt: '🔊 Meluncur' },
    { id: 'cheetah', pill: '🐆 Cheetah', tag: 'Part 2', p2: true, title: 'Lomba Lari Cheetah', desc: 'Adu cepat di Padang Savana melawan Cheetah Lincah!', img: './assets/feat-cheetah-race.webp', sfx: 'rocket', sfxTxt: '🔊 Cepat!' },
    { id: 'shark', pill: '🦈 Hiu Biru', tag: 'Part 2', p2: true, title: 'Balap Renang Hiu Biru', desc: 'Berenang seru di Pantai Botanica bersama Hiu Biru.', img: './assets/feat-shark-swim.webp', sfx: 'splash', sfxTxt: '🔊 Ombak' },
    { id: 'botanica', pill: '🏙️ Botanica', tag: 'Kota 3D', title: 'Kota Botanica', desc: 'Kota 3D cerah & luas dengan peta mini di layar.', img: './assets/world-botanica.webp', sfx: 'coin', sfxTxt: '🔊 Kota' },
    { id: 'pasar', pill: '🍎 Pasar', tag: 'Misi Seru', title: 'Pasar Botanica', desc: 'Bantu pedagang menjaga makanan dari Tikus Rakus!', img: './assets/world-pasar.webp', sfx: 'bike', sfxTxt: '🔔 Pasar' },
    { id: 'bukit', pill: '🏯 Bukit', tag: 'Rahasia', title: 'Bukit Barongsai', desc: 'Temukan gedung Barongsai kuno & lab Nino.', img: './assets/world-bukit.webp', sfx: 'tame', sfxTxt: '🔊 Ajaib' },
  ];

  const worldPills = document.getElementById('world-pills');
  const worldDeck = document.getElementById('world-deck');
  let worldIdx = 0;

  function playSfxByName(name) {
    if (name === 'rocket') sfx.rocket();
    else if (name === 'laser') sfx.laser();
    else if (name === 'bike') sfx.bike();
    else if (name === 'splash') sfx.splash();
    else if (name === 'tame') sfx.tame();
    else if (name === 'coin') sfx.coin();
    else sfx.pop();
  }

  function setActiveWorld(idx) {
    worldIdx = idx;
    [...worldPills.children].forEach((p, i) => p.classList.toggle('active', i === idx));
    [...worldDeck.children].forEach((c, i) => c.classList.toggle('active', i === idx));
  }

  function jumpWorld(idx, withSound = true) {
    const i = Math.max(0, Math.min(WORLD_ITEMS.length - 1, idx));
    setActiveWorld(i);
    // Scroll ONLY the horizontal containers — NEVER scrollIntoView!
    centerInContainer(worldDeck, worldDeck.children[i]);
    centerInContainer(worldPills, worldPills.children[i]);
    if (withSound) {
      const it = WORLD_ITEMS[i];
      playSfxByName(it.sfx);
      addCoins(5, it.title, `w-${it.id}`);
    }
  }

  WORLD_ITEMS.forEach((it, idx) => {
    const p = document.createElement('button');
    p.type = 'button';
    p.className = 'jump-pill' + (idx === 0 ? ' active' : '');
    p.textContent = it.pill;
    p.addEventListener('click', () => jumpWorld(idx, true));
    worldPills.appendChild(p);

    const c = document.createElement('article');
    c.className = 'world-card' + (idx === 0 ? ' active' : '');
    c.innerHTML = `
      <div class="world-card-img">
        <img src="${it.img}" alt="${it.title}">
        <span class="world-tag ${it.p2 ? 'part2' : ''}">${it.tag}</span>
        <button type="button" class="sfx-chip">${it.sfxTxt}</button>
      </div>
      <div class="world-card-body">
        <h3>${it.title}</h3>
        <p>${it.desc}</p>
      </div>
    `;
    const sb = c.querySelector('.sfx-chip');
    sb.addEventListener('click', (e) => {
      e.stopPropagation();
      playSfxByName(it.sfx);
      const r = sb.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, 14);
      addCoins(5, it.title, `wsfx-${it.id}`);
    });
    c.addEventListener('click', () => jumpWorld(idx, true));
    worldDeck.appendChild(c);
  });

  let deckT = 0;
  worldDeck.addEventListener('scroll', () => {
    clearTimeout(deckT);
    deckT = setTimeout(() => {
      const mid = worldDeck.scrollLeft + worldDeck.clientWidth / 2;
      let best = 0, dist = Infinity;
      [...worldDeck.children].forEach((c, i) => {
        const d = Math.abs(mid - (c.offsetLeft + c.clientWidth / 2));
        if (d < dist) { dist = d; best = i; }
      });
      if (best !== worldIdx) {
        setActiveWorld(best);
        centerInContainer(worldPills, worldPills.children[best]);
      }
    }, 90);
  }, { passive: true });

  document.getElementById('world-prev').addEventListener('click', () => jumpWorld(worldIdx - 1));
  document.getElementById('world-next').addEventListener('click', () => jumpWorld(worldIdx + 1));

  // 4-Costume Switcher
  const COSTUMES = [
    ['Merah Klasik', 'Kostum Barongsai pertama dari imajinasi Glen — ikonik dan siap terbang!'],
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
     8. SECTION 4: DUAL-TAB PLAYBOX (VOICE QUIZ + 8 BOSSES)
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

  // Voice Quiz (4+)
  const QUESTIONS = [
    { topic: 'Bahasa Inggris', emo: '🐱', text: 'Apa bahasa Inggrisnya “kucing”?', spk: 'Apa bahasa Inggrisnya kucing?', opts: ['bird', 'cat', 'dog'], ans: 'cat', ok: 'Betul! Kucing itu “cat”!' },
    { topic: 'Berhitung', emo: '🍎🍎 + 🍎🍎🍎', text: '2 apel ditambah 3 apel jadi berapa?', spk: 'Dua apel ditambah tiga apel jadi berapa?', opts: ['4', '5', '6'], ans: '5', ok: 'Pintar! 2 + 3 = 5 apel!' },
    { topic: 'Mandarin', emo: '👋🏮', text: '“Nǐ hǎo” (你好) artinya apa?', spk: 'Ni hao artinya apa?', opts: ['Terima kasih', 'Halo', 'Sampai jumpa'], ans: 'Halo', ok: 'Keren! Nǐ hǎo artinya Halo!' },
    { topic: 'Tebak Hewan', emo: '🥕👂', text: 'Hewan telinga panjang suka wortel?', spk: 'Hewan apa yang telinganya panjang dan suka wortel?', opts: ['Kelinci', 'Gajah', 'Bebek'], ans: 'Kelinci', ok: 'Tepat! Kelinci suka wortel!' },
  ];

  let qi = 0;
  let qDone = new Set();
  let answered = false;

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
    sfx.pop();
    speakID(QUESTIONS[qi].spk);
    addCoins(5, 'Suara Kuis', 'q-voice');
  });
  renderQuiz();

  // 8 Bosses Grid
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
    const pEl = el.querySelector('p');
    const btn = el.querySelector('.tame-chip');
    btn.addEventListener('click', () => {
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
          burst(window.innerWidth / 2, window.innerHeight / 2, 48);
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
        : `${bossSet.size} / ${BOSSES.length} Dijinakkan · Tanpa kekerasan`;
      peaceBarFill.style.width = `${(bossSet.size / BOSSES.length) * 100}%`;
    });
    bossGrid.appendChild(el);
  });

  /* ========================================================================
     9. SECTION 5: TRAKTIR DADDY & SUPERGLEN + CUSTOM NOMINAL + DINDING PAHLAWAN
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

  function formatRp(num) {
    return 'Rp ' + Number(num).toLocaleString('id-ID');
  }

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
      burst(r.left + r.width / 2, r.top + r.height / 2, 12, ['#FFD23F', '#F43F30', '#FFFFFF']);
    }
  }

  treatOpts.forEach((b) => b.addEventListener('click', () => applyPresetTreat(b, true)));

  // Early Story Section quick-jump treat pills!
  document.querySelectorAll('[data-jump-treat]').forEach((qb) => {
    qb.addEventListener('click', () => {
      const targetAmt = qb.dataset.jumpTreat;
      const match = [...treatOpts].find((t) => t.dataset.amt === targetAmt);
      if (match) applyPresetTreat(match, false);
      sfx.coin();
      document.getElementById('traktir').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Custom Amount Handler (allows any bigger amount!)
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
      note = '💎 Wah terima kasih banyak! Sangat membantu server berbulan-bulan & fitur baru untuk anak-anak!';
    } else if (num >= 50000) {
      tier = '🌟 Pendukung Suara & Fitur';
      note = '🌟 Terima kasih! Bantu tambah kuis belajar & suara karakter baru bersama Glen!';
    }
    plaqueTier.textContent = tier;
    impactNote.textContent = note;
    traktirCta.textContent = `♥ Traktir Daddy & Superglen (${formatRp(num)})`;
  });

  // Live Dinding Pahlawan Marquee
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
    if (userWall) {
      items.splice(1, 0, userWall);
      items.splice(5, 0, userWall);
    }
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
    burst(r.left + r.width / 2, r.top, 38, ['#FFD23F', '#FFFFFF', '#10B981', '#F43F30']);
  });

  renderWall();
})();
