/**
 * Góc kỷ niệm: ảnh polaroid kẹp trên dây đèn + xem ảnh phóng to (vuốt, phím mũi tên, Esc).
 * Ảnh lấy từ: cfg.photos (thứ tự + chú thích) và window.AUTO_PHOTOS (tự quét bởi cap-nhat-anh-nhac.bat).
 * Tường ảnh dùng ảnh thu nhỏ cho nhẹ; xem phóng to mới tải ảnh gốc.
 * API: window.Gallery.render(cfg)
 */
(function () {
  "use strict";
  const U = window.XmasUtils;
  const PAGE = 12;
  const $ = (s) => document.querySelector(s);
  const norm = (s) => String(s || "").normalize("NFC").toLowerCase().split("/").pop();

  // ---------- Tranh minh hoạ khi chưa có ảnh ----------
  const SKIES = [["#13284a", "#3b2a5c"], ["#0f2f3f", "#25586a"], ["#2a1838", "#6a2f4a"], ["#10243f", "#36557f"]];
  function placeholder(i) {
    const [a, b] = SKIES[i % SKIES.length];
    let dots = "";
    for (let k = 0; k < 40; k++) {
      dots += `<circle cx="${(Math.random() * 400) | 0}" cy="${(Math.random() * 360) | 0}" r="${(Math.random() * 1.8 + 0.5).toFixed(1)}" fill="#fff" opacity="${(Math.random() * 0.5 + 0.3).toFixed(2)}"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/>${dots}<path d="M0 400 Q200 360 400 400 V500 H0 Z" fill="#eef4fb"/><path d="M200 150 L250 250 L228 248 L270 330 L130 330 L172 248 L150 250 Z" fill="#1f6b4a"/><rect x="190" y="330" width="20" height="26" fill="#5a3a26"/><path d="M200 128 l6 13 14 1 -11 9 4 14 -13 -8 -13 8 4 -14 -11 -9 14 -1 Z" fill="#ffd76a"/><text x="200" y="440" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="26" fill="#3b2b25">Ảnh số ${i + 1}</text><text x="200" y="468" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#3b2b25" opacity=".7">thêm ảnh vào thư mục ảnh nhé</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // ---------- Gom danh sách ảnh ----------
  function buildList(cfg) {
    const folder = cfg.photosFolder || "";
    const auto = window.AUTO_PHOTOS || [];
    const thumbOf = new Map(auto.map((p) => [norm(p.file), p.thumb]));
    const seen = new Set();
    const list = [];
    function add(file, caption) {
      if (!file || seen.has(norm(file))) return;
      seen.add(norm(file));
      const thumb = thumbOf.get(norm(file));
      list.push({
        src: U.toSiteUrl(U.joinPath(folder, file)),
        thumb: thumb ? U.toSiteUrl(thumb) : "",
        caption: caption ? U.fillName(caption) : ""
      });
    }
    (cfg.photos || []).forEach((p) => (typeof p === "string" ? add(p, "") : p && add(p.file || p.src, p.caption)));
    auto.forEach((p) => add(p.file, ""));
    if (!list.length) for (let i = 0; i < 6; i++) list.push({ src: "", thumb: "", caption: "" });
    return list.map((p, i) => ({
      ...p,
      index: i,
      label: p.caption || `♡ ${String(i + 1).padStart(2, "0")}`,
      fallback: placeholder(i)
    }));
  }

  // Ảnh thu nhỏ lỗi → thử ảnh gốc → lỗi nữa thì dùng tranh minh hoạ
  function setImage(img, item, preferThumb) {
    const chain = [preferThumb && item.thumb, item.src, item.fallback].filter(Boolean);
    let k = 0;
    img.onerror = () => {
      k++;
      if (k < chain.length) img.src = chain[k];
      else img.onerror = null;
    };
    img.src = chain[0];
  }

  // ---------- Xem ảnh phóng to ----------
  const Lightbox = (() => {
    const box = $("#lightbox");
    const img = $("#lightbox-img");
    const cap = $("#lightbox-caption");
    const counter = $("#lightbox-counter");
    let list = [], index = 0, isOpen = false, lastFocus = null, startX = null;

    function show(i) {
      index = (i + list.length) % list.length;
      const item = list[index];
      img.classList.add("is-changing");
      setTimeout(() => {
        setImage(img, item, true);
        if (item.thumb && item.src) { // tải ảnh gốc rồi thay vào cho nét
          const full = new Image();
          full.onload = () => { if (list[index] === item) img.src = item.src; };
          full.src = item.src;
        }
        img.alt = item.caption || `Ảnh kỷ niệm ${index + 1}`;
        cap.textContent = item.caption;
        counter.textContent = `${index + 1} / ${list.length}`;
        img.classList.remove("is-changing");
      }, 160);
    }
    function open(i) {
      if (!box) return;
      lastFocus = document.activeElement;
      isOpen = true;
      box.classList.add("is-open");
      document.documentElement.style.overflow = "hidden";
      show(i);
      box.querySelector("[data-lightbox-close]").focus({ preventScroll: true });
    }
    function close() {
      isOpen = false;
      box.classList.remove("is-open");
      document.documentElement.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    function init(items) {
      list = items;
      if (!box || box.dataset.ready) return;
      box.dataset.ready = "1";
      box.querySelector("[data-lightbox-close]").addEventListener("click", close);
      box.querySelector("[data-lightbox-prev]").addEventListener("click", () => show(index - 1));
      box.querySelector("[data-lightbox-next]").addEventListener("click", () => show(index + 1));
      box.addEventListener("click", (e) => { if (e.target === box) close(); });
      document.addEventListener("keydown", (e) => {
        if (!isOpen) return;
        if (e.key === "Escape") close();
        else if (e.key === "ArrowLeft") show(index - 1);
        else if (e.key === "ArrowRight") show(index + 1);
      });
      box.addEventListener("pointerdown", (e) => { startX = e.clientX; });
      box.addEventListener("pointerup", (e) => {
        if (startX == null) return;
        const dx = e.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      });
    }
    return { init, open };
  })();

  // ---------- Tường ảnh trên dây đèn ----------
  let items = [], shown = 0, cols = 4, linesEl = null, moreBtn = null;
  const colsFor = (w) => (w < 560 ? 2 : w < 900 ? 3 : 4);

  function makeLine(slice, offset) {
    const SAG = 24, TOP = 8;
    const line = document.createElement("div");
    line.className = "photo-line reveal";
    line.appendChild(U.makeWire(1, TOP, SAG, TOP + SAG + 30, "photo-line__wire"));
    const M = cols * 3;
    for (let j = 1; j < M; j++) {
      const t = j / M;
      line.appendChild(U.makeBulb(t * 100, U.sagAt(t, TOP, SAG) + 1, offset + j));
    }
    const row = document.createElement("div");
    row.className = "photo-line__row";
    row.style.setProperty("--cols", cols);
    slice.forEach((item, k) => {
      const t = 0.5 + (k - (slice.length - 1) / 2) / cols; // vị trí kẹp trên dây (hàng thiếu ảnh thì căn giữa)
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "polaroid";
      btn.style.setProperty("--drop", U.sagAt(t, TOP, SAG).toFixed(1) + "px");
      btn.style.setProperty("--tilt", (Math.random() * 6 - 3).toFixed(2) + "deg");
      btn.style.setProperty("--sway", (4 + Math.random() * 3).toFixed(2) + "s");
      btn.style.setProperty("--sway-delay", (-Math.random() * 5).toFixed(2) + "s");
      btn.setAttribute("aria-label", item.caption ? `Xem ảnh: ${item.caption}` : `Xem ảnh số ${item.index + 1}`);
      const img = document.createElement("img");
      img.className = "polaroid__img";
      img.alt = item.caption || `Ảnh kỷ niệm ${item.index + 1}`;
      img.loading = "lazy";
      img.decoding = "async";
      setImage(img, item, true);
      const cap = document.createElement("span");
      cap.className = "polaroid__cap";
      cap.textContent = item.label;
      btn.append(img, cap);
      btn.addEventListener("click", () => Lightbox.open(item.index));
      row.appendChild(btn);
    });
    line.appendChild(row);
    return line;
  }

  function draw() {
    linesEl.innerHTML = "";
    for (let start = 0; start < shown; start += cols) {
      linesEl.appendChild(makeLine(items.slice(start, Math.min(shown, start + cols)), start));
    }
    const left = items.length - shown;
    moreBtn.hidden = left <= 0;
    if (left > 0) moreBtn.textContent = `Xem thêm ảnh (${left})`;
    // Báo cho trang biết có phần tử mới cần hiện dần khi cuộn tới
    document.dispatchEvent(new CustomEvent("xmas:content"));
  }

  function render(cfg) {
    linesEl = $("#photo-lines");
    moreBtn = $("#photo-more");
    if (!linesEl) return;
    items = buildList(cfg);
    const countEl = $("#photo-count");
    if (countEl) countEl.textContent = items.filter((p) => p.src).length || items.length;
    shown = Math.min(PAGE, items.length);
    cols = colsFor(linesEl.clientWidth || window.innerWidth);
    Lightbox.init(items);
    draw();
    moreBtn.addEventListener("click", () => {
      shown = Math.min(items.length, shown + PAGE);
      draw();
      linesEl.querySelectorAll(".photo-line").forEach((el) => el.classList.add("is-visible"));
    });
    let timer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const c = colsFor(linesEl.clientWidth || window.innerWidth);
        if (c === cols) return;
        cols = c;
        draw();
        linesEl.querySelectorAll(".photo-line").forEach((el) => el.classList.add("is-visible"));
      }, 200);
    });
  }

  window.Gallery = { render };
})();
