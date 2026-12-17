/**
 * Đếm ngược tới Giáng sinh (25/12). Qua Giáng sinh thì đếm tới năm mới.
 * API: window.XmasCountdown.start({ label, grid, days, hours, mins, secs, name })
 *      window.XmasCountdown.heroLine(date) → "Thứ Năm · 17 tháng 12 · còn 8 ngày nữa là Noel"
 */
(function () {
  "use strict";
  const DAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const pad = (n) => String(n).padStart(2, "0");
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  function phase(now) {
    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    if (m === 11 && d === 25) return { mode: "xmas" };
    if (m === 11 && d > 25) return { mode: "newyear", target: new Date(y + 1, 0, 1) };
    if (m === 0 && d === 1) return { mode: "happy-newyear" };
    return { mode: m === 11 && d === 24 ? "eve" : "before", target: new Date(y, 11, 25) };
  }

  function heroLine(now) {
    const head = `${DAYS[now.getDay()]} · ${now.getDate()} tháng ${now.getMonth() + 1}`;
    const p = phase(now);
    if (p.mode === "xmas") return `${head} · Giáng sinh`;
    if (p.mode === "eve") return `${head} · đêm Giáng sinh`;
    if (p.mode === "newyear" || p.mode === "happy-newyear") return `${head} · chào năm mới`;
    const days = Math.round((p.target - midnight(now)) / 86400000);
    return `${head} · còn ${days} ngày nữa là Noel`;
  }

  function start(o) {
    if (!o || !o.label) return;
    const name = o.name || "em";
    const cells = [o.days, o.hours, o.mins, o.secs];
    let lastText = ["", "", "", ""];

    function setNumbers(values) {
      values.forEach((v, i) => {
        const text = pad(v);
        if (text === lastText[i] || !cells[i]) return;
        lastText[i] = text;
        cells[i].textContent = text;
        cells[i].classList.remove("tick");
        void cells[i].offsetWidth;
        cells[i].classList.add("tick");
      });
    }

    function update() {
      const now = new Date();
      const p = phase(now);
      if (p.mode === "xmas" || p.mode === "happy-newyear") {
        o.label.textContent = p.mode === "xmas" ? `Giáng sinh vui vẻ nhé ${name}! 🎄` : `Chúc mừng năm mới, ${name}! 🎉`;
        o.label.classList.add("is-big");
        if (o.grid) o.grid.hidden = true;
        return;
      }
      o.label.classList.remove("is-big");
      if (o.grid) o.grid.hidden = false;
      o.label.textContent = p.mode === "eve"
        ? "Đêm nay là đêm Giáng sinh rồi! Chỉ còn chút xíu nữa thôi 🎅"
        : p.mode === "newyear"
          ? "Giáng sinh qua rồi, còn chừng này nữa là tới năm mới ✨"
          : "Còn chừng này nữa là tới Giáng sinh 🎄";
      const ms = Math.max(0, p.target - now);
      const s = Math.floor(ms / 1000);
      setNumbers([Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60]);
    }

    update();
    setInterval(update, 1000);
  }

  window.XmasCountdown = { start, heroLine };
})();
