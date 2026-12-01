/* Lightweight confetti on a full-screen canvas */
window.Confetti = (function () {
  'use strict';
  const canvas = document.getElementById('confetti');
  const g = canvas.getContext('2d');
  const COLORS = ['#7b5cff', '#ff5a36', '#00c2a8', '#ffd23f', '#ff4fa8', '#3de0ff', '#c6ff3d'];
  let parts = [], raf = null, W = 0, H = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function add(x, y, vx, vy) {
    if (parts.length > 700) parts.shift();
    parts.push({
      x: x, y: y, vx: vx, vy: vy,
      w: 6 + Math.random() * 7, h: 9 + Math.random() * 9,
      r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.35,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      life: 0, max: 140 + Math.random() * 90,
      round: Math.random() < 0.3
    });
  }

  function burst(x, y, n, opts) {
    opts = opts || {};
    const angle = opts.angle == null ? -Math.PI / 2 : opts.angle;
    const spread = opts.spread == null ? Math.PI * 2 : opts.spread;
    const speed = opts.speed || 9;
    for (let i = 0; i < (n || 60); i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const s = speed * (0.35 + Math.random() * 0.85);
      add(x, y, Math.cos(a) * s, Math.sin(a) * s);
    }
    start();
  }

  function cannons() {
    burst(0, H, 110, { angle: -Math.PI / 3, spread: 0.7, speed: 20 });
    burst(W, H, 110, { angle: -Math.PI * 2 / 3, spread: 0.7, speed: 20 });
  }

  function rain(n) {
    for (let i = 0; i < (n || 120); i++) add(Math.random() * W, -20 - Math.random() * H * 0.6, (Math.random() - 0.5) * 2, 2 + Math.random() * 3);
    start();
  }

  function start() { if (!raf) raf = requestAnimationFrame(loop); }

  function loop() {
    g.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life++;
      p.vy += 0.22; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx + Math.sin((p.life + i) * 0.08) * 0.6;
      p.y += p.vy; p.r += p.vr;
      if (p.life > p.max || p.y > H + 40) { parts.splice(i, 1); continue; }
      g.save();
      g.globalAlpha = Math.min(1, (p.max - p.life) / 30);
      g.translate(p.x, p.y); g.rotate(p.r);
      g.fillStyle = p.c;
      if (p.round) { g.beginPath(); g.arc(0, 0, p.w / 2, 0, 6.28); g.fill(); }
      else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.3)) + 2);
      g.restore();
    }
    raf = parts.length ? requestAnimationFrame(loop) : (g.clearRect(0, 0, W, H), null);
  }

  return { burst: burst, cannons: cannons, rain: rain };
})();
