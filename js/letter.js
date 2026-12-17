/**
 * Gõ từng chữ của lá thư. Chạm vào thiệp để hiện hết ngay.
 * API: window.LetterTypewriter.type(container, paragraphs, { speed, skipTarget, onDone })
 */
(function () {
  "use strict";

  function type(container, paragraphs, opts) {
    const o = opts || {};
    const speed = o.speed || 32;
    const texts = paragraphs.map((t) => Array.from(String(t))); // tách đúng cả emoji
    const caret = document.createElement("span");
    caret.className = "caret";
    container.innerHTML = "";
    let p = 0, i = 0, node = null, timer = 0, finished = false;

    function done() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      caret.remove();
      if (o.skipTarget) o.skipTarget.removeEventListener("click", skip);
      if (o.onDone) o.onDone();
    }

    function skip() {
      if (finished) return;
      container.innerHTML = "";
      paragraphs.forEach((t) => {
        const el = document.createElement("p");
        el.textContent = t;
        container.appendChild(el);
      });
      done();
    }

    function step() {
      if (finished) return;
      if (p >= texts.length) { done(); return; }
      if (!node) {
        const para = document.createElement("p");
        node = document.createTextNode("");
        para.append(node, caret);
        container.appendChild(para);
        i = 0;
      }
      const chars = texts[p];
      i++;
      node.data = chars.slice(0, i).join("");
      const ch = chars[i - 1];
      let delay = speed * (0.6 + Math.random() * 0.8);
      if (/[,;:]/.test(ch)) delay += 150;
      else if (/[.!?…]/.test(ch)) delay += 360;
      if (i >= chars.length) { p++; node = null; delay += 520; }
      timer = setTimeout(step, delay);
    }

    if (o.skipTarget) o.skipTarget.addEventListener("click", skip);
    step();
  }

  window.LetterTypewriter = { type };
})();
