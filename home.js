(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = s => document.querySelectorAll(s);
  const make = (tag, cls, parent) => { const el = document.createElement(tag); el.className = cls; el.setAttribute("aria-hidden", "true"); parent.append(el); return el; };
  const header = document.querySelector("header");
  const progress = make("div", "scroll-progress", document.body);

  /* Sky & Living Forest */
  const hero = document.querySelector(".hero");
  const cv = make("canvas", "sky", document.body), g = cv.getContext("2d");
  let W = 0, H = 0, mx = 0, mpx = -999, mpy = -999, visible = !document.hidden;
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; });

  const SEASONS = [
    { key: "summer", pt: "Verão", en: "Summer", h1: "#e2e3bd", h2: "#c8df78", h3: "#8fab4c", leaf: ["#8fab4c", "#6f8a38", "#a9c45c"], particle: "#8fab4c", particleAlt: "#ff684b" },
    { key: "autumn", pt: "Outono", en: "Autumn", h1: "#ebd4b7", h2: "#e8a86b", h3: "#c96240", leaf: ["#d9783e", "#c94f38", "#e8a848"], particle: "#ff684b", particleAlt: "#f5d35e" },
    { key: "winter", pt: "Inverno", en: "Winter", h1: "#d8e0dc", h2: "#c2cfc9", h3: "#7c9487", leaf: ["#5b7065", "#4c5f55", "#7c9487"], particle: "#f6f0e6", particleAlt: "#dce6e0" },
    { key: "spring", pt: "Primavera", en: "Spring", h1: "#e8e8cf", h2: "#c9e29c", h3: "#85b357", leaf: ["#7fa846", "#9cc75f", "#6e963d"], particle: "#f7b2bd", particleAlt: "#c8df78" }
  ];
  let seasonIdx = 0;

  const WORDS = [["seed","semente"],["grow","crescer"],["leaf","folha"],["root","raiz"],["bird","pássaro"],["river","rio"],["learn","aprender"],["speak","falar"],["brave","corajoso"],["branch","ramo"],["dream","sonho"],["light","luz"],["journey","caminhada"],["voice","voz"],["listen","ouvir"],["bloom","florescer"]];
  const planted = [];
  let stored = [];
  try { const v = JSON.parse(localStorage.getItem("ednalvo_forest")); if (Array.isArray(v)) stored = v.filter(Number.isFinite).slice(-30); } catch (e) {}

  let bow = 0, night = false, nightMix = 0, rain = false, audio, rainGain, timer;
  let bolt = null, flash = 0, hoveredTree = null;
  const cursorFlies = Array.from({ length: 6 }, (_, i) => ({ x: 0, y: 0, a: i * 1.05, r: 22 + (i % 3) * 14, s: 0.02 + (i % 2) * 0.012 }));
  const smoke = Array.from({ length: 10 }, (_, i) => ({ age: i * 0.1 }));

  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    if (!planted.length) stored.forEach((u, idx) => add(u, idx));
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    if (calm) draw(0);
  };

  const lerp = (a, b, t) => a + (b - a) * t;
  const hexMix = (c1, c2, t) => {
    const p = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
    const a = p(c1), b = p(c2);
    return `rgb(${Math.round(lerp(a[0],b[0],t))},${Math.round(lerp(a[1],b[1],t))},${Math.round(lerp(a[2],b[2],t))})`;
  };
  const blob = (x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const gustAt = (x, t) => Math.sin(t / 1400 - x / 220) * Math.max(0, Math.sin(t / 4200 - x / 600));

  const tree = (x, y, h, fill, sway, pine, isWinter, highlight) => {
    g.fillStyle = "#4d4a32";
    g.beginPath();
    g.moveTo(x - h * .045, y);
    g.lineTo(x + h * .045, y);
    g.lineTo(x + h * .02 + sway * .25, y - h * .45);
    g.lineTo(x - h * .02 + sway * .25, y - h * .45);
    g.closePath(); g.fill();

    if (pine) {
      for (let k = 0; k < 3; k++) {
        const b = y - h * (.2 + k * .22), w = h * (.32 - k * .065);
        const topX = x + sway * (k + 1) / 3, topY = b - h * .38;
        g.fillStyle = fill;
        g.beginPath(); g.moveTo(x - w, b); g.lineTo(topX, topY); g.lineTo(x + w, b); g.fill();
        if (isWinter) {
          g.fillStyle = "rgba(246,240,230,.85)";
          g.beginPath(); g.moveTo(topX - w * .38, b - h * .24); g.lineTo(topX, topY); g.lineTo(topX + w * .38, b - h * .24); g.fill();
        }
      }
    } else {
      [[0, .72, .25], [-.2, .56, .19], [.2, .56, .2], [0, .54, .21]].forEach(([ox, oy, or]) => blob(x + ox * h + sway, y - oy * h, or * h, fill));
      g.save(); g.globalAlpha = highlight ? .38 : .18;
      blob(x + .06 * h + sway, y - .77 * h, .16 * h, isWinter ? "#f6f0e6" : "#f5d35e");
      g.restore();
      if (isWinter) {
        g.save(); g.globalAlpha = .72;
        blob(x + sway, y - .83 * h, .14 * h, "#f6f0e6");
        g.restore();
      }
    }
  };

  const hill = (base, amp, phase, fill) => {
    g.fillStyle = fill; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, base + Math.sin(x / 190 + phase) * amp);
    g.lineTo(W, H); g.fill();
  };

  function drawAurora(t) {
    if (nightMix < 0.15) return;
    g.save();
    g.globalAlpha = nightMix * 0.24;
    for (let b = 0; b < 3; b++) {
      const grad = g.createLinearGradient(0, 40 + b * 24, W, H * 0.55);
      grad.addColorStop(0, "rgba(200,223,120,0)");
      grad.addColorStop(0.35, b === 1 ? "rgba(143,171,76,.65)" : "rgba(200,223,120,.7)");
      grad.addColorStop(0.7, b === 2 ? "rgba(245,211,94,.45)" : "rgba(110,196,162,.5)");
      grad.addColorStop(1, "rgba(200,223,120,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, H * 0.45);
      for (let x = 0; x <= W; x += 28) {
        const y = 110 + b * 36 + Math.sin(x / 180 + t / 2200 + b * 1.4) * 34 + Math.cos(x / 95 - t / 1800) * 14;
        g.lineTo(x, y);
      }
      g.lineTo(W, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    }
    g.restore();
  }

  function drawCabin(x, y, t) {
    g.save();
    smoke.forEach(s => {
      s.age = (s.age + 0.004) % 1;
      const sx = x + 15 + s.age * (26 + gustAt(x, t) * 18) + Math.sin(t / 700 + s.age * 8) * 6;
      const sy = y - 34 - s.age * 52;
      g.globalAlpha = (1 - s.age) * (nightMix > 0.3 ? 0.32 : 0.22);
      blob(sx, sy, 3 + s.age * 8, nightMix > 0.3 ? "#c4c1b6" : "#fffdf6");
    });
    g.globalAlpha = 1;
    g.fillStyle = nightMix > 0.5 ? "#1b1d17" : "#3b3829";
    g.fillRect(x - 22, y - 20, 44, 24);
    g.fillRect(x + 11, y - 35, 8, 16);
    g.beginPath(); g.moveTo(x - 28, y - 18); g.lineTo(x, y - 38); g.lineTo(x + 28, y - 18); g.closePath(); g.fill();
    const flicker = 0.78 + Math.sin(t / 180) * 0.12 + Math.sin(t / 470) * 0.1;
    g.fillStyle = nightMix > 0.25 ? `rgba(245,211,94,${flicker})` : "#f5d35e";
    g.fillRect(x - 10, y - 13, 9, 9);
    g.fillRect(x + 4, y - 13, 7, 13);
    if (nightMix > 0.3) {
      const wg = g.createRadialGradient(x - 5, y - 9, 2, x - 5, y - 9, 44);
      wg.addColorStop(0, `rgba(245,211,94,${0.35 * nightMix * flicker})`);
      wg.addColorStop(1, "rgba(245,211,94,0)");
      blob(x - 5, y - 9, 44, wg);
    }
    g.restore();
  }

  function triggerLightning() {
    const startX = W * (0.2 + Math.random() * 0.6);
    const pts = [{ x: startX, y: 0 }];
    let cx = startX, cy = 0;
    while (cy < H - 80) {
      cy += 26 + Math.random() * 34;
      cx += (Math.random() - 0.5) * 60;
      pts.push({ x: cx, y: cy });
    }
    bolt = { pts, life: 1 };
    flash = 0.55;
    if (sound && audio && audio.state === "running") {
      const now = audio.currentTime;
      const buf = audio.createBuffer(1, audio.sampleRate * 1.4, audio.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audio.sampleRate * 0.45));
      const src = audio.createBufferSource(); src.buffer = buf;
      const flt = audio.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 180;
      const gn = audio.createGain(); gn.gain.setValueAtTime(0.28, now); gn.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      src.connect(flt).connect(gn).connect(audio.destination); src.start(now);
    }
  }

  function draw(t) {
    const S = SEASONS[seasonIdx];
    const targetNight = night ? 1 : 0;
    nightMix = calm ? targetNight : lerp(nightMix, targetNight, 0.045);

    g.clearRect(0, 0, W, H);
    const skyGrad = g.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, hexMix("#f6f0e6", "#161813", nightMix));
    skyGrad.addColorStop(0.55, hexMix("#efe5d2", "#20221c", nightMix));
    skyGrad.addColorStop(1, hexMix("#e8dcc4", "#282c22", nightMix));
    g.fillStyle = skyGrad; g.fillRect(0, 0, W, H);

    const dusk = Math.sin(nightMix * Math.PI);
    if (dusk > 0.02) {
      const dg = g.createLinearGradient(0, 0, 0, H * 0.75);
      dg.addColorStop(0, `rgba(255,104,75,${dusk * 0.42})`);
      dg.addColorStop(1, `rgba(245,211,94,${dusk * 0.25})`);
      g.fillStyle = dg; g.fillRect(0, 0, W, H);
    }

    drawAurora(t);

    const sx = W * .9 + mx * 14, sy = lerp(90, 120, nightMix), pulse = Math.sin(t / 1800) * 6;
    const glow = g.createRadialGradient(sx, sy, 10, sx, sy, 340);
    glow.addColorStop(0, nightMix > 0.5 ? "rgba(246,240,230,.32)" : "rgba(245,211,94,.75)");
    glow.addColorStop(1, "rgba(245,211,94,0)");
    blob(sx, sy, 340, glow);

    if (nightMix > 0.15) {
      g.save(); g.globalAlpha = nightMix;
      for (let i = 0; i < 95; i++) blob((i * 197) % W, (i * 89) % (H * .65), .6 + .9 * Math.abs(Math.sin(t / 700 + i)), "#f6f0e6");
      const k = (t % 5500) / 650;
      if (k < 1) {
        g.strokeStyle = `rgba(246,240,230,${(1 - k) * nightMix})`; g.lineWidth = 2;
        g.beginPath(); g.moveTo(W * .2 + k * 260, 40 + k * 110); g.lineTo(W * .2 + k * 260 - 65, 12 + k * 110); g.stroke();
      }
      g.restore();
    }

    if (nightMix > 0.5) {
      blob(sx, sy, 44, "#f6f0e6");
      blob(sx - 18, sy - 10, 38, hexMix("#efe5d2", "#161813", nightMix));
    } else {
      g.save(); g.translate(sx, sy); g.rotate(t / 28000); g.globalAlpha = 1 - nightMix;
      for (let i = 0; i < 9; i++) {
        g.rotate(Math.PI * 2 / 9); g.fillStyle = "rgba(245,211,94,.11)";
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, Math.max(W, 700) * .8, -.06, .06); g.fill();
      }
      g.restore();
      [58, 46].forEach((r, i) => blob(sx, sy, r + pulse * (1 - i), i ? "#f5d35e" : "rgba(245,211,94,.45)"));
      g.strokeStyle = "rgba(32,34,28,.55)"; g.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const x = (t * .045 + i * 34) % (W + 300) - 150, y = 70 + Math.abs(i - 3) * 16 + Math.sin(t / 900) * 18, f = Math.sin(t / 130 + i) * 5;
        g.beginPath(); g.moveTo(x - 9, y - f); g.quadraticCurveTo(x - 4, y - 5, x, y); g.quadraticCurveTo(x + 4, y - 5, x + 9, y - f); g.stroke();
      }
    }

    if (nightMix < 0.4) {
      if (rain) bow = 1; else bow = Math.max(0, bow - (calm ? 0 : .0015));
      if (!rain && bow) {
        g.lineWidth = 11; g.globalAlpha = bow * .55 * (1 - nightMix);
        ["#ff684b", "#f5d35e", "#c8df78", "#8fab4c"].forEach((c, i) => {
          g.strokeStyle = c; g.beginPath(); g.arc(W * .55, H, Math.min(W * .5, H - 40) - i * 11, Math.PI, Math.PI * 2); g.stroke();
        });
        g.globalAlpha = 1;
      }
    }

    for (let i = 0; i < 5; i++) {
      const k = .6 + (i * 3 % 5) / 6, x = (t * (.007 + i * .002) + i * W / 4.3) % (W + 300) - 150, y = 34 + (i * 67) % 150;
      g.globalAlpha = (rain ? .88 : .68) * (1 - nightMix * 0.55);
      const cf = rain ? "#a3a196" : (nightMix > 0.5 ? "#383d32" : "#fffdf6");
      [[0, 0, 24], [28, -12, 30], [60, -2, 25], [30, 8, 27]].forEach(c => blob(x + c[0] * k, y + c[1] * k, c[2] * k, cf));
    }
    g.globalAlpha = 1;

    [[hexMix("#e9e4c8", "#2b3023", nightMix), 250, 70, 210], [hexMix(S.h1, "#30362a", nightMix), 205, 55, 160]].forEach(([fill, up, tall, gap], l) => {
      g.fillStyle = fill; g.beginPath(); g.moveTo(-gap, H);
      for (let x = -gap, i = 0; x < W + gap * 2; x += gap, i++) {
        const m = x + mx * (3 + l * 3);
        g.quadraticCurveTo(m + gap * .25, H - up - (i * 29 + l * 17) % tall, m + gap * .5, H - up - (i * 29 + l * 17) % tall * .6);
        g.quadraticCurveTo(m + gap * .75, H - up + 25, m + gap, H - up + 30);
      }
      g.lineTo(W + gap, H); g.fill();
    });

    g.save();
    g.globalAlpha = 0.22;
    const mistY = H - 155 + Math.sin(t / 2400) * 8;
    const mistGrad = g.createLinearGradient(0, mistY - 40, 0, mistY + 60);
    mistGrad.addColorStop(0, "rgba(246,240,230,0)");
    mistGrad.addColorStop(0.5, nightMix > 0.5 ? "rgba(196,193,182,.35)" : "rgba(255,253,246,.85)");
    mistGrad.addColorStop(1, "rgba(246,240,230,0)");
    g.fillStyle = mistGrad; g.fillRect(0, mistY - 40, W, 100);
    g.restore();

    const isWinter = S.key === "winter";
    [
      [hexMix(S.h1, "#343a2a", nightMix), 120, 62, 46, 6],
      [hexMix(S.h2, "#465231", nightMix), 78, 78, 58, 12],
      [hexMix(S.h3, "#566a32", nightMix), 36, 70, 74, 22]
    ].forEach(([fill, up, h, gap, depth], l) => {
      const base = H - up, shift = mx * depth;
      if (l === 1) drawCabin(W * 0.22 + shift, base + 6, t);
      for (let i = -1, x = -40; x < W + 60; i++, x += gap) {
        const k = (i * 37 + l * 11 + 97) % 29;
        const sway = (Math.sin(t / 900 + i + l) * (2 + l)) + gustAt(x, t) * (5 + l * 3);
        tree(x + shift, base + Math.sin((x + shift) / 190 + l * 2) * 12 + 8, h + k, fill, sway, k % 3 === 0, isWinter, false);
      }
      hill(base + 8, 12, l * 2, fill);
    });

    hoveredTree = null;
    planted.forEach(p => {
      p.g = calm ? 1 : Math.min(1, p.g + (rain ? .04 : .018));
      const e = 1 - Math.pow(1 - p.g, 3);
      if (rain) p.h = Math.min(230, p.h + .08);
      const px = p.u * W, py = H - 18, ph = p.h * e;
      const near = Math.hypot(mpx - px, mpy - (py - ph * 0.6)) < Math.max(40, ph * 0.35);
      if (near) hoveredTree = p;
      const sway = Math.sin(t / 700 + p.u * 30) * 4 + gustAt(px, t) * 9 + (near ? Math.sin(t / 90) * 3 : 0);
      const tColor = hexMix(S.leaf[p.idx % S.leaf.length], "#3f522a", nightMix * 0.55);
      tree(px, py, ph, tColor, sway, p.pine, isWinter, near);

      if (e > .9) {
        const berry = isWinter ? "#f6f0e6" : (S.key === "spring" ? "#f7b2bd" : "#ff684b");
        for (let i = 0; i < 4; i++) blob(px + sway + Math.cos(i * 2.1) * ph * .15, py - ph * (.6 + i * .07), 3.5, berry);
        if (nightMix > 0.4) {
          blob(px + 12, py - 2, 3, "rgba(245,211,94,.8)");
          blob(px - 10, py - 1, 2, "rgba(200,223,120,.75)");
        }
      }
    });

    if (hoveredTree && hoveredTree.word) {
      const tx = hoveredTree.u * W, ty = H - 28 - hoveredTree.h;
      const label = `${hoveredTree.word[0]} = ${hoveredTree.word[1]}`;
      g.save();
      g.font = '700 12px "DM Mono", monospace';
      const tw = g.measureText(label).width + 18;
      g.fillStyle = "#f5d35e"; g.strokeStyle = "#20221c"; g.lineWidth = 2;
      g.beginPath(); g.roundRect(tx - tw / 2, ty - 26, tw, 24, 99); g.fill(); g.stroke();
      g.fillStyle = "#20221c"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(label, tx, ty - 14);
      g.restore();
    }

    hill(H - 12, 5, 1, hexMix("#ebe2d2", "#262920", nightMix));
    const flow = x => H - 27 + Math.sin(x / 95) * 5;
    g.strokeStyle = hexMix("#fffdf6", "#3d4537", nightMix); g.lineWidth = 14; g.beginPath();
    for (let x = -20; x <= W + 20; x += 20) g.lineTo(x, flow(x));
    g.stroke();

    g.save();
    g.strokeStyle = nightMix > 0.5 ? "rgba(246,240,230,.55)" : "rgba(245,211,94,.65)";
    g.lineWidth = 3;
    for (let r = 0; r < 5; r++) {
      const rx = sx + Math.sin(t / 400 + r * 2) * 16 - 12;
      g.beginPath(); g.moveTo(rx, flow(rx) - 3 + r * 2); g.lineTo(rx + 24, flow(rx) - 3 + r * 2); g.stroke();
    }
    g.restore();

    g.strokeStyle = hexMix(S.h3, "#c4c1b6", nightMix); g.lineWidth = 2;
    for (let i = 0; i < W / 90; i++) { const x = (i * 97 + t * .03) % W; g.beginPath(); g.moveTo(x, flow(x)); g.lineTo(x + 14, flow(x + 14)); g.stroke(); }

    for (let x = 14, i = 0; x < W; x += 47, i++) {
      const y = H - 9 - (i * 13) % 9, bend = Math.sin(t / 800 + i) * 3 + gustAt(x, t) * 7, open = nightMix > 0.5 ? 2 : 4;
      g.strokeStyle = hexMix("#6f8a38", "#3b4728", nightMix); g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x, y + 4, x + bend, y); g.stroke();
      const fc = isWinter ? "#f6f0e6" : (i % 3 ? "#ff684b" : "#f5d35e");
      for (let p = 0; p < 5; p++) blob(x + bend + Math.cos(p * 1.26) * open, y + Math.sin(p * 1.26) * open, open * .75, fc);
      blob(x + bend, y, 2, "#20221c");
    }

    if (nightMix > 0.55) {
      const ox = W * 0.88, oy = H - 108;
      if ((t % 4200) >= 140) {
        const dx = Math.max(-1.5, Math.min(1.5, (mpx - ox) / 140));
        const dy = Math.max(-1.5, Math.min(1.5, (mpy - oy) / 140));
        blob(ox - 5, oy, 3, "#f5d35e"); blob(ox + 5, oy, 3, "#f5d35e");
        blob(ox - 5 + dx, oy + dy, 1.3, "#20221c"); blob(ox + 5 + dx, oy + dy, 1.3, "#20221c");
      }
    }

    if (rain) {
      g.strokeStyle = nightMix > 0.5 ? "rgba(200,223,120,.5)" : "rgba(32,34,28,.28)"; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i < 130; i++) { const y = (t * .6 + i * 97) % H, x = (i * 83 + W - y * .15) % W; g.moveTo(x, y); g.lineTo(x - 3, y + 16); }
      g.stroke();
      g.strokeStyle = "rgba(246,240,230,.35)"; g.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const rx = ((i * 193 + Math.floor(t / 350) * 57) % W), ry = flow(rx);
        const rr = ((t / 12 + i * 19) % 14);
        g.beginPath(); g.ellipse(rx, ry, rr, rr * 0.3, 0, 0, 7); g.stroke();
      }
    }

    if (!calm) for (let i = 0; i < (isWinter ? 34 : 18); i++) {
      const sp = isWinter ? (.03 + i % 4 * .01) : (.02 + i % 4 * .008);
      const y = (t * sp + i * 131) % H;
      const x = (i * 173 + Math.sin(t / 1100 + i) * 50 + mx * 60 + W) % W;
      g.save(); g.translate(x, y); g.rotate(t / 700 + i); g.globalAlpha = isWinter ? .85 : .75;
      g.fillStyle = i % 3 ? S.particle : S.particleAlt;
      g.beginPath(); g.ellipse(0, 0, isWinter ? 3 : 8, isWinter ? 3 : 4, 0, 0, 7); g.fill(); g.restore();
    }

    if (nightMix > 0.3 && mpx > 0 && mpy > 0) {
      const lg = g.createRadialGradient(mpx, mpy, 4, mpx, mpy, 150);
      lg.addColorStop(0, `rgba(245,211,94,${0.22 * nightMix})`);
      lg.addColorStop(1, "rgba(245,211,94,0)");
      blob(mpx, mpy, 150, lg);
      cursorFlies.forEach(f => {
        f.a += f.s;
        f.x = lerp(f.x, mpx + Math.cos(f.a) * f.r, 0.08);
        f.y = lerp(f.y, mpy + Math.sin(f.a * 1.3) * f.r * 0.7, 0.08);
        blob(f.x, f.y, 2.2, `rgba(245,211,94,${0.85 * nightMix})`);
      });
    }

    if (bolt && bolt.life > 0) {
      g.save();
      g.strokeStyle = `rgba(246,240,230,${bolt.life})`; g.lineWidth = 3;
      g.beginPath();
      bolt.pts.forEach((pt, idx) => idx ? g.lineTo(pt.x, pt.y) : g.moveTo(pt.x, pt.y));
      g.stroke(); g.restore();
      bolt.life -= 0.05;
    }
    if (flash > 0.01) {
      g.fillStyle = `rgba(246,240,230,${flash})`; g.fillRect(0, 0, W, H);
      flash *= 0.85;
    }
  }

  addEventListener("resize", size); size();
  if (!calm) (function loop(t) { if (visible) draw(t || 0); requestAnimationFrame(loop); })();

  /* Dock & Controls */
  const formal = location.pathname.includes("aulas");
  const dock = make("div", "dock", document.body); dock.removeAttribute("aria-hidden");
  const hint = make("p", "hint", dock); hint.removeAttribute("aria-hidden"); hint.setAttribute("aria-live", "polite");
  const bar = make("div", "bar", dock); bar.removeAttribute("aria-hidden");
  const en = () => document.documentElement.lang === "en";

  function add(u, idx = planted.length) {
    planted.push({ u, idx, h: 90 + (idx * 29) % 70, g: 0, pine: idx % 3 === 2, word: WORDS[idx % WORDS.length] });
    if (planted.length > 30) planted.shift();
  }
  let count = stored.length;
  const plant = u => {
    const w = WORDS[count++ % WORDS.length];
    add(u, count);
    stored = planted.map(p => p.u);
    try { localStorage.setItem("ednalvo_forest", JSON.stringify(stored)); } catch (e) {}
    hint.textContent = w[0] + " = " + w[1];
    hint.animate([{ scale: .6 }, { scale: 1.15 }, { scale: 1 }], 450);
    word = w[0]; hint.style.cursor = "pointer";
    if (sound) speak(w[0]);
    if (calm) draw(0);
  };

  /* Automatic ambient Web Audio (zero popup) */
  const tone = (from, to, at, length, volume) => {
    if (!audio || audio.state !== "running") return;
    const o = audio.createOscillator(), a = audio.createGain(), t = audio.currentTime + at;
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(volume, t + .015); a.gain.linearRampToValueAtTime(0, t + length);
    o.connect(a).connect(audio.destination); o.start(t); o.stop(t + length);
  };
  let sound = true;
  try { sound = localStorage.getItem("ednalvo_sound3") !== "off"; } catch (e) {}
  const chirp = () => { const f = 1900 + Math.random() * 1400; for (let i = 0; i < 2 + Math.random() * 2; i++) tone(f, f * 1.35, i * .14, .11, .045); };
  const start = () => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audio) {
      audio = new Ctx();
      const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate), d = buffer.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const noise = audio.createBufferSource(), filter = audio.createBiquadFilter(); rainGain = audio.createGain();
      noise.buffer = buffer; noise.loop = true; filter.frequency.value = 1400;
      noise.connect(filter).connect(rainGain).connect(audio.destination); noise.start();
    }
    rainGain.gain.value = rain ? .06 : .012;
    audio.resume().then(() => {
      if (sound && !night && !rain && audio.state === "running") chirp();
    }).catch(() => {});
    clearInterval(timer);
    timer = setInterval(() => {
      if (document.hidden || !audio || audio.state !== "running") return;
      if (night) for (let i = 0; i < 3; i++) tone(4200, 4100, i * .07, .045, .012);
      else if (!rain && Math.random() < .75) chirp();
    }, 2600);
  };
  const toggleSound = () => {
    sound = !sound;
    try { localStorage.setItem("ednalvo_sound3", sound ? "on" : "off"); } catch (e) {}
    // Keep every sound control in sync, including the bird icon in the dock.
    document.dispatchEvent(new CustomEvent("ednalvo:sound-state", { detail: { on: sound } }));
    if (sound) return start();
    clearInterval(timer);
    if (audio) audio.suspend();
    if (window.speechSynthesis) speechSynthesis.cancel();
  };

  /* Attempt immediate autoplay; silently unlock on first user event if browser paused it */
  if (sound) start();
  const unlock = () => {
    if (!sound) return;
    if (!audio) start();
    else if (audio.state !== "running") audio.resume().catch(() => {});
    if (audio && audio.state === "running") {
      ["pointerdown", "click", "keydown", "touchstart"].forEach(n => removeEventListener(n, unlock));
    }
  };
  ["pointerdown", "click", "keydown", "touchstart"].forEach(n => addEventListener(n, unlock, { passive: true }));

  const speak = w => {
    if (!window.speechSynthesis) return;
    const v = new SpeechSynthesisUtterance(w); v.lang = "en-GB"; v.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(v);
  };
  let word = "";
  hint.addEventListener("click", () => { if (word) speak(word); });

  const toggleNight = () => { night = !night; hero.classList.toggle("night", night); label(); if (calm) draw(0); };
  const toggleRain = () => { rain = !rain; if (rainGain) rainGain.gain.value = rain ? .06 : .012; if (rain) triggerLightning(); label(); if (calm) draw(0); };
  const nextSeason = () => { seasonIdx = (seasonIdx + 1) % SEASONS.length; label(); if (calm) draw(0); };

  const buttons = [
    [() => plant(.05 + Math.random() * .9), () => en() ? "Plant a tree" : "Plantar árvore"],
    [toggleNight, () => night ? (en() ? "Day" : "Dia") : (en() ? "Night" : "Noite")],
    [toggleRain, () => rain ? (en() ? "Stop rain" : "Parar chuva") : (en() ? "Rain" : "Chuva")],
    [() => { toggleSound(); label(); }, () => sound ? (en() ? "Sound off" : "Sem som") : (en() ? "Sound on" : "Ligar som")],
    [nextSeason, () => en() ? SEASONS[seasonIdx].en : SEASONS[seasonIdx].pt]
  ].map(([act, text]) => { const b = document.createElement("button"); b.type = "button"; b.onclick = act; bar.append(b); return [b, text]; });

  function label() { buttons.forEach(([b, text]) => b.textContent = text()); }
  document.addEventListener("ednalvo:toggle-sound", () => { toggleSound(); label(); });
  const say = () => { word = ""; label(); hint.textContent = en() ? "Plant a tree, learn a word" : (formal ? "Plante" : "Planta") + " uma árvore, " + (formal ? "aprenda" : "aprende") + " uma palavra"; };
  say(); new MutationObserver(say).observe(document.documentElement, { attributeFilter: ["lang"] });

  hero.addEventListener("click", e => {
    if (e.target.closest(".stamp, .art-sticker")) return toggleNight();
    if (e.target.closest("a, button, .dock")) return;
    if (rain) { triggerLightning(); return; }
    const r = hero.getBoundingClientRect();
    plant((e.clientX - r.left) / r.width);
  });

  /* Leaves around the picture */
  const art = document.querySelector(".hero-art");
  [[6,12,200],[1,30,160],[10,72,140],[84,78,25],[90,58,-10],[62,0,-60],[30,1,-115],[70,90,60]].forEach(([x, y, turn], i) => {
    const l = make("span", "leaf", art);
    Object.assign(l.style, { left: x + "%", top: y + "%", zIndex: i % 2 ? 2 : 0, animationDelay: -i * .7 + "s" });
    l.innerHTML = `<svg viewBox="-2 -16 50 32" style="rotate:${turn}deg"><path d="M0 0C10-18 34-18 44 0C34 18 10 18 0 0Z" fill="${i % 3 ? "#c8df78" : "#8fab4c"}" stroke="#20221c" stroke-width="1.5"/><path d="M0 0H36" stroke="#20221c"/></svg>`;
  });

  /* Treelines between sections */
  const base = getComputedStyle(document.body).backgroundColor;
  const colour = el => { const c = getComputedStyle(el).backgroundColor; return c === "rgba(0, 0, 0, 0)" ? base : c; };
  const line = shift => {
    let d = "M0 64V54";
    for (let x = 0, i = shift; x < 1440; x += 36, i++) {
      const h = 14 + (i * 17) % 34;
      d += i % 3 ? ` L${x + 6} 54 L${x + 18} ${54 - h} L${x + 30} 54 L${x + 36} 54` : ` C${x} ${54 - h} ${x + 36} ${54 - h} ${x + 36} 54`;
    }
    return `<svg viewBox="0 0 1440 64" preserveAspectRatio="xMidYMax slice"><path d="${d}V64Z"/></svg>`;
  };
  const blocks = [...$$("main > *, footer")];
  blocks.forEach((el, i) => {
    if (!i || blocks[i - 1] === hero || colour(el) === colour(blocks[i - 1])) return;
    blocks[i - 1].classList.add("before-wave");
    el.classList.add("waved");
    const w = make("div", "wave", el); w.style.color = colour(el); w.innerHTML = line(2) + line(0);
  });

  /* Vines & scroll progress */
  let leaves = "";
  for (let i = 1; i < 14; i++) leaves += `<path data-at="${i / 14}" style="transition:opacity .4s" transform="translate(${i % 2 ? 24 : 18} ${i * 70}) rotate(${i % 2 ? -25 : 25})" d="M0 0C8-16 30-16 40 0C30 16 8 16 0 0Z" fill="${i % 3 ? "#8fab4c" : "#c8df78"}"/>`;
  const vines = ["left", "right"].map(side => {
    const v = make("div", "vine " + side, document.body);
    v.innerHTML = `<svg width="70" height="100%" viewBox="0 0 70 1000" preserveAspectRatio="xMinYMin slice"><path class="stem" pathLength="1" stroke-dasharray="1" fill="none" stroke="#6f8a38" stroke-width="4" d="M20 0${" q22 70 0 140 q-22 70 0 140".repeat(4)}"/>${leaves}</svg>`;
    return v;
  });
  const onScroll = () => {
    header.classList.toggle("scrolled", scrollY > 8);
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const pct = Math.min(1, scrollY / max);
    progress.style.width = (pct * 100).toFixed(2) + "%";
    const p = calm ? 1 : Math.min(1, .12 + pct);
    vines.forEach(v => {
      v.querySelector(".stem").style.strokeDashoffset = 1 - p;
      v.querySelectorAll("[data-at]").forEach(l => l.style.opacity = l.dataset.at < p ? 1 : 0);
    });
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Fireflies */
  $$(".social-section, .offer, footer").forEach(sec => {
    for (let i = 0; i < 18; i++) {
      const f = make("span", "firefly", sec);
      f.style.left = (5 + i * 37) % 95 + "%"; f.style.top = (10 + i * 53) % 85 + "%";
      if (!calm) f.animate([{ opacity: .1, translate: "0 0" }, { opacity: 1, translate: (i % 2 ? 30 : -30) + "px -20px" }, { opacity: .1, translate: "0 -40px" }],
        { duration: 3500 + i * 300, delay: -i * 900, iterations: Infinity, direction: "alternate" });
    }
  });

  addEventListener("pointermove", e => {
    mx = e.clientX / innerWidth - .5;
    mpx = e.clientX;
    mpy = e.clientY;
  }, { passive: true });
  if (calm) return;

  /* Butterflies that follow the mouse */
  if (matchMedia("(pointer: fine)").matches) {
    let tx = innerWidth * .8, ty = 200;
    addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const flies = [0, 1].map(i => { const b = make("div", "butterfly", document.body); b.innerHTML = "<i></i><i></i>"; return { b, x: -40, y: 200 + i * 200 }; });
    (function fly(t) {
      if (visible) {
        flies.forEach((f, i) => {
          f.x += (tx + Math.cos((t || 0) / 700 + i * 3) * 90 - f.x) * (.012 + i * .006);
          f.y += (ty + Math.sin((t || 0) / 500 + i * 2) * 60 - f.y) * (.012 + i * .006);
          f.b.style.translate = `${f.x}px ${f.y}px`;
        });
      }
      requestAnimationFrame(fly);
    })();
  }

  /* Entrances, language fade, 3D cards */
  const rise = (el, delay) => el.animate([{ opacity: 0, translate: "0 40px", scale: .95 }, { opacity: 1, translate: "0 0", scale: 1 }], { duration: 800, delay, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
  $$(".hero-grid > div:first-child > *").forEach((el, i) => rise(el, i * 90));
  const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { io.unobserve(e.target); e.target.style.opacity = ""; rise(e.target, i * 90); }), { threshold: .12 });
  $$("main h2, .section-intro, .card, .venture-card, .social-link, .offer-card, .level, .price-band, .about-mark, .about-text, .cta-panel").forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.style.opacity = "0"; io.observe(el); }
  });
  $$(".lang-btn").forEach(b => b.addEventListener("click", () => document.querySelector("main").animate([{ opacity: .2 }, { opacity: 1 }], 500)));
  $$(".card, .venture-card, .offer-card, .level").forEach(c => {
    c.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(700px) rotateX(${-y * 9}deg) rotateY(${x * 9}deg) translateY(-5px)`;
    });
    c.addEventListener("pointerleave", () => c.style.transform = "");
  });
})();