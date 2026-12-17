/**
 * Bầu trời phía sau nội dung: sao lấp lánh, thỉnh thoảng có sao băng.
 * API: window.SkyFX.shootingStar(), .meteorShower(n)
 */
(function () {
  "use strict";
  const canvas = document.getElementById("sky-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0, H = 0, dpr = 1, last = 0, time = 0, nextMeteor = 3;
  let stars = [];
  const meteors = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const count = Math.round(Math.min(260, (W * H) / 5200));
    stars = Array.from({ length: count }, () => {
      const big = Math.random() < 0.08;
      const tintRoll = Math.random();
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: big ? 1.2 + Math.random() * 0.9 : 0.4 + Math.random() * 0.8,
        big,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.8,
        tint: tintRoll < 0.15 ? "255, 226, 170" : tintRoll < 0.3 ? "190, 215, 255" : "255, 255, 255"
      };
    });
  }

  function shootingStar() {
    const fromLeft = Math.random() < 0.5;
    const angle = Math.PI / 8 + Math.random() * 0.3;
    const speed = 650 + Math.random() * 450;
    meteors.push({
      x: fromLeft ? Math.random() * W * 0.55 : W * 0.45 + Math.random() * W * 0.55,
      y: Math.random() * H * 0.4,
      vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 0.8 + Math.random() * 0.5,
      len: 110 + Math.random() * 110
    });
  }

  function meteorShower(n) {
    for (let i = 0; i < (n || 6); i++) setTimeout(shootingStar, i * 260 + Math.random() * 200);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    time += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    for (const s of stars) {
      const a = reduceMotion ? 0.7 : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(s.phase + time * s.speed));
      ctx.fillStyle = `rgba(${s.tint}, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.big) { // ánh chữ thập cho sao to
        ctx.fillStyle = `rgba(${s.tint}, ${(a * 0.35).toFixed(3)})`;
        ctx.fillRect(s.x - s.r * 4, s.y - 0.4, s.r * 8, 0.8);
        ctx.fillRect(s.x - 0.4, s.y - s.r * 4, 0.8, s.r * 8);
      }
    }

    if (!reduceMotion) {
      nextMeteor -= dt;
      if (nextMeteor <= 0) { shootingStar(); nextMeteor = 5 + Math.random() * 7; }
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const p = m.life / m.maxLife;
      if (p >= 1) { meteors.splice(i, 1); continue; }
      const alpha = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
      const speed = Math.hypot(m.vx, m.vy);
      const tx = m.x - (m.vx / speed) * m.len;
      const ty = m.y - (m.vy / speed) * m.len;
      const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
      grad.addColorStop(0, `rgba(255, 250, 230, ${alpha})`);
      grad.addColorStop(1, "rgba(255, 250, 230, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  resize();
  let resizeTimer = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });
  requestAnimationFrame(frame);

  window.SkyFX = { shootingStar, meteorShower };
})();
