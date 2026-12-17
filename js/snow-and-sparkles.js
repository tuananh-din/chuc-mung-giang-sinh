/**
 * Tuyết rơi phủ trước nội dung + hiệu ứng khi chạm: bông tuyết, ngôi sao, trái tim, ánh lấp lánh,
 * hộp quà, kẹo gậy, chuông, mũ ông già Noel.
 * API: window.SnowFX.burst(x, y, opts)   — bung hiệu ứng tại toạ độ màn hình
 *                                          (opts.kinds: "snow" | "star" | "heart" | "sparkle" | "gift" | "candy" | "bell" | "hat")
 *      window.SnowFX.trail(x, y)         — vệt lấp lánh theo con trỏ
 *      window.SnowFX.dust(x, y, dir)     — một hạt bụi lấp lánh rơi nhẹ (vệt sau xe tuần lộc)
 *      window.SnowFX.nudge(dx)           — con trỏ di chuyển làm gió thổi tuyết
 *      window.SnowFX.cycleLevel()        — đổi lượng tuyết, trả về { index, label }
 */
(function () {
  "use strict";
  const canvas = document.getElementById("snow-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;

  // ---------- Vẽ sẵn các hình nhỏ (sprite) để mỗi khung hình chỉ cần drawImage ----------
  function sprite(size, draw) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    g.translate(size / 2, size / 2);
    draw(g, size / 2);
    return c;
  }

  // Chấm tuyết mềm
  const SOFT = sprite(32, (g, r) => {
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, r);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.35, "rgba(255, 255, 255, .85)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fill();
  });

  // Bông tuyết 6 cánh có nhánh
  function crystal(color, glow) {
    return sprite(64, (g, r) => {
      g.strokeStyle = color;
      g.lineCap = "round";
      g.shadowColor = glow;
      g.shadowBlur = 5;
      const arm = r * 0.74;
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -arm);
        g.stroke();
        g.lineWidth = 2.2;
        [[0.42, 0.28], [0.68, 0.2]].forEach(([pos, len]) => {
          const y = -arm * pos, b = arm * len;
          g.beginPath();
          g.moveTo(0, y); g.lineTo(-b, y - b);
          g.moveTo(0, y); g.lineTo(b, y - b);
          g.stroke();
        });
        g.restore();
      }
      g.fillStyle = color;
      g.beginPath();
      g.arc(0, 0, 3.4, 0, TAU);
      g.fill();
    });
  }
  const CRYSTAL = crystal("rgba(255, 255, 255, .96)", "rgba(180, 215, 255, .9)");
  const CRYSTAL_BLUE = crystal("rgba(205, 230, 255, .96)", "rgba(140, 190, 255, .9)");

  // Ngôi sao 5 cánh
  function star(fill, glow) {
    return sprite(64, (g, r) => {
      g.shadowColor = glow;
      g.shadowBlur = 9;
      g.fillStyle = fill;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 ? r * 0.3 : r * 0.68;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      g.closePath();
      g.fill();
    });
  }
  const STAR_GOLD = star("#ffd76a", "rgba(255, 200, 80, .95)");
  const STAR_WHITE = star("#fff6dc", "rgba(255, 240, 200, .95)");

  // Trái tim
  function heart(fill, glow) {
    return sprite(64, (g, r) => {
      g.shadowColor = glow;
      g.shadowBlur = 8;
      g.fillStyle = fill;
      const s = r * 0.72;
      g.beginPath();
      g.moveTo(0, s * 0.9);
      g.bezierCurveTo(-s * 1.3, s * 0.05, -s * 0.78, -s * 1.0, 0, -s * 0.36);
      g.bezierCurveTo(s * 0.78, -s * 1.0, s * 1.3, s * 0.05, 0, s * 0.9);
      g.fill();
    });
  }
  const HEART_RED = heart("#ff4d6d", "rgba(255, 77, 109, .85)");
  const HEART_PINK = heart("#ff9ec4", "rgba(255, 158, 196, .85)");

  // Ánh lấp lánh 4 cánh
  const SPARKLE = sprite(48, (g, r) => {
    g.shadowColor = "rgba(255, 240, 190, 1)";
    g.shadowBlur = 7;
    g.fillStyle = "#fffbe8";
    const a = r * 0.78, b = r * 0.12;
    g.beginPath();
    g.moveTo(0, -a);
    g.quadraticCurveTo(b, -b, a, 0);
    g.quadraticCurveTo(b, b, 0, a);
    g.quadraticCurveTo(-b, b, -a, 0);
    g.quadraticCurveTo(-b, -b, 0, -a);
    g.fill();
  });

  // Hình chữ nhật bo góc (tự vẽ để chạy được cả trên trình duyệt cũ)
  function roundRect(g, x, y, w, h, rad) {
    g.beginPath();
    g.moveTo(x + rad, y);
    g.arcTo(x + w, y, x + w, y + h, rad);
    g.arcTo(x + w, y + h, x, y + h, rad);
    g.arcTo(x, y + h, x, y, rad);
    g.arcTo(x, y, x + w, y, rad);
    g.closePath();
  }

  // Hộp quà nhỏ có nơ
  function gift(box, ribbon) {
    return sprite(64, (g, r) => {
      const w = r * 0.95, h = r * 0.8, x = -w / 2, y = -h / 2 + r * 0.18;
      g.shadowColor = "rgba(0, 0, 0, .3)";
      g.shadowBlur = 4;
      g.fillStyle = box;
      roundRect(g, x, y, w, h, r * 0.06);
      g.fill();
      g.shadowBlur = 0;
      g.fillStyle = "rgba(0, 0, 0, .14)";
      g.fillRect(x, y + h * 0.24, w, h * 0.06);
      g.fillStyle = ribbon;
      g.fillRect(-w * 0.09, y, w * 0.18, h);
      g.strokeStyle = ribbon;
      g.lineWidth = r * 0.11;
      g.beginPath(); g.ellipse(-r * 0.15, y - r * 0.1, r * 0.15, r * 0.09, -0.5, 0, TAU); g.stroke();
      g.beginPath(); g.ellipse(r * 0.15, y - r * 0.1, r * 0.15, r * 0.09, 0.5, 0, TAU); g.stroke();
    });
  }

  // Kẹo gậy sọc đỏ trắng
  const CANDY = sprite(64, (g, r) => {
    const path = () => {
      g.beginPath();
      g.moveTo(r * 0.14, r * 0.72);
      g.lineTo(r * 0.14, -r * 0.22);
      g.arc(-r * 0.14, -r * 0.22, r * 0.28, 0, Math.PI, true);
    };
    g.lineCap = "round";
    g.lineWidth = r * 0.24;
    g.shadowColor = "rgba(0, 0, 0, .25)";
    g.shadowBlur = 3;
    g.strokeStyle = "#fffaf3";
    path(); g.stroke();
    g.shadowBlur = 0;
    g.lineCap = "butt";
    g.strokeStyle = "#e0364d";
    g.setLineDash([r * 0.15, r * 0.15]);
    path(); g.stroke();
  });

  // Chuông vàng có nơ đỏ
  const BELL = sprite(64, (g, r) => {
    g.shadowColor = "rgba(255, 200, 80, .8)";
    g.shadowBlur = 6;
    g.fillStyle = "#f4c95d";
    g.beginPath();
    g.moveTo(-r * 0.52, r * 0.36);
    g.quadraticCurveTo(-r * 0.42, r * 0.1, -r * 0.36, -r * 0.18);
    g.quadraticCurveTo(-r * 0.3, -r * 0.54, 0, -r * 0.55);
    g.quadraticCurveTo(r * 0.3, -r * 0.54, r * 0.36, -r * 0.18);
    g.quadraticCurveTo(r * 0.42, r * 0.1, r * 0.52, r * 0.36);
    g.closePath();
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = "#d9962a";
    g.fillRect(-r * 0.54, r * 0.3, r * 1.08, r * 0.1);
    g.fillStyle = "#b8792a";
    g.beginPath(); g.arc(0, r * 0.48, r * 0.11, 0, TAU); g.fill();
    g.fillStyle = "#d8364a";
    g.beginPath(); g.ellipse(-r * 0.16, -r * 0.62, r * 0.16, r * 0.09, -0.4, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(r * 0.16, -r * 0.62, r * 0.16, r * 0.09, 0.4, 0, TAU); g.fill();
  });

  // Mũ ông già Noel
  const HAT = sprite(64, (g, r) => {
    g.shadowColor = "rgba(0, 0, 0, .3)";
    g.shadowBlur = 3;
    g.fillStyle = "#d8364a";
    g.beginPath();
    g.moveTo(-r * 0.52, r * 0.3);
    g.quadraticCurveTo(-r * 0.42, -r * 0.5, r * 0.12, -r * 0.55);
    g.quadraticCurveTo(r * 0.56, -r * 0.52, r * 0.62, r * 0.06);
    g.lineTo(r * 0.46, r * 0.08);
    g.quadraticCurveTo(r * 0.36, -r * 0.18, r * 0.24, -r * 0.14);
    g.quadraticCurveTo(r * 0.32, r * 0.08, r * 0.42, r * 0.3);
    g.closePath();
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = "#fbfdff";
    roundRect(g, -r * 0.62, r * 0.2, r * 1.12, r * 0.26, r * 0.13);
    g.fill();
    g.beginPath(); g.arc(r * 0.56, r * 0.12, r * 0.15, 0, TAU); g.fill();
  });

  const KINDS = {
    snow: [CRYSTAL, CRYSTAL_BLUE, CRYSTAL],
    star: [STAR_GOLD, STAR_GOLD, STAR_WHITE],
    heart: [HEART_RED, HEART_PINK],
    sparkle: [SPARKLE],
    gift: [gift("#d8364a", "#f4c95d"), gift("#1f7a52", "#ff7a8c"), gift("#3d8bd8", "#ffffff"), gift("#f4c95d", "#d8364a")],
    candy: [CANDY],
    bell: [BELL],
    hat: [HAT]
  };
  // Chạm vào chỗ trống: chủ yếu là tuyết, xen lẫn sao, tim và đồ Giáng sinh
  const DEFAULT_KINDS = ["snow", "snow", "snow", "star", "star", "sparkle", "heart", "gift", "candy", "bell", "hat"];
  const FESTIVE = { gift: 1, candy: 1, bell: 1, hat: 1 };
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  // ---------- Trạng thái ----------
  const LEVELS = [
    { label: "❄ Tuyết rơi nhẹ", density: 0.45 },
    { label: "❄❄ Tuyết rơi", density: 1 },
    { label: "❄❄❄ Bão tuyết!", density: 2.4 }
  ];
  let level = 1;
  let W = 0, H = 0, dpr = 1, last = 0, time = 0;
  let wind = 0, windTarget = 0, gustIn = 0, pointerWind = 0;
  const flakes = [];
  const parts = [];
  const rings = [];

  function targetCount() {
    const base = Math.min(170, Math.max(55, ((W * H) / (1280 * 800)) * 140));
    return Math.round(base * LEVELS[level].density * (reduceMotion ? 0.4 : 1));
  }

  function makeFlake(anywhere) {
    const depth = Math.random(); // 0 = xa, 1 = gần
    const isCrystal = depth > 0.7 && Math.random() < 0.55;
    const size = isCrystal ? 7 + depth * 11 : 2 + depth * 5.5;
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -size * 2 - Math.random() * 60,
      size,
      depth,
      isCrystal,
      img: isCrystal ? (Math.random() < 0.5 ? CRYSTAL : CRYSTAL_BLUE) : SOFT,
      vy: 16 + depth * 50 + Math.random() * 12,
      swayAmp: 6 + Math.random() * 20,
      swayFreq: 0.3 + Math.random() * 0.7,
      phase: Math.random() * TAU,
      rot: Math.random() * TAU,
      vr: (Math.random() - 0.5) * 1.2,
      alpha: 0.3 + depth * 0.6
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }

  // ---------- Hiệu ứng khi chạm ----------
  function burst(x, y, opts) {
    const o = opts || {};
    const count = Math.round((o.count || 16) * (reduceMotion ? 0.5 : 1));
    const kinds = o.kinds || DEFAULT_KINDS;
    const power = o.power || 1;
    const up = o.up || 0;
    for (let i = 0; i < count; i++) {
      const kind = pick(kinds);
      const angle = Math.random() * TAU;
      const speed = (80 + Math.random() * 240) * power;
      parts.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - up * (140 + Math.random() * 180),
        size: kind === "snow" ? 8 + Math.random() * 10 : FESTIVE[kind] ? 10 + Math.random() * 6 : kind === "heart" ? 8 + Math.random() * 9 : 7 + Math.random() * 9,
        img: pick(KINDS[kind]),
        rot: FESTIVE[kind] ? (Math.random() - 0.5) * 1.2 : Math.random() * TAU,
        vr: (Math.random() - 0.5) * (FESTIVE[kind] ? 3 : 5),
        life: 0,
        maxLife: 1.1 + Math.random() * 1.2,
        gravity: kind === "heart" ? -40 : kind === "snow" ? 55 : FESTIVE[kind] ? 150 : 120,
        drag: 2.1
      });
    }
    if (o.ring !== false) rings.push({ x, y, life: 0, maxLife: 0.75, color: o.ringColor || "255, 255, 255" });
    if (parts.length > 700) parts.splice(0, parts.length - 700);
  }

  let lastTrail = 0;
  function trail(x, y) {
    if (reduceMotion) return;
    const now = performance.now();
    if (now - lastTrail < 30) return;
    lastTrail = now;
    const roll = Math.random();
    parts.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 30,
      vy: 15 + Math.random() * 30,
      size: 4 + Math.random() * 5,
      img: roll < 0.6 ? SPARKLE : roll < 0.85 ? CRYSTAL : STAR_GOLD,
      rot: Math.random() * TAU,
      vr: (Math.random() - 0.5) * 4,
      life: 0,
      maxLife: 0.6 + Math.random() * 0.5,
      gravity: 30,
      drag: 1.5
    });
  }

  // Bụi lấp lánh rơi nhẹ (dùng cho vệt sau xe tuần lộc); dir = hướng xe bay (1 sang phải, -1 sang trái)
  function dust(x, y, dir) {
    if (parts.length > 650) return;
    const roll = Math.random();
    parts.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      vx: -(10 + Math.random() * 20) * (dir || 1),
      vy: 8 + Math.random() * 18,
      size: 3 + Math.random() * 4,
      img: roll < 0.65 ? SPARKLE : roll < 0.9 ? STAR_GOLD : CRYSTAL,
      rot: Math.random() * TAU,
      vr: (Math.random() - 0.5) * 3,
      life: 0,
      maxLife: 0.9 + Math.random() * 0.8,
      gravity: 12,
      drag: 1.2
    });
  }

  function nudge(dx) {
    pointerWind = Math.max(-140, Math.min(140, pointerWind + dx * 2));
  }

  function cycleLevel() {
    level = (level + 1) % LEVELS.length;
    return { index: level, label: LEVELS[level].label };
  }

  // ---------- Vòng lặp vẽ ----------
  function drawSprite(img, x, y, size, rot) {
    if (rot) {
      const c = Math.cos(rot) * dpr, s = Math.sin(rot) * dpr;
      ctx.setTransform(c, s, -s, c, x * dpr, y * dpr);
      ctx.drawImage(img, -size, -size, size * 2, size * 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else {
      ctx.drawImage(img, x - size, y - size, size * 2, size * 2);
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    time += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Gió: thỉnh thoảng có cơn gió nhẹ + gió do con trỏ
    gustIn -= dt;
    if (gustIn <= 0) { windTarget = (Math.random() - 0.5) * 50; gustIn = 4 + Math.random() * 5; }
    pointerWind *= Math.exp(-dt * 1.5);
    wind += (windTarget + pointerWind - wind) * Math.min(1, dt * 1.2);

    // Tuyết rơi
    const target = targetCount();
    for (let k = 0; k < 4 && flakes.length < target; k++) flakes.push(makeFlake(false));
    const fallBoost = level === 2 ? 1.35 : 1;
    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i];
      f.y += f.vy * dt * fallBoost;
      f.x += wind * (0.35 + f.depth) * dt;
      f.rot += f.vr * dt;
      const dx = f.x + Math.sin(time * f.swayFreq + f.phase) * f.swayAmp;
      if (f.y - f.size > H) {
        if (flakes.length > target) { flakes.splice(i, 1); continue; }
        Object.assign(f, makeFlake(false));
        continue;
      }
      if (dx < -30) f.x += W + 60;
      else if (dx > W + 30) f.x -= W + 60;
      ctx.globalAlpha = f.alpha;
      drawSprite(f.img, dx, f.y, f.size, f.isCrystal ? f.rot : 0);
    }

    // Vòng sáng lan ra chỗ chạm
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life += dt;
      const p = r.life / r.maxLife;
      if (p >= 1) { rings.splice(i, 1); continue; }
      const ease = 1 - Math.pow(1 - p, 3);
      ctx.globalAlpha = (1 - p) * 0.8;
      ctx.strokeStyle = `rgb(${r.color})`;
      ctx.lineWidth = 2 * (1 - p) + 0.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 6 + ease * 64, 0, TAU);
      ctx.stroke();
    }

    // Hạt bung ra
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      const t = p.life / p.maxLife;
      if (t >= 1) { parts.splice(i, 1); continue; }
      const drag = Math.exp(-p.drag * dt);
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const pop = t < 0.1 ? 0.4 + (t / 0.1) * 0.6 : 1;
      ctx.globalAlpha = 1 - t * t;
      drawSprite(p.img, p.x, p.y, p.size * pop, p.rot);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  resize();
  for (let i = 0; i < targetCount(); i++) flakes.push(makeFlake(true));
  let resizeTimer = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 120); });
  requestAnimationFrame(frame);

  window.SnowFX = { burst, trail, dust, nudge, cycleLevel };
})();
