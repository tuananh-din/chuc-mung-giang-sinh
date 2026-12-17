/**
 * Túi quà của ông già Noel: chạm vào ông → ông nhún nhảy, nói "Ho ho ho",
 * túi quà bung ra và rút được một phiếu quà (không trùng cho tới khi rút hết).
 * (Xe tuần lộc bay trên trời nằm ở js/sleigh.js)
 */
(function () {
  "use strict";
  const U = window.XmasUtils;
  const cfg = window.XMAS_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const FX = () => window.SnowFX;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Túi quà ----------
  const santa = $("#santa");
  if (santa) {
    const bubble = $("#santa-bubble");
    const coupon = $("#coupon");
    const titleEl = $("#coupon-title");
    const countEl = $("#santa-count");
    const gifts = (cfg.santaGifts || []).map(U.fillName);
    const lines = (cfg.santaLines || ["Ho ho ho! 🎅"]).map(U.fillName);
    const finale = U.fillName(cfg.santaFinale || "Hết quà trong túi rồi! Ho ho ho 🎅");
    let bag = [], got = 0, lineIndex = 0, bubbleTimer = 0;

    const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    function refill() {
      bag = gifts.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      got = 0;
    }
    function say(text, backAfter) {
      bubble.textContent = text;
      restart(bubble, "is-pop");
      clearTimeout(bubbleTimer);
      if (backAfter) bubbleTimer = setTimeout(() => { bubble.textContent = "Ho ho ho! 🎅"; restart(bubble, "is-pop"); }, backAfter);
    }
    function updateCount() {
      if (!countEl || !gifts.length) return;
      countEl.textContent = got >= gifts.length
        ? `Đã nhận đủ ${gifts.length} món quà 🎁 — chạm nữa để rút lại từ đầu`
        : `Đã nhận ${got}/${gifts.length} món quà`;
    }

    santa.addEventListener("click", () => {
      restart(santa, "is-hop");
      const r = santa.getBoundingClientRect();
      if (FX()) FX().burst(r.left + r.width * 0.77, r.top + r.height * 0.6, {
        count: 28, power: 1.3, up: 1,
        kinds: ["gift", "gift", "candy", "bell", "hat", "star", "sparkle", "snow"],
        ringColor: "255, 215, 106"
      });
      if (!gifts.length) { say(lines[lineIndex++ % lines.length], 2600); return; }
      if (!bag.length) refill();
      const pick = bag.pop();
      got++;
      // Dính chữ cuối với emoji bằng khoảng trắng không ngắt dòng, để emoji không rớt xuống một dòng riêng
      titleEl.textContent = gifts[pick].replace(/ (\S+)$/, " $1");
      coupon.hidden = false;
      restart(coupon, "is-flip");
      updateCount();
      // Phiếu quà nằm khuất dưới màn hình thì cuộn nhẹ xuống cho thấy
      // (trên điện thoại innerHeight đổi theo thanh địa chỉ, nên lấy chiều cao nhỏ hơn cho chắc)
      const viewH = Math.min(window.innerHeight, document.documentElement.clientHeight || window.innerHeight);
      const hidden = (countEl || coupon).getBoundingClientRect().bottom - viewH + 16;
      if (hidden > 0) window.scrollBy({ top: hidden, behavior: reduceMotion ? "auto" : "smooth" });
      if (!bag.length) say(finale, 5200);
      else say(lines[lineIndex++ % lines.length], 3000);
    });
    updateCount();
  }
})();
