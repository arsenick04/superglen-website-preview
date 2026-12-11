/* ==========================================================================
   SUPERGLEN — ANTI-SLOP REAL CANVAS & PHYSICS ENGINE
   1. Effect #05 DRIFT: Real Click-Momentum Physics on Giant S U P E R G L E N Letters
   2. Effect #08 ALLOY: Real Canvas 2D Organic Grain/Particle Dissolve (Glen -> 3D)
   3. Effect #10 KITE & COMPASS: Full-Bleed Canvas Procedural Brushstroke Wipe
   4. Effect #09 PLUMB: Full-Bleed Canvas Organic Liquid Colour Flood Transition
   5. Clean Voice Quiz (Usia 4+), Physics 8-Bos Arena & Traktir + Floating WA Share
   ========================================================================== */

(() => {
  'use strict';

  const CONFIG = {
    playUrl: 'https://main.superglen.id',
    traktirUrl: 'https://saweria.co/superglen',
    shareUrl: '', // Kosongkan agar otomatis pakai alamat web aktif (atau isi 'https://superglen.id')
    shareText:
      'Barusan nemu game 3D Barongsai seru buat anak 4+: *Superglen*! 🦁\n\nDibuat seorang ayah Indonesia pakai AI untuk mewujudkan imajinasi anaknya bareng keluarga. Seru mainnya, tetap ada kuis suara belajar (berhitung, baca, Indo–Inggris–Mandarin), 0 iklan, 0 chat, dan langsung jalan di browser HP tanpa download.\n\nCoba mainin gratis bareng si kecil di sini:',
  };

  const activeShareUrl = CONFIG.shareUrl
    || (window.location.protocol.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://superglen.id');
  const waShareHref = `https://wa.me/?text=${encodeURIComponent(`${CONFIG.shareText} ${activeShareUrl}`)}`;

  document.querySelectorAll('[data-play-link]').forEach((a) => { a.href = CONFIG.playUrl; });
  document.querySelectorAll('[data-saweria-link]').forEach((a) => { a.href = CONFIG.traktirUrl; });
  document.querySelectorAll('[data-wa-share]').forEach((a) => { a.href = waShareHref; });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const formatRp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

  /* ========================================================================
     MINIMAL SUBTLE WEB AUDIO (Clean, Refined, Never Annoying)
     ======================================================================== */
  class SubtleSFX {
    constructor() { this.ctx = null; }
    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    tone(f1, f2, dur, type = 'sine', vol = 0.08, delay = 0) {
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
    thump() { this.tone(180, 68, 0.16, 'triangle', 0.12); }
    laser() { this.tone(680, 220, 0.18, 'triangle', 0.09); }
    chime() { [523, 659, 784].forEach((f, i) => this.tone(f, f, 0.14, 'sine', 0.08, i * 0.055)); }
    flood() { this.tone(240, 420, 0.24, 'sine', 0.07); }
    oops() { this.tone(290, 220, 0.16, 'sine', 0.07); }
  }
  const sfx = new SubtleSFX();

  function speakID(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID'; u.rate = 0.96; u.pitch = 1.06;
      const v = window.speechSynthesis.getVoices().find((x) => x.lang && x.lang.toLowerCase().startsWith('id'));
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  /* ========================================================================
     NAVBAR SCROLL STATE
     ======================================================================== */
  const siteNav = document.getElementById('site-nav');
  const syncNav = () => siteNav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', syncNav, { passive: true });
  syncNav();

  /* ========================================================================
     1. EFFECT #05 DRIFT — CLICK-MOMENTUM PHYSICS ON LETTERS & HERO ACTORS
     ======================================================================== */
  const driftLetters = [...document.querySelectorAll('.d-letter')];
  const daGlen = document.getElementById('da-glen');
  const daElang = document.getElementById('da-elang');
  const daGorila = document.getElementById('da-gorila');
  const beamFlash = document.getElementById('beam-flash');
  const heroStatus = document.getElementById('hero-status');

  const physMap = new Map();
  let physRaf = 0;

  function ensurePhys(el, baseTranslate = '') {
    if (!physMap.has(el)) {
      physMap.set(el, { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, base: baseTranslate });
    }
    return physMap.get(el);
  }

  function stepDriftPhysics() {
    let active = false;
    physMap.forEach((st, el) => {
      st.vx += (0 - st.x) * 0.085; st.vx *= 0.84; st.x += st.vx;
      st.vy += (0 - st.y) * 0.085; st.vy *= 0.84; st.y += st.vy;
      st.vr += (0 - st.r) * 0.08; st.vr *= 0.83; st.r += st.vr;
      if (Math.abs(st.x) > 0.15 || Math.abs(st.y) > 0.15 || Math.abs(st.r) > 0.1 || Math.abs(st.vx) > 0.1 || Math.abs(st.vy) > 0.1) {
        el.style.transform = `${st.base} translate3d(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px, 0) rotate(${st.r.toFixed(1)}deg)`;
        active = true;
      } else {
        el.style.transform = st.base || '';
        physMap.delete(el);
      }
    });
    physRaf = active ? requestAnimationFrame(stepDriftPhysics) : 0;
  }

  function kickLetters(originX, originY, power = 1) {
    if (reducedMotion.matches) return;
    driftLetters.forEach((lt, idx) => {
      const r = lt.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - originX;
      const dy = cy - originY;
      const dist = Math.max(40, Math.hypot(dx, dy));
      const falloff = Math.max(0.22, 1 - dist / 460) * power;
      const st = ensurePhys(lt);
      st.vx += (dx / dist) * 18 * falloff + (Math.random() - 0.5) * 6;
      st.vy += (dy / dist) * 16 * falloff - 9 * falloff;
      st.vr += ((idx % 2 === 0 ? 1 : -1) * (10 + Math.random() * 14)) * falloff;
    });
    if (!physRaf) physRaf = requestAnimationFrame(stepDriftPhysics);
  }

  const heroTamed = { elang: false, gorila: false };

  function hitHeroActor(actor, kind) {
    const r = actor.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const isCenter = kind === 'glen';
    const st = ensurePhys(actor, isCenter ? 'translate(-50%, -48%)' : '');

    if (!reducedMotion.matches) {
      st.vx += kind === 'elang' ? -16 : kind === 'gorila' ? 16 : (Math.random() - 0.5) * 12;
      st.vy += -14;
      st.vr += kind === 'elang' ? -18 : kind === 'gorila' ? 18 : (Math.random() > 0.5 ? 12 : -12);
      kickLetters(cx, cy, isCenter ? 1.15 : 1.0);
    }

    if (kind === 'glen') {
      sfx.thump();
      const nextBoss = !heroTamed.gorila ? 'gorila' : !heroTamed.elang ? 'elang' : null;
      if (nextBoss) hitHeroActor(nextBoss === 'elang' ? daElang : daGorila, nextBoss);
      return;
    }

    beamFlash.classList.remove('fire-left', 'fire-right');
    void beamFlash.offsetWidth;
    beamFlash.classList.add(kind === 'elang' ? 'fire-left' : 'fire-right');
    sfx.laser();

    heroTamed[kind] = !heroTamed[kind];
    actor.classList.toggle('tamed', heroTamed[kind]);
    if (heroTamed[kind]) sfx.chime();

    if (heroTamed.elang && heroTamed.gorila) {
      heroStatus.textContent = 'Elang Belang & Raja Gorila kini jadi sahabat Superglen';
    } else if (heroTamed.elang) {
      heroStatus.textContent = 'Elang Belang jinak — sekarang ketuk Raja Gorila';
    } else if (heroTamed.gorila) {
      heroStatus.textContent = 'Raja Gorila damai — sekarang ketuk Elang Belang';
    } else {
      heroStatus.textContent = 'Ketuk Superglen, Elang, atau Gorila';
    }
  }

  daGlen.addEventListener('click', () => hitHeroActor(daGlen, 'glen'));
  daElang.addEventListener('click', () => hitHeroActor(daElang, 'elang'));
  daGorila.addEventListener('click', () => hitHeroActor(daGorila, 'gorila'));

  /* ========================================================================
     2. EFFECT #08 ALLOY — REAL CANVAS 2D ORGANIC GRAIN DISSOLVE (GLEN -> 3D)
     ======================================================================== */
  const dissolveCanvas = document.getElementById('dissolve-canvas');
  const dCtx = dissolveCanvas.getContext('2d');
  const alloyStage = document.getElementById('alloy-stage');
  const dissolveToggle = document.getElementById('dissolve-toggle');
  const dissolveLabel = document.getElementById('dissolve-label');
  const alloyHint = document.getElementById('alloy-hint');
  const alloyVideo = document.getElementById('alloy-video');
  const openVideoBtn = document.getElementById('open-glen-video');
  const closeVideoBtn = document.getElementById('close-glen-video');

  // Offscreen grain buffer (220x264 scaled crisply for butter-smooth 60fps on iPhone!)
  const GW = 220;
  const GH = 264;
  dissolveCanvas.width = GW;
  dissolveCanvas.height = GH;

  const bufA = document.createElement('canvas'); bufA.width = GW; bufA.height = GH;
  const bufB = document.createElement('canvas'); bufB.width = GW; bufB.height = GH;
  const ctxA = bufA.getContext('2d');
  const ctxB = bufB.getContext('2d');

  let pxA = null;
  let pxB = null;
  const outImg = dCtx.createImageData(GW, GH);
  const grainMap = new Float32Array(GW * GH);

  // Build organic spatial grain threshold field (diagonal sweep + multi-frequency noise!)
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      const idx = y * GW + x;
      const nx = x / GW;
      const ny = y / GH;
      // Smooth organic wave + deterministic fine film grain
      const wave = Math.sin(nx * 7.5 + ny * 3.2) * 0.10 + Math.cos(ny * 9.0 - nx * 4.5) * 0.08;
      const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const grain = (hash - Math.floor(hash)) * 0.24;
      const sweep = (ny * 0.58 + nx * 0.42);
      grainMap[idx] = Math.max(0.01, Math.min(0.99, sweep * 0.72 + wave + grain));
    }
  }

  let dissolveCur = 0.0;
  let dissolveTarget = 0.36; // Starts with partial dramatic Alloy dissolve peeking!
  let dissolveRaf = 0;

  function drawCover(ctx, img, w, h, topBias = 0.25) {
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
    if (ir > cr) { sw = sh * cr; sx = (img.naturalWidth - sw) / 2; }
    else { sh = sw / cr; sy = (img.naturalHeight - sh) * topBias; }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  }

  function renderDissolveFrame(p) {
    if (!pxA || !pxB) return;
    const d = outImg.data;
    const a = pxA.data;
    const b = pxB.data;
    const edgeBand = 0.055;
    for (let i = 0; i < grainMap.length; i++) {
      const th = grainMap[i];
      const o = i * 4;
      if (p >= th) {
        // Revealed 3D Superglen pixel
        const dist = p - th;
        if (dist < edgeBand && p > 0.02 && p < 0.98) {
          // Glowing Alloy dissolve spark edge!
          const glow = 1 - dist / edgeBand;
          d[o] = Math.min(255, b[o] + glow * 130);
          d[o + 1] = Math.min(255, b[o + 1] + glow * 75);
          d[o + 2] = Math.min(255, b[o + 2] + glow * 15);
          d[o + 3] = 255;
        } else {
          d[o] = b[o]; d[o + 1] = b[o + 1]; d[o + 2] = b[o + 2]; d[o + 3] = 255;
        }
      } else {
        // Original real Glen photo pixel
        d[o] = a[o]; d[o + 1] = a[o + 1]; d[o + 2] = a[o + 2]; d[o + 3] = 255;
      }
    }
    dCtx.putImageData(outImg, 0, 0);
  }

  function tickDissolve() {
    const diff = dissolveTarget - dissolveCur;
    if (Math.abs(diff) > 0.002) {
      dissolveCur += diff * 0.11;
      renderDissolveFrame(dissolveCur);
      dissolveRaf = requestAnimationFrame(tickDissolve);
    } else {
      dissolveCur = dissolveTarget;
      renderDissolveFrame(dissolveCur);
      dissolveRaf = 0;
    }
  }

  function setDissolveTarget(v) {
    dissolveTarget = Math.max(0, Math.min(1.06, v));
    const is3D = dissolveTarget > 0.6;
    dissolveToggle.setAttribute('aria-pressed', String(is3D));
    dissolveLabel.textContent = is3D ? 'Lihat Glen asli' : 'Lihat wujud 3D';
    if (!dissolveRaf) dissolveRaf = requestAnimationFrame(tickDissolve);
  }

  const imgGlen = new Image();
  const img3D = new Image();
  let loadedCount = 0;

  function onDissolveAssetsReady() {
    loadedCount++;
    if (loadedCount < 2) return;
    // Prepare Layer A: Real Glen Photo
    drawCover(ctxA, imgGlen, GW, GH, 0.2);
    pxA = ctxA.getImageData(0, 0, GW, GH);

    // Prepare Layer B: 3D Superglen on sleek dark cobalt-editorial studio backdrop
    const grad = ctxB.createRadialGradient(GW * 0.5, GH * 0.44, 10, GW * 0.5, GH * 0.5, GW * 0.85);
    grad.addColorStop(0, '#2B5CE6');
    grad.addColorStop(0.58, '#102358');
    grad.addColorStop(1, '#081028');
    ctxB.fillStyle = grad;
    ctxB.fillRect(0, 0, GW, GH);
    const ratio = img3D.naturalWidth / img3D.naturalHeight;
    const th = GH * 0.88;
    const tw = th * ratio;
    ctxB.drawImage(img3D, (GW - tw) / 2, (GH - th) * 0.55, tw, th);
    pxB = ctxB.getImageData(0, 0, GW, GH);

    dissolveCur = 0.0;
    renderDissolveFrame(0.0);
    if (!reducedMotion.matches) setDissolveTarget(0.42);
    else { dissolveCur = 1; renderDissolveFrame(1); }
  }

  imgGlen.onload = onDissolveAssetsReady;
  img3D.onload = onDissolveAssetsReady;
  imgGlen.src = './assets/photo-glen-barongsai.webp';
  img3D.src = './assets/hero-superglen.webp';

  dissolveToggle.addEventListener('click', () => {
    const next = dissolveTarget > 0.6 ? 0.0 : 1.06;
    setDissolveTarget(next);
    sfx.chime();
  });

  let draggingDissolve = false;
  alloyStage.addEventListener('pointerdown', (e) => {
    if (!alloyVideo.hidden || e.target === closeVideoBtn) return;
    draggingDissolve = true;
    const r = alloyStage.getBoundingClientRect();
    const p = (e.clientX - r.left) / r.width;
    setDissolveTarget(p * 1.06);
  });
  window.addEventListener('pointermove', (e) => {
    if (!draggingDissolve) return;
    const r = alloyStage.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    setDissolveTarget(p * 1.06);
  });
  window.addEventListener('pointerup', () => { draggingDissolve = false; });

  // Clean inline video toggle inside the Alloy stage
  openVideoBtn.addEventListener('click', () => {
    dissolveCanvas.hidden = true;
    alloyHint.hidden = true;
    alloyVideo.hidden = false;
    closeVideoBtn.hidden = false;
    alloyVideo.play().catch(() => {});
  });
  closeVideoBtn.addEventListener('click', () => {
    alloyVideo.pause();
    alloyVideo.hidden = true;
    closeVideoBtn.hidden = true;
    dissolveCanvas.hidden = false;
    alloyHint.hidden = false;
  });

  /* ========================================================================
     3. EFFECT #10 KITE & COMPASS — FULL-BLEED CANVAS BRUSHSTROKE WIPE
     ======================================================================== */
  const LANDMARKS = [
    {
      title: 'Gedung Barongsai Tua',
      desc: 'Bangunan berkepala Barongsai ikonik di puncak bukit pinus — markas rahasia Superglen & lab Nino.',
      img: './assets/world-bukit.webp',
    },
    {
      title: 'Alun-Alun & Menara Jam',
      desc: 'Pusat kota ceria dengan air mancur, koin melayang, serta gerbang balap Cheetah & Hiu Biru.',
      img: './assets/world-alun.webp',
    },
    {
      title: 'Pasar Botanica',
      desc: 'Deretan kios warna-warni, Vespa klasik, dan warga ramah yang seru dijelajahi naik sepeda.',
      img: './assets/world-pasar.webp',
    },
    {
      title: 'Sekolah Glen & Aara',
      desc: 'Sekolah ceria dengan bendera Merah Putih berkibar — titik awal petualangan Glen dan Aara.',
      img: './assets/world-sekolah.webp',
    },
    {
      title: 'Menara Lampion & Bukit',
      desc: 'Sudut jalanan asri dengan sepeda terparkir dan Gedung Barongsai gagah di puncak bukit.',
      img: './assets/world-botanica.webp',
    },
  ];

  const brushViewport = document.getElementById('brush-viewport');
  const brushCanvas = document.getElementById('brush-canvas');
  const bCtx = brushCanvas.getContext('2d');
  const bcIndex = document.getElementById('bc-index');
  const kotaTitle = document.getElementById('kota-title');
  const bcDesc = document.getElementById('bc-desc');
  const brushDots = document.getElementById('brush-dots');
  const brushPrev = document.getElementById('brush-prev');
  const brushNext = document.getElementById('brush-next');

  const landmarkImgs = LANDMARKS.map((l) => {
    const im = new Image();
    im.src = l.img;
    return im;
  });

  // Procedural bristle bands for organic Kite & Compass brushstroke sweep
  const BRUSH_BANDS = 26;
  const bandMeta = Array.from({ length: BRUSH_BANDS }, (_, i) => ({
    delay: ((i * 37) % 11) * 0.025 + Math.sin(i * 1.4) * 0.04,
    speed: 1.05 + ((i * 19) % 7) * 0.06,
    jagged: 14 + ((i * 23) % 24),
  }));

  let curLand = 0;
  let prevLand = 0;
  let brushProg = 1;
  let brushDir = 1;
  let brushRaf = 0;

  function resizeBrush() {
    const r = brushViewport.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    brushCanvas.width = Math.max(1, Math.floor(r.width * dpr));
    brushCanvas.height = Math.max(1, Math.floor(r.height * dpr));
    drawBrushFrame(brushProg);
  }

  function drawCoverCanvas(ctx, img, w, h) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
    if (ir > cr) { sw = sh * cr; sx = (img.naturalWidth - sw) / 2; }
    else { sh = sw / cr; sy = (img.naturalHeight - sh) / 2; }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  }

  function drawBrushFrame(p) {
    const w = brushCanvas.width;
    const h = brushCanvas.height;
    if (!w || !h) return;

    const fromImg = landmarkImgs[prevLand];
    const toImg = landmarkImgs[curLand];

    if (p >= 1 || reducedMotion.matches) {
      drawCoverCanvas(bCtx, toImg, w, h);
      return;
    }

    // 1. Base previous landmark
    drawCoverCanvas(bCtx, fromImg, w, h);

    // 2. Painterly horizontal brushstroke clip revealing new landmark!
    bCtx.save();
    bCtx.beginPath();
    const bandH = h / BRUSH_BANDS;
    for (let i = 0; i < BRUSH_BANDS; i++) {
      const bm = bandMeta[i];
      const localP = Math.max(0, Math.min(1, (p - bm.delay) * bm.speed * 1.45));
      const eased = 1 - Math.pow(1 - localP, 3);
      const y0 = i * bandH - 2;
      const bh = bandH + 4;
      const bw = eased * (w + bm.jagged * 2);
      if (bw > 0) {
        const x0 = brushDir >= 0 ? -bm.jagged : w - bw + bm.jagged;
        bCtx.rect(x0, y0, bw, bh);
      }
    }
    bCtx.clip();
    drawCoverCanvas(bCtx, toImg, w, h);
    bCtx.restore();
  }

  function animateBrush() {
    brushProg += 0.032;
    if (brushProg >= 1) {
      brushProg = 1;
      drawBrushFrame(1);
      brushRaf = 0;
      return;
    }
    drawBrushFrame(brushProg);
    brushRaf = requestAnimationFrame(animateBrush);
  }

  function switchLandmark(nextIdx, dir = 1) {
    const target = (nextIdx + LANDMARKS.length) % LANDMARKS.length;
    if (target === curLand) return;
    prevLand = curLand;
    curLand = target;
    brushDir = dir;
    brushProg = 0;

    const L = LANDMARKS[curLand];
    bcIndex.textContent = `0${curLand + 1} / 0${LANDMARKS.length}`;
    kotaTitle.textContent = L.title;
    bcDesc.textContent = L.desc;
    [...brushDots.children].forEach((d, i) => d.classList.toggle('active', i === curLand));
    sfx.thump();

    if (brushRaf) cancelAnimationFrame(brushRaf);
    brushRaf = requestAnimationFrame(animateBrush);
  }

  LANDMARKS.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `bp-dot${i === 0 ? ' active' : ''}`;
    dot.setAttribute('aria-label', `Lokasi ${i + 1}`);
    dot.addEventListener('click', () => switchLandmark(i, i >= curLand ? 1 : -1));
    brushDots.appendChild(dot);
  });

  brushPrev.addEventListener('click', () => switchLandmark(curLand - 1, -1));
  brushNext.addEventListener('click', () => switchLandmark(curLand + 1, 1));

  // Swipe support on full-bleed brushstroke canvas
  let bTouchX = 0;
  brushViewport.addEventListener('touchstart', (e) => { bTouchX = e.touches[0].clientX; }, { passive: true });
  brushViewport.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - bTouchX;
    if (Math.abs(dx) > 48) switchLandmark(curLand + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });

  landmarkImgs[0].onload = resizeBrush;
  window.addEventListener('resize', resizeBrush, { passive: true });
  resizeBrush();

  // Clean Horizontal Strip of Action Shots
  const ACTION_CARDS = [
    { title: 'Terbang dengan Roket', desc: 'Melesat bebas melintasi langit Kota Botanica.', img: './assets/feat-fly.webp' },
    { title: 'Lawan Gorila & Elang', desc: 'Jinakkan 8 bos usil dengan Sinar Kebaikan tanpa kekerasan.', img: './assets/feat-laser.webp' },
    { title: 'Kuis Suara Usia 4+', desc: 'Berhitung, membaca, Inggris & Mandarin bersama Nino.', img: './assets/feat-quiz.webp' },
    { title: 'Gowes & Skateboard', desc: 'Naik sepeda & papan luncur keliling pasar dan alun-alun.', img: './assets/feat-bike.webp' },
    { title: 'Lomba Cheetah & Hiu', desc: 'Adu cepat di Padang Savana dan berenang di Pantai Botanica.', img: './assets/feat-cheetah-race.webp' },
  ];
  const actionStrip = document.getElementById('action-strip');
  ACTION_CARDS.forEach((it) => {
    const card = document.createElement('article');
    card.className = 'strip-card';
    card.innerHTML = `<img src="${it.img}" alt="${it.title}"><div class="strip-body"><strong>${it.title}</strong><span>${it.desc}</span></div>`;
    actionStrip.appendChild(card);
  });

  /* ========================================================================
     4. SECTION 4: CLEAN GALLERY PLAYBOX (VOICE QUIZ 4+ & 8-BOS ARENA)
     ======================================================================== */
  const segTabs = document.querySelectorAll('.seg-tab');
  const panelQuiz = document.getElementById('panel-quiz');
  const panelBoss = document.getElementById('panel-boss');

  segTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const m = tab.dataset.mode;
      segTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });
      panelQuiz.hidden = m !== 'quiz';
      panelBoss.hidden = m !== 'boss';
    });
  });

  const QUESTIONS = [
    { topic: 'Bahasa Inggris · Usia 4+', emoji: '🐱', q: 'Apa bahasa Inggrisnya "kucing"?', speak: 'Apa bahasa Inggrisnya kucing?', opts: ['bird', 'cat', 'dog'], ans: 1, ok: 'Betul! "Cat" artinya kucing.' },
    { topic: 'Berhitung · Usia 4+', emoji: '🍎🍎 + 🍎', q: '2 apel ditambah 1 apel jadi berapa?', speak: 'Dua apel ditambah satu apel jadi berapa?', opts: ['2', '3', '4'], ans: 1, ok: 'Tepat! 2 ditambah 1 sama dengan 3.' },
    { topic: 'Bahasa Mandarin · Usia 4+', emoji: '👋', q: 'Apa arti "Nǐ hǎo" (你好)?', speak: 'Apa arti Ni hao dalam bahasa Mandarin?', opts: ['Halo', 'Tidur', 'Makan'], ans: 0, ok: 'Benar! Ni hao artinya Halo.' },
    { topic: 'Membaca · Usia 4+', emoji: '🦁', q: 'Kata "BA-RONG-SAI" diawali huruf apa?', speak: 'Kata Barongsai diawali huruf apa?', opts: ['B', 'M', 'S'], ans: 0, ok: 'Hebat! Barongsai diawali huruf B.' },
  ];

  let qIdx = 0;
  let qLocked = false;
  const qTopic = document.getElementById('q-topic');
  const qProgress = document.getElementById('q-progress');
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
    qProgress.textContent = `0${qIdx + 1} / 0${QUESTIONS.length}`;
    qEmoji.textContent = q.emoji;
    qText.textContent = q.q;
    qFb.hidden = true;
    ninoBox.classList.remove('happy');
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
      btn.classList.add('correct');
      qFb.hidden = false;
      qFb.className = 'q-result ok';
      qFbText.textContent = q.ok;
      ninoBox.classList.add('happy');
      ninoMsg.textContent = q.ok;
      sfx.chime();
      qNextBtn.textContent = qIdx === QUESTIONS.length - 1 ? 'Ulang Kuis ↻' : 'Lanjut →';
    } else {
      btn.classList.add('wrong');
      qFb.hidden = false;
      qFb.className = 'q-result no';
      qFbText.textContent = 'Hampir tepat! Coba pilihan lain — di Superglen tidak ada Game Over.';
      ninoMsg.textContent = 'Santai, coba lagi ya!';
      sfx.oops();
      setTimeout(() => btn.classList.remove('wrong'), 380);
    }
  }

  voiceBtn.addEventListener('click', () => {
    speakID(QUESTIONS[qIdx].speak);
    ninoMsg.textContent = 'Nino sedang membacakan soalnya untuk si kecil...';
  });
  qNextBtn.addEventListener('click', () => { qIdx = (qIdx + 1) % QUESTIONS.length; renderQ(); });
  renderQ();

  // Boss Arena with Spring Bounce Physics
  const BOSSES = [
    { id: 'gorila', name: 'Raja Gorila', img: './assets/enemy-gorila.webp', bad: 'Terlalu heboh', good: 'Suka joget bareng' },
    { id: 'elang', name: 'Elang Belang', img: './assets/enemy-elang.webp', bad: 'Sayap es & api', good: 'Teman terbang' },
    { id: 'curut', name: 'Curut Cemberut', img: './assets/enemy-curut.webp', bad: 'Suka cemberut', good: 'Jadi suka senyum' },
    { id: 'ular', name: 'Ular Melar', img: './assets/enemy-ular.webp', bad: 'Halangi jalan', good: 'Penjaga taman' },
    { id: 'tikus', name: 'Tikus Rakus', img: './assets/enemy-tikus.webp', bad: 'Ambil buah pasar', good: 'Suka berbagi' },
    { id: 'jerapah', name: 'Jerapah Tinggi', img: './assets/enemy-jerapah.webp', bad: 'Suka melamun', good: 'Penunjuk arah' },
    { id: 'cheetah', name: 'Cheetah Cepat', img: './assets/enemy-cheetah.webp', bad: 'Tantang lari', good: 'Sahabat olahraga' },
    { id: 'hiu', name: 'Hiu Biru', img: './assets/enemy-hiu.webp', bad: 'Bikin ombak', good: 'Pemandu pantai' },
  ];

  const bossGrid = document.getElementById('boss-grid');
  const bossCounter = document.getElementById('boss-counter');
  const peaceBarFill = document.getElementById('peace-bar-fill');
  const bossSet = new Set();

  BOSSES.forEach((b) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'boss-card';
    card.innerHTML = `
      <div class="boss-img"><img src="${b.img}" alt="${b.name}"></div>
      <h4>${b.name}</h4>
      <p>${b.bad}</p>
      <span class="boss-state">Ketuk untuk jinakkan</span>
    `;
    const imgEl = card.querySelector('img');
    card.addEventListener('click', () => {
      const st = ensurePhys(imgEl);
      if (!reducedMotion.matches) {
        st.vy = -12; st.vr = (Math.random() > 0.5 ? 1 : -1) * 16;
        if (!physRaf) physRaf = requestAnimationFrame(stepDriftPhysics);
      }
      const desc = card.querySelector('p');
      const state = card.querySelector('.boss-state');
      if (bossSet.has(b.id)) {
        bossSet.delete(b.id);
        card.classList.remove('tamed');
        desc.textContent = b.bad;
        state.textContent = 'Ketuk untuk jinakkan';
      } else {
        bossSet.add(b.id);
        card.classList.add('tamed');
        desc.textContent = b.good;
        state.textContent = 'Sahabat Superglen ✓';
        sfx.chime();
      }
      bossCounter.textContent = bossSet.size === BOSSES.length
        ? '8 / 8 semua bos telah menjadi sahabat Superglen'
        : `${bossSet.size} / ${BOSSES.length} berubah jadi sahabat · Ketuk untuk memantulkan`;
      peaceBarFill.style.width = `${(bossSet.size / BOSSES.length) * 100}%`;
    });
    bossGrid.appendChild(card);
  });

  /* ========================================================================
     5. EFFECT #09 PLUMB — ORGANIC LIQUID COLOUR FLOOD TRANSITION (#traktir)
     ======================================================================== */
  const plumbSec = document.getElementById('traktir');
  const floodCanvas = document.getElementById('flood-canvas');
  const fCtx = floodCanvas.getContext('2d');
  const swatchBtns = document.querySelectorAll('.swatch-btn');
  const sheetTier = document.getElementById('sheet-tier');
  const impactNote = document.getElementById('impact-note');
  const customInput = document.getElementById('custom-amt-input');
  const traktirCta = document.getElementById('traktir-main-cta');

  let baseColor = '#6B1D24';
  let floods = [];
  let floodRaf = 0;

  function resizeFlood() {
    const r = plumbSec.getBoundingClientRect();
    floodCanvas.width = Math.max(1, Math.floor(r.width));
    floodCanvas.height = Math.max(1, Math.floor(r.height));
    fCtx.fillStyle = baseColor;
    fCtx.fillRect(0, 0, floodCanvas.width, floodCanvas.height);
  }

  function drawOrganicBlob(ctx, cx, cy, radius, seed, color) {
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const wobble = 1
        + Math.sin(a * 5 + seed) * 0.065
        + Math.cos(a * 9 - seed * 1.4) * 0.035
        + Math.sin(a * 3 + seed * 0.7) * 0.05;
      const rad = radius * wobble;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function stepFlood() {
    const w = floodCanvas.width;
    const h = floodCanvas.height;
    fCtx.fillStyle = baseColor;
    fCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < floods.length; i++) {
      const fl = floods[i];
      fl.r += (fl.maxR - fl.r) * 0.085 + 16;
      fl.seed += 0.05;
      drawOrganicBlob(fCtx, fl.x, fl.y, fl.r, fl.seed, fl.color);
    }

    while (floods.length && floods[0].r >= floods[0].maxR * 0.98) {
      baseColor = floods[0].color;
      plumbSec.style.background = baseColor;
      floods.shift();
    }

    if (floods.length) {
      floodRaf = requestAnimationFrame(stepFlood);
    } else {
      fCtx.fillStyle = baseColor;
      fCtx.fillRect(0, 0, w, h);
      floodRaf = 0;
    }
  }

  function triggerColourFlood(color, originEl) {
    if (reducedMotion.matches) {
      baseColor = color;
      plumbSec.style.background = color;
      resizeFlood();
      return;
    }
    const sr = plumbSec.getBoundingClientRect();
    let ox = floodCanvas.width * 0.35;
    let oy = floodCanvas.height * 0.55;
    if (originEl) {
      const br = originEl.getBoundingClientRect();
      ox = br.left - sr.left + br.width / 2;
      oy = br.top - sr.top + br.height / 2;
    }
    const maxR = Math.hypot(Math.max(ox, floodCanvas.width - ox), Math.max(oy, floodCanvas.height - oy)) * 1.18;
    floods.push({ x: ox, y: oy, r: 16, maxR, color, seed: Math.random() * 10 });
    if (!floodRaf) floodRaf = requestAnimationFrame(stepFlood);
  }

  let selectedAmt = 35000;
  function updateTraktirCta(amt) {
    traktirCta.textContent = `Traktir Daddy & Superglen — ${formatRp(amt)} →`;
  }

  swatchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      swatchBtns.forEach((b) => b.classList.toggle('active', b === btn));
      selectedAmt = Number(btn.dataset.amt);
      customInput.value = '';
      sheetTier.textContent = btn.dataset.tier;
      impactNote.textContent = btn.dataset.note;
      updateTraktirCta(selectedAmt);
      triggerColourFlood(btn.dataset.color, btn);
      sfx.flood();
    });
  });

  customInput.addEventListener('input', () => {
    const digits = customInput.value.replace(/\D/g, '');
    if (!digits) {
      customInput.value = '';
      updateTraktirCta(selectedAmt);
      return;
    }
    const val = Number(digits);
    customInput.value = val.toLocaleString('id-ID');
    swatchBtns.forEach((b) => b.classList.remove('active'));
    updateTraktirCta(val);
    if (val >= 250000) sheetTier.textContent = 'Pahlawan Utama Botanica';
    else if (val >= 150000) sheetTier.textContent = 'Sponsor Chapter Baru';
    else if (val >= 75000) sheetTier.textContent = 'Sponsor Suara & Kuis';
    else sheetTier.textContent = 'Pendukung Superglen';
  });

  window.addEventListener('resize', resizeFlood, { passive: true });
  resizeFlood();

  // Supporter Marquee
  const HERO_NAMES = [
    'Mama Rafa · Jakarta', 'Papah Kenzo · Surabaya', 'Bunda Aisyah · Bandung',
    'Om Budi · Semarang', 'Keluarga Nara · Yogyakarta', 'Mama Chloe · Medan',
    'Ayah Arka · Bekasi', 'Tante Siska · Bali',
  ];
  const wallInput = document.getElementById('wall-name-input');
  const wallApplyBtn = document.getElementById('wall-apply-btn');
  const wallTrack = document.getElementById('wall-track');

  function renderWall(custom) {
    const list = custom ? [`★ ${custom} (Baru)`, ...HERO_NAMES] : [...HERO_NAMES];
    const html = list.map((n, i) => `<span class="wall-item${custom && i === 0 ? ' user-star' : ''}">${n}</span>`).join('');
    wallTrack.innerHTML = html + html;
  }
  renderWall('');

  function applyWall() {
    const v = wallInput.value.trim();
    if (!v) return;
    renderWall(v);
    sfx.chime();
    wallInput.value = '';
    wallInput.placeholder = `Terpasang: ${v}`;
  }
  wallApplyBtn.addEventListener('click', applyWall);
  wallInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyWall(); });
})();
