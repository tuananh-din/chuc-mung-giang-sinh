/**
 * Nhạc nền.
 *  - Ưu tiên file trong cấu hình (music.src); để trống thì lấy các bài trong thư mục nhạc (danh sách tự quét).
 *  - Bỏ đoạn im lặng đầu/cuối bài theo music.cut; tải trước bài đầu để bấm "Mở quà" là có tiếng ngay.
 *  - Không có file / không phát được → tự chơi "Silent Night" (Franz Gruber, 1818 — phạm vi công cộng)
 *    bằng tiếng hộp nhạc tạo từ Web Audio, không cần file nào.
 *  - Tạm dừng khi chuyển sang tab/ứng dụng khác, quay lại thì phát tiếp.
 * API: window.MusicPlayer.init(cfg), .start() → Promise<boolean>, .toggle() → Promise<boolean>
 */
(function () {
  "use strict";
  const U = window.XmasUtils;

  // ---------- Giai điệu Silent Night (giọng Đô trưởng, 6/8 — 1 đơn vị = 1 móc đơn) ----------
  const MELODY = (
    "G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 " +
    "D5:4 D5:2 B4:6 C5:4 C5:2 G4:6 " +
    "A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 " +
    "A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 " +
    "D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 " +
    "C5:3 G4:1 E4:2 G4:3 F4:1 D4:2 C4:12"
  ).trim().split(/\s+/).map((tok) => {
    const [note, dur] = tok.split(":");
    return { note, dur: Number(dur) };
  });
  // Hợp âm đệm cho từng ô nhịp (24 ô)
  const BARS = "C C C C G G C C F F C C F F C C G G C C C G C C".split(" ");
  const CHORDS = { C: ["C3", "G3", "E4"], F: ["F2", "C3", "A3"], G: ["G2", "D3", "B3"] };
  const UNIT = 0.29;       // giây / móc đơn
  const BAR_UNITS = 6;

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(name) {
    const m = /^([A-G])(#|b)?(\d)$/.exec(name);
    const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  const EVENTS = [];
  let at = 0;
  MELODY.forEach((m) => { EVENTS.push({ at, kind: "bell", f: freq(m.note), dur: m.dur }); at += m.dur; });
  BARS.forEach((chord, i) => CHORDS[chord].forEach((note, k) => {
    EVENTS.push({ at: i * BAR_UNITS + k * 2, kind: "pad", f: freq(note), dur: 2 });
  }));
  EVENTS.sort((a, b) => a.at - b.at);
  const LOOP_UNITS = at + BAR_UNITS; // nghỉ một ô nhịp rồi lặp lại

  // ---------- Trạng thái ----------
  const audio = document.getElementById("bg-audio");
  let tracks = [], cuts = [], trackIndex = 0, volume = 0.8;
  let mode = "none";          // "file" | "synth"
  let playing = false, resumeOnShow = false;
  let ctx = null, master = null, schedTimer = 0, evIndex = 0, loopStart = 0, stopToken = 0;
  let fadeTimer = 0;

  function init(cfg) {
    const c = (cfg && cfg.music) || {};
    volume = Math.max(0, Math.min(1, c.volume == null ? 0.8 : Number(c.volume)));
    const folder = (cfg && cfg.musicFolder) || "";
    let list = c.src ? (Array.isArray(c.src) ? c.src : [c.src]) : [];
    if (!list.length) list = window.AUTO_MUSIC_FILES || [];
    const files = list.filter(Boolean);
    tracks = files.map((f) => U.toSiteUrl(U.joinPath(folder, f)));
    // Đoạn cần phát của từng bài (bỏ khoảng im lặng đầu/cuối nếu có cấu hình)
    const cutCfg = c.cut || {};
    cuts = files.map((f) => {
      const k = cutCfg[f] || cutCfg[String(f).split("/").pop()] || {};
      const start = Math.max(0, Number(k.start) || 0);
      const end = Number(k.end) > start ? Number(k.end) : 0;
      return { start, end };
    });
    if (!audio) return;
    // Một bài, không cắt gì → để trình duyệt tự lặp; còn lại tự xử lý chuyển/lặp bài
    audio.loop = tracks.length === 1 && !cuts[0].start && !cuts[0].end;
    audio.addEventListener("ended", nextTrack);
    audio.addEventListener("timeupdate", () => {
      const cut = cuts[trackIndex];
      if (cut && cut.end && audio.currentTime >= cut.end) nextTrack();
    });
    audio.addEventListener("loadedmetadata", () => {
      // Dự phòng cho trình duyệt không hiểu "#t=" trong đường dẫn: tự nhảy tới chỗ bắt đầu có tiếng
      const cut = cuts[trackIndex];
      if (cut && cut.start && audio.currentTime < cut.start - 0.25) {
        try { audio.currentTime = cut.start; } catch (e) { /* bỏ qua */ }
      }
    });
    audio.addEventListener("error", () => {
      // File hỏng / không tìm thấy giữa chừng → chuyển sang hộp nhạc
      if (playing && mode === "file") { playing = false; mode = "synth"; startSynth(); }
    });
    document.addEventListener("visibilitychange", onVisibility);
    // Tải trước bài đầu ngay lúc còn ở màn hình hộp quà, để bấm "Mở quà" là có tiếng liền
    if (tracks.length) {
      audio.preload = "auto";
      loadTrack(0);
    }
  }

  function loadTrack(i) {
    trackIndex = i;
    const cut = cuts[i];
    audio.src = cut && cut.start ? tracks[i] + "#t=" + cut.start : tracks[i];
  }

  // Hết bài (hoặc tới giây "end"): sang bài kế, hoặc quay lại chỗ bắt đầu có tiếng nếu chỉ có một bài
  function nextTrack() {
    if (tracks.length > 1) {
      loadTrack((trackIndex + 1) % tracks.length);
    } else {
      try { audio.currentTime = (cuts[0] && cuts[0].start) || 0; } catch (e) { /* bỏ qua */ }
    }
    if (playing && mode === "file") audio.play().catch(() => {});
  }

  // ---------- Hộp nhạc tổng hợp ----------
  function ensureContext() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    // Tiếng vang nhân tạo cho ấm
    const len = Math.floor(ctx.sampleRate * 2.4);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    const reverb = ctx.createConvolver();
    reverb.buffer = impulse;
    const dry = ctx.createGain(); dry.gain.value = 0.8;
    const wet = ctx.createGain(); wet.gain.value = 0.42;
    master.connect(dry).connect(ctx.destination);
    master.connect(reverb).connect(wet).connect(ctx.destination);
  }

  // Tiếng chuông kiểu hộp nhạc (FM): sáng lúc đầu, tắt dần
  function bell(f, t, len) {
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.2, t + 0.006);
    out.gain.exponentialRampToValueAtTime(0.0001, t + len);
    out.connect(master);
    const car = ctx.createOscillator();
    car.frequency.value = f;
    const mod = ctx.createOscillator();
    mod.frequency.value = f * 3.5;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(f * 1.6, t);
    depth.gain.exponentialRampToValueAtTime(f * 0.04, t + 0.45);
    mod.connect(depth).connect(car.frequency);
    car.connect(out);
    const shimmer = ctx.createOscillator();
    shimmer.frequency.value = f * 2;
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.1, t);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + len * 0.45);
    shimmer.connect(sg).connect(out);
    [car, mod, shimmer].forEach((o) => { o.start(t); o.stop(t + len + 0.05); });
  }

  // Nốt đệm trầm, êm
  function pad(f, t, len) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.065, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = f;
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + len + 0.05);
  }

  function schedule() {
    const horizon = ctx.currentTime + 0.3;
    for (;;) {
      const ev = EVENTS[evIndex];
      const t = loopStart + ev.at * UNIT;
      if (t > horizon) break;
      if (t >= ctx.currentTime - 0.02) {
        if (ev.kind === "bell") bell(ev.f, t, Math.min(3.2, 1.2 + ev.dur * UNIT));
        else pad(ev.f, t, ev.dur * UNIT * 1.7);
      }
      evIndex++;
      if (evIndex >= EVENTS.length) { evIndex = 0; loopStart += LOOP_UNITS * UNIT; }
    }
  }

  function startSynth() {
    ensureContext();
    if (!ctx) return Promise.resolve(false);
    mode = "synth";
    stopToken++;
    return ctx.resume().then(() => {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(volume * 0.9, now + 1.5);
      if (!schedTimer) {
        evIndex = 0;
        loopStart = now + 0.15;
        schedule();
        schedTimer = setInterval(schedule, 60);
      }
      playing = true;
      return true;
    }).catch(() => false);
  }

  function stopSynth() {
    if (!ctx) return;
    const token = ++stopToken;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.5);
    setTimeout(() => {
      if (token !== stopToken) return; // đã bật lại trong lúc đang tắt dần
      clearInterval(schedTimer);
      schedTimer = 0;
      ctx.suspend().catch(() => {});
    }, 600);
  }

  // ---------- File nhạc ----------
  function fadeAudio(to, ms, done) {
    clearInterval(fadeTimer);
    const from = audio.volume;
    const steps = Math.max(1, Math.round(ms / 40));
    let i = 0;
    fadeTimer = setInterval(() => {
      i++;
      try { audio.volume = Math.max(0, Math.min(1, from + ((to - from) * i) / steps)); } catch (e) { /* iOS không cho chỉnh âm lượng */ }
      if (i >= steps) { clearInterval(fadeTimer); if (done) done(); }
    }, 40);
  }

  function startFile() {
    if (!audio.getAttribute("src")) loadTrack(trackIndex);
    try { audio.volume = 0; } catch (e) { /* bỏ qua */ }
    const p = audio.play(); // phải gọi ngay trong cú chạm của người dùng
    return Promise.resolve(p).then(() => {
      mode = "file";
      playing = true;
      fadeAudio(volume, 600); // vào nhạc nhanh, chỉ làm mềm tiếng đầu một chút
      if (ctx && !schedTimer) ctx.suspend().catch(() => {}); // không cần hộp nhạc nữa
      return true;
    }).catch((err) => {
      console.warn("Không phát được file nhạc, chuyển sang hộp nhạc Silent Night.", err);
      return startSynth();
    });
  }

  function start() {
    ensureContext(); // mở khoá âm thanh ngay trong cú chạm (Safari trên iPhone cần vậy)
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    if (playing) return Promise.resolve(true);
    if (tracks.length && mode !== "synth" && audio) return startFile();
    return startSynth();
  }

  function stop() {
    playing = false;
    if (mode === "file") fadeAudio(0, 450, () => audio.pause());
    else stopSynth();
  }

  function toggle() {
    if (playing) { stop(); return Promise.resolve(false); }
    return start();
  }

  function onVisibility() {
    if (document.hidden) {
      if (!playing) return;
      resumeOnShow = true;
      playing = false;
      if (mode === "file") audio.pause();
      else if (ctx) ctx.suspend().catch(() => {});
    } else if (resumeOnShow) {
      resumeOnShow = false;
      if (mode === "file") {
        audio.play().then(() => { playing = true; notify(); }).catch(notify);
      } else if (ctx) {
        ctx.resume().then(() => { playing = true; notify(); }).catch(notify);
      }
    }
  }

  // Báo cho nút nhạc cập nhật biểu tượng
  function notify() { document.dispatchEvent(new CustomEvent("music:state", { detail: { playing } })); }

  window.MusicPlayer = {
    init,
    start: () => start().then((on) => { notify(); return on; }),
    toggle: () => toggle().then((on) => { notify(); return on; }),
    isPlaying: () => playing
  };
})();
