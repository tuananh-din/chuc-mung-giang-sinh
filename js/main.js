/**
 * Điều phối trang: đổ nội dung từ cấu hình, mở hộp quà, bật nhạc,
 * hiện dần các phần khi cuộn tới, và bung tuyết / sao / tim khi chạm.
 */
(function () {
  "use strict";
  const cfg = window.XMAS_CONFIG || {};
  const U = window.XmasUtils;
  const FX = window.SnowFX;
  const $ = (s) => document.querySelector(s);
  const name = U.recipientName;
  const fill = U.fillName;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  // 1) Chữ từ cấu hình vào các phần tử có data-bind
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const value = cfg[el.dataset.bind];
    if (typeof value === "string" && value.trim()) el.textContent = fill(value);
  });
  document.title = `Merry Christmas, ${name} 🎄`;

  // 2) Dòng ngày tháng ở đầu trang
  const heroDate = $("#hero-date");
  if (heroDate && window.XmasCountdown) heroDate.textContent = window.XmasCountdown.heroLine(new Date());

  // 3) Dây đèn trên cùng
  const isNarrow = () => window.innerWidth < 640;
  document.querySelectorAll("[data-garland]").forEach((el) => {
    const build = () => U.buildGarland(el, {
      spans: isNarrow() ? 2 : Number(el.dataset.garland) || 4,
      sag: isNarrow() ? 24 : 36,
      perSpan: isNarrow() ? 6 : 8
    });
    build();
    let narrow = isNarrow();
    window.addEventListener("resize", () => { if (isNarrow() !== narrow) { narrow = isNarrow(); build(); } });
  });

  // 4) Các phần: ảnh, cây thông, đếm ngược, nhạc
  if (window.Gallery) window.Gallery.render(cfg);
  if (window.WishTree) {
    window.WishTree.render($("#wish-tree"), $("#wish-card"), $("#wish-count"), (cfg.wishes || []).map(fill), fill(cfg.wishFinale || ""));
  }
  if (window.XmasCountdown) {
    window.XmasCountdown.start({
      label: $("#countdown-label"), grid: $("#countdown-grid"),
      days: $("#cd-days"), hours: $("#cd-hours"), mins: $("#cd-mins"), secs: $("#cd-secs"), name
    });
  }
  if (window.MusicPlayer) window.MusicPlayer.init(cfg);

  // 5) Nút nhạc
  const musicBtn = $("#music-toggle");
  function syncMusic(on) {
    musicBtn.classList.toggle("is-playing", !!on);
    musicBtn.setAttribute("aria-pressed", String(!!on));
    musicBtn.setAttribute("aria-label", on ? "Tắt nhạc" : "Bật nhạc");
  }
  document.addEventListener("music:state", (e) => syncMusic(e.detail.playing));
  musicBtn.addEventListener("click", () => {
    if (window.MusicPlayer) window.MusicPlayer.toggle().then((on) => U.toast(on ? "♪ Đã bật nhạc" : "Đã tắt nhạc", 1600));
  });

  // 6) Nút đổi lượng tuyết
  const snowBtn = $("#snow-toggle");
  snowBtn.addEventListener("click", () => {
    if (!FX) return;
    const lv = FX.cycleLevel();
    U.toast(lv.label, 1800);
    snowBtn.classList.remove("is-spinning");
    void snowBtn.offsetWidth;
    snowBtn.classList.add("is-spinning");
  });

  // 7) Mở hộp quà
  const intro = $("#intro");
  const gift = $("#gift");
  let opened = false;
  function openGift() {
    if (opened) return;
    opened = true;
    if (window.MusicPlayer) window.MusicPlayer.start(); // phải gọi ngay trong cú chạm
    gift.classList.add("is-open");
    const r = gift.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
    setTimeout(() => {
      if (!FX) return;
      FX.burst(cx, cy, { count: 70, power: 1.7, up: 1.2, kinds: ["snow", "snow", "star", "star", "sparkle", "heart"], ringColor: "255, 226, 163" });
    }, 250);
    setTimeout(() => {
      document.body.classList.add("is-open");
      document.body.classList.remove("is-locked");
      intro.classList.add("is-leaving");
      intro.setAttribute("aria-hidden", "true");
      observeReveals();
    }, 1500);
    setTimeout(() => { intro.hidden = true; }, 3000);
  }
  document.querySelectorAll("[data-open-gift]").forEach((btn) => btn.addEventListener("click", openGift));

  // 8) Lá thư gõ từng chữ
  let letterStarted = false;
  function startLetter() {
    if (letterStarted || !window.LetterTypewriter) return;
    letterStarted = true;
    window.LetterTypewriter.type($("#letter-body"), (cfg.letterParagraphs || []).map(fill), {
      speed: 34,
      skipTarget: $("#letter-card"),
      onDone() {
        $("#letter-sign").classList.add("is-shown");
        $("#letter-hint").classList.add("is-hidden");
      }
    });
  }

  // 9) Hiện dần khi cuộn tới
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      if (entry.target.id === "letter-card") startLetter();
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  function observeReveals() {
    if (!opened) return;
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => io.observe(el));
  }
  document.addEventListener("xmas:content", observeReveals);

  // 10) Chạm vào chỗ trống → bung tuyết, sao, tim; rê chuột → vệt lấp lánh + gió thổi tuyết
  const INTERACTIVE = "button, a, input, textarea, select, label, [role='button'], .lightbox";
  document.addEventListener("click", (e) => {
    if (!FX || e.target.closest(INTERACTIVE)) return;
    FX.burst(e.clientX, e.clientY, { count: 16 });
  });
  document.addEventListener("pointermove", (e) => {
    if (!FX || e.pointerType !== "mouse") return;
    FX.trail(e.clientX, e.clientY);
    if (e.movementX) FX.nudge(e.movementX * 0.15);
  }, { passive: true });

  // 11) Gửi một cái ôm → mưa tim
  const hugBtn = $("#send-hug");
  if (hugBtn) hugBtn.addEventListener("click", () => {
    const r = hugBtn.getBoundingClientRect();
    if (FX) FX.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 46, power: 1.4, up: 0.8, kinds: ["heart", "heart", "heart", "sparkle", "snow"], ringColor: "255, 130, 160" });
    hugBtn.querySelector("span").textContent = `Đã ôm ${name} thật chặt 🤍`;
  });

  // 12) Cây tầm gửi
  const mistletoe = $("#mistletoe");
  if (mistletoe) mistletoe.addEventListener("click", () => {
    const r = mistletoe.getBoundingClientRect();
    if (FX) FX.burst(r.left + r.width / 2, r.top + r.height * 0.75, { count: 30, power: 1.2, kinds: ["heart", "heart", "sparkle"], ringColor: "255, 130, 160" });
    U.toast(fill(cfg.mistletoeMessage || "Đứng dưới cây tầm gửi là phải hôn nhau đó 💋"), 3200);
    mistletoe.classList.remove("is-kissed");
    void mistletoe.offsetWidth;
    mistletoe.classList.add("is-kissed");
  });

  // 13) Người tuyết biết nói
  const snowman = $("#snowman");
  const bubble = $("#snowman-bubble");
  const lines = (cfg.snowmanLines || []).map(fill);
  let lineIndex = 0, bubbleTimer = 0;
  if (snowman) snowman.addEventListener("click", () => {
    if (lines.length) {
      bubble.textContent = lines[lineIndex++ % lines.length];
      bubble.classList.add("is-shown");
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => bubble.classList.remove("is-shown"), 3600);
    }
    snowman.classList.remove("is-hop");
    void snowman.offsetWidth;
    snowman.classList.add("is-hop");
    const r = snowman.getBoundingClientRect();
    if (FX) FX.burst(r.left + r.width / 2, r.top + r.height * 0.3, { count: 18, kinds: ["snow", "snow", "sparkle"] });
  });
})();
