/**
 * Cây thông điều ước: mỗi quả châu giữ một lời chúc. Mở hết → ngôi sao trên đỉnh sáng lên.
 * API: window.WishTree.render(container, cardEl, countEl, wishes, finaleText)
 */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const VB_W = 400, VB_H = 520, CX = 200;

  // Các tầng lá, vẽ từ dưới lên
  const TIERS = [
    { ty: 240, by: 450, hw: 180, n: 7 },
    { ty: 170, by: 360, hw: 148, n: 6 },
    { ty: 105, by: 270, hw: 112, n: 5 },
    { ty: 55, by: 180, hw: 76, n: 4 }
  ];
  // Vị trí treo quả châu (toạ độ trong khung 400 × 520)
  const SPOTS = [
    [180, 128], [222, 154],
    [148, 230], [204, 204], [256, 236],
    [124, 322], [196, 300], [270, 320],
    [90, 420], [162, 400], [238, 428], [310, 408]
  ];
  // [màu, màu tối, quầng sáng]
  const COLORS = [
    ["#e8485e", "#8e1428", "rgba(232, 72, 94, .55)"],
    ["#f4c95d", "#a8741a", "rgba(244, 201, 93, .55)"],
    ["#5aa9e6", "#1d4f86", "rgba(90, 169, 230, .5)"],
    ["#f29ac0", "#a8436f", "rgba(242, 154, 192, .5)"],
    ["#b58cf0", "#5b3797", "rgba(181, 140, 240, .5)"],
    ["#e9eef6", "#8796ad", "rgba(233, 238, 246, .55)"]
  ];
  const GIFTS = [
    { x: 102, y: 452, w: 60, h: 46, c: "#d8364a", r: "#f4c95d" },
    { x: 236, y: 460, w: 66, h: 38, c: "#1f7a52", r: "#ff7a8c" },
    { x: 166, y: 470, w: 46, h: 30, c: "#f4c95d", r: "#d8364a" }
  ];

  function el(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function tierPath(t) {
    const h = t.by - t.ty, w = (2 * t.hw) / t.n;
    let d = `M${CX} ${t.ty} C${CX - t.hw * 0.22} ${t.ty + h * 0.38} ${CX - t.hw * 0.72} ${t.by - h * 0.22} ${CX - t.hw} ${t.by}`;
    for (let i = 0; i < t.n; i++) {
      const x0 = CX - t.hw + i * w;
      d += ` Q${(x0 + w / 2).toFixed(1)} ${t.by + 20} ${(x0 + w).toFixed(1)} ${t.by}`;
    }
    return d + ` C${CX + t.hw * 0.72} ${t.by - h * 0.22} ${CX + t.hw * 0.22} ${t.ty + h * 0.38} ${CX} ${t.ty} Z`;
  }

  function edgePath(t) { // mép dưới lượn sóng, phủ tuyết
    const w = (2 * t.hw) / t.n;
    let d = `M${CX - t.hw} ${t.by}`;
    for (let i = 0; i < t.n; i++) {
      const x0 = CX - t.hw + i * w;
      d += ` Q${(x0 + w / 2).toFixed(1)} ${t.by + 20} ${(x0 + w).toFixed(1)} ${t.by}`;
    }
    return d;
  }

  function starPath(cx, cy, R, r) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r : R;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      d += (i ? "L" : "M") + (cx + Math.cos(a) * rad).toFixed(1) + " " + (cy + Math.sin(a) * rad).toFixed(1);
    }
    return d + "Z";
  }

  function buildSvg() {
    const svg = el("svg", { viewBox: `0 0 ${VB_W} ${VB_H}`, class: "wish-tree__svg", "aria-hidden": "true" });
    const defs = el("defs", {}, svg);
    const leaf = el("linearGradient", { id: "treeLeaf", x1: "0", y1: "0", x2: "1", y2: "0" }, defs);
    el("stop", { offset: "0", "stop-color": "#2f8f63" }, leaf);
    el("stop", { offset: ".55", "stop-color": "#1d6a47" }, leaf);
    el("stop", { offset: "1", "stop-color": "#0f4130" }, leaf);
    const gold = el("radialGradient", { id: "starGold", cx: ".4", cy: ".35", r: ".7" }, defs);
    el("stop", { offset: "0", "stop-color": "#fff8d6" }, gold);
    el("stop", { offset: ".5", "stop-color": "#f6cf62" }, gold);
    el("stop", { offset: "1", "stop-color": "#d9962a" }, gold);

    // Bóng đổ + tuyết dưới gốc
    el("ellipse", { cx: CX, cy: 500, rx: 160, ry: 12, fill: "#000", opacity: ".28" }, svg);
    el("ellipse", { cx: CX, cy: 492, rx: 172, ry: 16, fill: "#e9f0f8", opacity: ".92" }, svg);
    el("rect", { x: 184, y: 432, width: 32, height: 46, rx: 3, fill: "#5a3a26" }, svg);

    // Các tầng lá + dây kim tuyến
    TIERS.forEach((t, i) => {
      el("path", { d: tierPath(t), fill: "#0a2a1f", opacity: ".55", transform: "translate(0 7)" }, svg);
      el("path", { d: tierPath(t), fill: "url(#treeLeaf)" }, svg);
      el("path", { d: edgePath(t), fill: "none", stroke: "#f2f7fd", "stroke-width": "3.5", "stroke-linecap": "round", opacity: ".75" }, svg);
      const h = t.by - t.ty, dir = i % 2 ? 1 : -1;
      const x1 = CX + dir * t.hw * 0.46, y1 = t.ty + h * 0.5;
      const x2 = CX - dir * t.hw * 0.74, y2 = t.ty + h * 0.8;
      el("path", {
        d: `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${CX} ${(t.ty + h * 1.02).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        fill: "none", stroke: "#f4c95d", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-dasharray": "0.1 8", opacity: ".9"
      }, svg);
    });

    // Đèn nhỏ nhấp nháy trên cây
    const lights = el("g", { class: "tree-lights" }, svg);
    const LIGHT_COLORS = ["#ffd166", "#ff5d73", "#7cc6ff", "#9ef0b8", "#fff1c1"];
    for (let k = 0; k < 26; k++) {
      const t = TIERS[k % TIERS.length];
      const fy = 0.35 + Math.random() * 0.6;
      const y = t.ty + (t.by - t.ty) * fy;
      const x = CX + (Math.random() * 2 - 1) * t.hw * fy * 0.8;
      el("circle", {
        cx: x.toFixed(1), cy: y.toFixed(1), r: (1.6 + Math.random() * 1.2).toFixed(1),
        fill: LIGHT_COLORS[k % LIGHT_COLORS.length],
        style: `animation-delay:${(-Math.random() * 2).toFixed(2)}s;animation-duration:${(1.2 + Math.random() * 1.4).toFixed(2)}s`
      }, lights);
    }

    // Hộp quà dưới gốc
    GIFTS.forEach((g) => {
      const grp = el("g", {}, svg);
      el("rect", { x: g.x, y: g.y, width: g.w, height: g.h, rx: 3, fill: g.c }, grp);
      el("rect", { x: g.x - 3, y: g.y - 3, width: g.w + 6, height: 9, rx: 2, fill: g.c }, grp);
      el("rect", { x: g.x - 3, y: g.y + 4, width: g.w + 6, height: 2, fill: "#000", opacity: ".15" }, grp);
      el("rect", { x: g.x + g.w / 2 - 4, y: g.y - 3, width: 8, height: g.h + 3, fill: g.r }, grp);
      el("ellipse", { cx: g.x + g.w / 2 - 8, cy: g.y - 7, rx: 8, ry: 5, fill: "none", stroke: g.r, "stroke-width": "3.5", transform: `rotate(-20 ${g.x + g.w / 2 - 8} ${g.y - 7})` }, grp);
      el("ellipse", { cx: g.x + g.w / 2 + 8, cy: g.y - 7, rx: 8, ry: 5, fill: "none", stroke: g.r, "stroke-width": "3.5", transform: `rotate(20 ${g.x + g.w / 2 + 8} ${g.y - 7})` }, grp);
    });

    // Ngôi sao trên đỉnh
    const starBtn = el("g", { class: "tree-star-btn", role: "button", tabindex: "0", "aria-label": "Ngôi sao trên đỉnh cây" }, svg);
    const rays = el("g", { class: "tree-star__rays" }, starBtn);
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      const len = k % 2 ? 58 : 80;
      const x = CX + Math.cos(a) * len, y = 44 + Math.sin(a) * len;
      const px = Math.cos(a + Math.PI / 2) * 4, py = Math.sin(a + Math.PI / 2) * 4;
      el("path", { d: `M${CX + px} ${44 + py} L${x.toFixed(1)} ${y.toFixed(1)} L${CX - px} ${44 - py} Z`, fill: "#ffe7a0", opacity: ".45" }, rays);
    }
    el("path", { d: starPath(CX, 44, 30, 13), class: "tree-star", fill: "url(#starGold)", stroke: "#fff3c4", "stroke-width": "1.2" }, starBtn);
    return { svg, starBtn };
  }

  // Chọn vị trí cho đúng số lời chúc
  function pickSpots(n) {
    if (n <= SPOTS.length) {
      if (n === 1) return [SPOTS[6]];
      return Array.from({ length: n }, (_, i) => SPOTS[Math.round((i * (SPOTS.length - 1)) / (n - 1))]);
    }
    const spots = SPOTS.slice();
    let tries = 0;
    while (spots.length < n && tries++ < 4000) {
      const t = TIERS[(Math.random() * 3) | 0];
      const fy = 0.4 + Math.random() * 0.5;
      const y = t.ty + (t.by - t.ty) * fy;
      const x = CX + (Math.random() * 2 - 1) * t.hw * fy * 0.78;
      if (spots.every(([sx, sy]) => Math.hypot(sx - x, sy - y) > 30)) spots.push([x, y]);
    }
    while (spots.length < n) spots.push(SPOTS[spots.length % SPOTS.length]);
    return spots;
  }

  function render(container, card, countEl, wishes, finale) {
    if (!container || !wishes.length) return;
    const { svg, starBtn } = buildSvg();
    container.appendChild(svg);
    const spots = pickSpots(wishes.length);
    const opened = new Set();
    let complete = false;
    const FX = () => window.SnowFX;

    function setCard(text, isFinale) {
      card.classList.add("is-swapping");
      setTimeout(() => {
        card.textContent = text;
        card.classList.toggle("is-finale", !!isFinale);
        card.classList.remove("is-swapping");
      }, 220);
    }
    function updateCount() {
      countEl.textContent = complete
        ? `Đã mở hết ${wishes.length} quả châu ✨`
        : `Đã mở ${opened.size}/${wishes.length} quả châu`;
      container.style.setProperty("--progress", (opened.size / wishes.length).toFixed(3));
    }
    function centerOf(node) {
      const r = node.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }
    function celebrate() {
      complete = true;
      container.classList.add("is-complete");
      updateCount();
      setCard(finale || "Ngôi sao đã sáng rồi ✨", true);
      const [x, y] = centerOf(starBtn);
      if (FX()) {
        FX().burst(x, y, { count: 60, power: 1.6, kinds: ["star", "star", "sparkle", "heart", "snow"], ringColor: "255, 215, 106" });
        setTimeout(() => FX().burst(x, y, { count: 30, power: 1.1, kinds: ["star", "sparkle"], ring: false }), 450);
      }
      if (window.SkyFX) window.SkyFX.meteorShower(7);
    }

    wishes.forEach((wish, i) => {
      const [x, y] = spots[i];
      const [c, c2, glow] = COLORS[i % COLORS.length];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ornament";
      btn.style.setProperty("--x", ((x / VB_W) * 100).toFixed(2) + "%");
      btn.style.setProperty("--y", ((y / VB_H) * 100).toFixed(2) + "%");
      btn.style.setProperty("--c", c);
      btn.style.setProperty("--c2", c2);
      btn.style.setProperty("--glow", glow);
      btn.style.setProperty("--sw", (2.4 + Math.random() * 1.6).toFixed(2) + "s");
      btn.style.setProperty("--sd", (-Math.random() * 3).toFixed(2) + "s");
      btn.setAttribute("aria-label", `Quả châu số ${i + 1}`);
      btn.innerHTML = '<span class="ornament__ball"></span>';
      btn.addEventListener("click", () => {
        opened.add(i);
        btn.classList.add("is-opened");
        btn.classList.remove("is-pop");
        void btn.offsetWidth; // chạy lại hiệu ứng nảy
        btn.classList.add("is-pop");
        const [bx, by] = centerOf(btn);
        if (FX()) FX().burst(bx, by, { count: 18, kinds: ["star", "sparkle", "snow"], ringColor: "255, 230, 170" });
        setCard(wish);
        updateCount();
        if (!complete && opened.size === wishes.length) setTimeout(celebrate, 1100);
      });
      container.appendChild(btn);
    });

    function onStar() {
      const [x, y] = centerOf(starBtn);
      if (complete) {
        if (FX()) FX().burst(x, y, { count: 40, power: 1.4, kinds: ["star", "sparkle", "heart"], ringColor: "255, 215, 106" });
        if (window.SkyFX) window.SkyFX.meteorShower(4);
        setCard(finale, true);
      } else if (window.XmasUtils) {
        window.XmasUtils.toast(`Mở hết ${wishes.length} quả châu để thắp sáng ngôi sao nhé ✨`);
      }
    }
    starBtn.addEventListener("click", onStar);
    starBtn.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onStar(); } });
    updateCount();
  }

  window.WishTree = { render };
})();
