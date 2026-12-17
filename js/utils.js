/**
 * Tiện ích dùng chung: đường dẫn an toàn, chèn tên, thông báo nhỏ, dây đèn màu.
 * API: window.XmasUtils
 */
(function () {
  "use strict";

  // Đường dẫn có dấu tiếng Việt, khoảng trắng… → URL an toàn
  // (chạy đúng cả khi mở thẳng file index.html lẫn khi đưa lên web)
  function toSiteUrl(path) {
    if (!path) return "";
    const value = String(path).replace(/\\/g, "/");
    if (/^(https?:|data:|blob:)/i.test(value)) return value;
    return value.normalize("NFC").split("/").map((part) => encodeURIComponent(part)).join("/");
  }

  // Ghép thư mục + tên file (bỏ qua nếu đã là đường dẫn đầy đủ / link web)
  function joinPath(folder, file) {
    const f = String(file || "");
    if (!folder || /^(https?:|data:|blob:)/i.test(f) || f.includes("/")) return f;
    return String(folder).replace(/[\\/]+$/, "") + "/" + f;
  }

  const cfg = window.XMAS_CONFIG || {};
  const recipientName = String(cfg.recipientName || "").trim() || "em";
  // Thay {ten} bằng tên; nếu câu bắt đầu bằng {ten} thì viết hoa chữ đầu ("em mở..." → "Em mở...")
  const fillName = (text) => {
    const raw = String(text == null ? "" : text);
    const out = raw.replace(/\{ten\}/g, recipientName);
    return /^\{ten\}/.test(raw) ? out.charAt(0).toUpperCase() + out.slice(1) : out;
  };

  // Thông báo nhỏ ở cuối màn hình
  let toastTimer = 0;
  function toast(message, ms) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-shown"), ms || 2600);
  }

  // ---------- Dây đèn màu ----------
  const BULB_COLORS = [
    ["#ff5d73", "rgba(255, 93, 115, .45)"],
    ["#ffd166", "rgba(255, 209, 102, .45)"],
    ["#7cf0b0", "rgba(124, 240, 176, .4)"],
    ["#7cc6ff", "rgba(124, 198, 255, .45)"],
    ["#f9a8d4", "rgba(249, 168, 212, .45)"],
    ["#fff1c1", "rgba(255, 241, 193, .5)"]
  ];

  // Độ cao của dây võng tại vị trí t (0 → 1) trong một nhịp
  const sagAt = (t, top, sag) => top + 4 * sag * t * (1 - t);

  function makeBulb(leftPercent, topPx, index) {
    const [c, glow] = BULB_COLORS[index % BULB_COLORS.length];
    const bulb = document.createElement("span");
    bulb.className = "bulb";
    bulb.style.left = leftPercent.toFixed(2) + "%";
    bulb.style.top = topPx.toFixed(1) + "px";
    bulb.style.setProperty("--c", c);
    bulb.style.setProperty("--glow", glow);
    bulb.style.setProperty("--dur", (1.5 + Math.random() * 1.8).toFixed(2) + "s");
    bulb.style.setProperty("--delay", (-Math.random() * 3).toFixed(2) + "s");
    return bulb;
  }

  // Vẽ đường dây: viewBox rộng 100 đơn vị, kéo giãn theo chiều ngang (bóng đèn là HTML nên không bị méo)
  function makeWire(spans, top, sag, height, className) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 100 ${height}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    if (className) svg.setAttribute("class", className);
    svg.style.height = height + "px";
    let d = `M0 ${top}`;
    for (let i = 0; i < spans; i++) {
      const x0 = (i / spans) * 100;
      const x1 = ((i + 1) / spans) * 100;
      d += ` Q${((x0 + x1) / 2).toFixed(2)} ${top + 2 * sag} ${x1.toFixed(2)} ${top}`;
    }
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#3a5146");
    path.setAttribute("stroke-width", "2");
    path.setAttribute("vector-effect", "non-scaling-stroke");
    svg.appendChild(path);
    return svg;
  }

  /** Dây đèn nhiều nhịp võng: opts = { spans, sag, top, perSpan } */
  function buildGarland(el, opts) {
    const spans = Math.max(1, opts.spans || 3);
    const sag = opts.sag || 30;
    const top = opts.top == null ? 6 : opts.top;
    const perSpan = opts.perSpan || 6;
    const height = top + sag + 26;
    el.innerHTML = "";
    el.style.height = height + "px";
    el.appendChild(makeWire(spans, top, sag, height));
    let n = 0;
    for (let i = 0; i < spans; i++) {
      for (let k = 1; k <= perSpan; k++) {
        const t = k / (perSpan + 1);
        el.appendChild(makeBulb(((i + t) / spans) * 100, sagAt(t, top, sag) + 1, n++));
      }
    }
  }

  window.XmasUtils = { toSiteUrl, joinPath, recipientName, fillName, toast, sagAt, makeBulb, makeWire, buildGarland };
})();
