/**
 * Xe tuần lộc chở ông già Noel bay lượn lên xuống trên bầu trời đầu trang:
 * bay từ trái sang phải, quay đầu bay ngược lại, cứ thế lặp lại.
 * Đầu xe ngóc lên khi bay lên, chúi xuống khi bay xuống, phía sau rắc bụi lấp lánh.
 * Máy bật "giảm chuyển động" thì xe bay chậm và lượn nhẹ hơn, không rắc bụi.
 */
(function () {
  "use strict";
  const sleigh = document.getElementById("sleigh");
  const hero = document.getElementById("hero");
  if (!sleigh || !hero) return;
  const moon = hero.querySelector(".moon");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Chỉ bay khi đầu trang đang hiện trên màn hình
  let heroVisible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => { heroVisible = entries[0].isIntersecting; }).observe(hero);
  }

  let pass = null;  // chuyến bay hiện tại
  let wait = 1.2;   // số giây chờ trước chuyến bay kế tiếp
  let dir = -1;     // đổi hướng sau mỗi chuyến; chuyến đầu bay từ trái sang phải
  let dustIn = 0;
  let last = 0;

  function newPass() {
    dir = -dir;
    const W = hero.clientWidth;
    const cs = getComputedStyle(sleigh);
    const sw = parseFloat(cs.width) || 160;
    const sh = parseFloat(cs.height) || 50;
    // Màn hình hẹp (điện thoại) thì lượn thấp hơn để ít đè lên chữ
    const amp = clamp(Math.min(window.innerHeight * 0.04, W * 0.06), 18, 38) * (0.85 + Math.random() * 0.3) * (calm ? 0.4 : 1);
    // Bay quanh tầm mặt trăng, không chạm dây đèn ở mép trên
    const moonMid = moon ? moon.offsetTop + moon.offsetHeight / 2 : 150;
    const base = Math.max(48 + amp, moonMid - sh / 2 + (Math.random() - 0.5) * Math.min(50, W * 0.08));
    const speed = clamp(W / 9, 90, 170) * (calm ? 0.65 : 1);
    const dist = W + sw + 60;
    pass = {
      t: 0,
      duration: dist / speed,
      dist, W, sw, sh, base, amp, dir,
      wavelength: clamp(W * 0.3, 240, 420),
      phase: Math.random() * TAU,
      climb: (Math.random() - 0.5) * 50 // cả chuyến hơi chếch lên hoặc xuống một chút
    };
    sleigh.style.opacity = "1";
  }

  function place(p) {
    const u = p.t / p.duration;
    const travelled = u * p.dist;
    const k = TAU / p.wavelength;
    const angle = k * travelled + p.phase;
    const x = p.dir === 1 ? -p.sw - 30 + travelled : p.W + 30 - travelled;
    const y = p.base + p.amp * Math.sin(angle) + p.climb * (u - 0.5);
    // Độ dốc của đường bay → góc nghiêng đầu xe (lật hình khi bay sang trái)
    const slope = p.amp * k * Math.cos(angle) + p.climb / p.dist;
    const tilt = clamp(Math.atan(slope) * 0.75, -0.3, 0.3) * p.dir;
    sleigh.style.transform =
      `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(3)}rad) scaleX(${p.dir})`;
    return { x, y, tilt };
  }

  // Bụi lấp lánh rắc ra từ đuôi xe trượt
  function sprinkle(p, pos) {
    const fx = window.SnowFX;
    if (calm || !fx || !fx.dust) return;
    const r = hero.getBoundingClientRect();
    const ox = (0.04 - 0.5) * p.sw * p.dir;
    const oy = (0.8 - 0.5) * p.sh;
    const c = Math.cos(pos.tilt), s = Math.sin(pos.tilt);
    fx.dust(
      r.left + pos.x + p.sw / 2 + ox * c - oy * s,
      r.top + pos.y + p.sh / 2 + ox * s + oy * c,
      p.dir
    );
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (!document.body.classList.contains("is-open") || !heroVisible) return;
    if (!pass) {
      wait -= dt;
      if (wait <= 0) newPass();
      else return;
    }
    pass.t += dt;
    if (pass.t >= pass.duration) {
      pass = null;
      sleigh.style.opacity = "0";
      wait = 2 + Math.random() * 3;
      return;
    }
    const pos = place(pass);
    dustIn -= dt;
    if (dustIn <= 0) {
      dustIn = 0.06;
      sprinkle(pass, pos);
    }
  }
  requestAnimationFrame(frame);
})();
