(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = s => document.querySelectorAll(s);
  const make = (tag, cls, parent) => { const el = document.createElement(tag); el.className = cls; el.setAttribute("aria-hidden", "true"); parent.append(el); return el; };
  const header = document.querySelector("header");

  /* Sky and forest */
  const hero = document.querySelector(".hero");
  const cv = make("canvas", "sky", document.body), g = cv.getContext("2d");
  let W = 0, H = 0, mx = 0, visible = true;
  const planted = [];
  let bow = 0;
  let forced = false, night = false, rain = false, audio, rainGain, timer;
  const WORDS = [["seed","semente"],["grow","crescer"],["leaf","folha"],["root","raiz"],["bird","pássaro"],["river","rio"],["learn","aprender"],["speak","falar"],["brave","corajoso"],["branch","ramo"],["dream","sonho"],["light","luz"],["journey","caminhada"],["voice","voz"],["listen","ouvir"],["bloom","florescer"]];
  let stored = [];
  try { const v = JSON.parse(localStorage.getItem("ednalvo_forest")); if (Array.isArray(v)) stored = v.filter(Number.isFinite).slice(-30); } catch (e) {}
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; if (!planted.length) stored.forEach(u => add(u));
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    if (calm) draw(0);
  };
  const blob = (x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const tree = (x, y, h, fill, sway, pine) => {
    g.fillStyle = "#4d4a32"; g.fillRect(x - h * .03, y - h * .4, h * .06, h * .4);
    if (pine) {
      g.fillStyle = fill;
      for (let k = 0; k < 3; k++) {
        const b = y - h * (.2 + k * .22), w = h * (.3 - k * .06);
        g.beginPath(); g.moveTo(x - w, b); g.lineTo(x + sway * (k + 1) / 3, b - h * .38); g.lineTo(x + w, b); g.fill();
      }
    } else [[0, .72, .24], [-.18, .55, .18], [.18, .56, .19]].forEach(c => blob(x + c[0] * h + sway, y - c[1] * h, c[2] * h, fill));
  };
  const hill = (base, amp, phase, fill) => {
    g.fillStyle = fill; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, base + Math.sin(x / 190 + phase) * amp);
    g.lineTo(W, H); g.fill();
  };
  function draw(t) {
    const p = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
    night = forced || p > .72;
    g.globalAlpha = 1; g.fillStyle = night ? "#20221c" : "#e9dcc3"; g.fillRect(0, 0, W, H);
    if (!night) {
      g.globalAlpha = Math.max(0, 1 - p * 4) * .35 + Math.max(0, (p - .3) / .42) * .75;
      const dusk = g.createLinearGradient(0, 0, 0, H); dusk.addColorStop(0, "#ff684b"); dusk.addColorStop(1, "#f5d35e");
      g.fillStyle = dusk; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    }
    const day = Math.min(1, p / .72), sx = (night ? W * .84 : W * (.1 + .8 * day)) + mx * 14, sy = night ? 130 : H * .55 - Math.sin(day * 2.6 + .25) * H * .4, pulse = Math.sin(t / 1800) * 6;
    const glow = g.createRadialGradient(sx, sy, 10, sx, sy, 330);
    glow.addColorStop(0, night ? "rgba(246,240,230,.3)" : "rgba(245,211,94,.75)"); glow.addColorStop(1, "rgba(245,211,94,0)");
    blob(sx, sy, 330, glow);
    if (night) {
      for (let i = 0; i < 90; i++) blob((i * 197) % W, (i * 89) % (H * .65), .6 + .9 * Math.abs(Math.sin(t / 700 + i)), "#f6f0e6");
      blob(sx, sy, 44, "#f6f0e6"); blob(sx - 18, sy - 10, 38, "#20221c");
      const k = (t % 5000) / 600;
      if (k < 1) { g.strokeStyle = "rgba(246,240,230," + (1 - k) + ")"; g.lineWidth = 2; g.beginPath(); g.moveTo(W * .2 + k * 260, 40 + k * 110); g.lineTo(W * .2 + k * 260 - 60, 15 + k * 110); g.stroke(); }
    } else {
      g.save(); g.translate(sx, sy); g.rotate(t / 26000);
      for (let i = 0; i < 9; i++) {
        g.rotate(Math.PI * 2 / 9); g.fillStyle = "rgba(245,211,94,.11)";
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, Math.max(W, 700) * .8, -.07, .07); g.fill();
      }
      g.restore();
      [58, 46].forEach((r, i) => blob(sx, sy, r + pulse * (1 - i), i ? "#f5d35e" : "rgba(245,211,94,.5)"));
      g.strokeStyle = "rgba(32,34,28,.55)"; g.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const x = (t * .045 + i * 34) % (W + 300) - 150, y = 70 + Math.abs(i - 3) * 16 + Math.sin(t / 900) * 18, f = Math.sin(t / 130 + i) * 5;
        g.beginPath(); g.moveTo(x - 9, y - f); g.quadraticCurveTo(x - 4, y - 5, x, y); g.quadraticCurveTo(x + 4, y - 5, x + 9, y - f); g.stroke();
      }
    }
    if (!night) {
      if (rain) bow = 1; else bow = Math.max(0, bow - (calm ? 0 : .0015));
      if (!rain && bow) {
        g.lineWidth = 11; g.globalAlpha = bow * .6;
        ["#ff684b", "#f5d35e", "#c8df78", "#8fab4c"].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(W * .55, H, Math.min(W * .5, H - 40) - i * 11, Math.PI, Math.PI * 2); g.stroke(); });
        g.globalAlpha = 1;
      }
      for (let i = 0; i < 5; i++) {
        const k = .6 + (i * 3 % 5) / 6, x = (t * (.006 + i * .002) + i * W / 4.3) % (W + 300) - 150, y = 34 + (i * 67) % 150;
        g.globalAlpha = rain ? .9 : .75;
        [[0, 0, 24], [28, -12, 30], [60, -2, 25], [30, 8, 27]].forEach(c => blob(x + c[0] * k, y + c[1] * k, c[2] * k, rain ? "#c4c1b6" : "#eadcc0"));
      }
      g.globalAlpha = 1;
    }
    [[night ? "#2b3023" : "#e9e4c8", 250, 70, 210], [night ? "#30362a" : "#e2e3bd", 205, 55, 160]].forEach(([fill, up, tall, gap], l) => {
      g.fillStyle = fill; g.beginPath(); g.moveTo(-gap, H);
      for (let x = -gap, i = 0; x < W + gap * 2; x += gap, i++) {
        const m = x + mx * (3 + l * 3);
        g.quadraticCurveTo(m + gap * .25, H - up - (i * 29 + l * 17) % tall, m + gap * .5, H - up - (i * 29 + l * 17) % tall * .6);
        g.quadraticCurveTo(m + gap * .75, H - up + 25, m + gap, H - up + 30);
      }
      g.lineTo(W + gap, H); g.fill();
    });
    [[night ? "#343a2a" : "#dfe6bd", 120, 62, 46, 6], [night ? "#465231" : "#c8df78", 78, 78, 58, 12], [night ? "#566a32" : "#8fab4c", 36, 70, 74, 22]].forEach(([fill, up, h, gap, depth], l) => {
      const base = H - up, shift = mx * depth;
      for (let i = -1, x = -40; x < W + 60; i++, x += gap) {
        const k = (i * 37 + l * 11 + 97) % 29;
        tree(x + shift, base + Math.sin((x + shift) / 190 + l * 2) * 12 + 8, h + k, fill, Math.sin(t / 900 + i + l) * (2 + l), k % 3 === 0);
      }
      hill(base + 8, 12, l * 2, fill);
    });
    planted.forEach(p => {
      p.g = calm ? 1 : Math.min(1, p.g + (rain ? .04 : .018));
      const e = 1 - Math.pow(1 - p.g, 3);
      if (rain) p.h = Math.min(230, p.h + .08);
      tree(p.u * W, H - 18, p.h * e, p.fill, Math.sin(t / 700 + p.u * 30) * 4, p.pine);
      if (e > .9) for (let i = 0; i < 4; i++) blob(p.u * W + Math.cos(i * 2.1) * p.h * .15, H - 18 - p.h * (.6 + i * .07), 3.5, "#ff684b");
    });
    hill(H - 12, 5, 1, "#ebe2d2");
    const flow = x => H - 27 + Math.sin(x / 95) * 5;
    g.strokeStyle = night ? "#4a5240" : "#eadcc0"; g.lineWidth = 13; g.beginPath();
    for (let x = -20; x <= W + 20; x += 20) g.lineTo(x, flow(x));
    g.stroke();
    g.strokeStyle = night ? "#c4c1b6" : "#8fab4c"; g.lineWidth = 2;
    for (let i = 0; i < W / 90; i++) { const x = (i * 97 + t * .03) % W; g.beginPath(); g.moveTo(x, flow(x)); g.lineTo(x + 14, flow(x + 14)); g.stroke(); }
    for (let x = 14, i = 0; x < W; x += 47, i++) {
      const y = H - 9 - (i * 13) % 9, bend = Math.sin(t / 800 + i) * 3, open = night ? 2 : 4;
      g.strokeStyle = "#6f8a38"; g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x, y + 4, x + bend, y); g.stroke();
      for (let p = 0; p < 5; p++) blob(x + bend + Math.cos(p * 1.26) * open, y + Math.sin(p * 1.26) * open, open * .75, i % 3 ? "#ff684b" : "#f5d35e");
      blob(x + bend, y, 2, "#20221c");
    }
    if (rain) {
      g.strokeStyle = night ? "rgba(200,223,120,.55)" : "rgba(32,34,28,.3)"; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i < 130; i++) { const y = (t * .6 + i * 97) % H, x = (i * 83 + W - y * .15) % W; g.moveTo(x, y); g.lineTo(x - 3, y + 16); }
      g.stroke();
    }
    if (!calm) for (let i = 0; i < 16; i++) {
      const y = (t * (.02 + i % 4 * .008) + i * 131) % H, x = (i * 173 + Math.sin(t / 1100 + i) * 50 + mx * 60 + W) % W;
      g.save(); g.translate(x, y); g.rotate(t / 700 + i); g.globalAlpha = .75; g.fillStyle = i % 3 ? "#8fab4c" : "#ff684b";
      g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, 7); g.fill(); g.restore();
    }
  }
  addEventListener("resize", size); size();
  addEventListener("scroll", () => { if (calm) draw(0); }, {passive: true});
  if (!calm) (function loop(t) { if (visible) draw(t || 0); requestAnimationFrame(loop); })();

  const formal = location.pathname.includes("aulas");
  const dock = make("div", "dock", document.body); dock.removeAttribute("aria-hidden");
  const hint = make("p", "hint", dock); hint.removeAttribute("aria-hidden"); hint.setAttribute("aria-live", "polite");
  const bar = make("div", "bar", dock); bar.removeAttribute("aria-hidden");
  const en = () => document.documentElement.lang === "en";
  function add(u) {
    const n = planted.length;
    planted.push({u, h: 90 + (n * 29) % 70, g: 0, pine: n % 3 === 2, fill: ["#8fab4c", "#6f8a38", "#a9c45c"][n % 3]});
    if (planted.length > 30) planted.shift();
  }
  let count = stored.length;
  const plant = u => {
    add(u); stored = planted.map(p => p.u);
    try { localStorage.setItem("ednalvo_forest", JSON.stringify(stored)); } catch (e) {}
    const [w, pt] = WORDS[count++ % WORDS.length];
    hint.textContent = w + " = " + pt;
    hint.animate([{scale: .6}, {scale: 1.15}, {scale: 1}], 450);
    word = w; hint.style.cursor = "pointer";
    hint.textContent = w + " = " + pt + (en() ? " · tap to hear" : formal ? " · toque para ouvir" : " · toca para ouvir");
    if (sound) speak(w);
    if (calm) draw(0);
  };
  const tone = (from, to, at, length, volume) => {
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
    audio.resume().then(() => { if (sound && !night && !rain) chirp(); });
    clearInterval(timer);
    timer = setInterval(() => {
      if (document.hidden || audio.state !== "running") return;
      if (night) for (let i = 0; i < 3; i++) tone(4200, 4100, i * .07, .045, .012);
      else if (!rain && Math.random() < .75) chirp();
    }, 2600);
  };
  const toggleSound = () => {
    sound = !sound;
    try { localStorage.setItem("ednalvo_sound3", sound ? "on" : "off"); } catch (e) {}
    document.dispatchEvent(new CustomEvent("ednalvo:sound-state"));
    if (sound) return start();
    clearInterval(timer);
    if (audio) audio.suspend();
    if (window.speechSynthesis) speechSynthesis.cancel();
  };
  /* Browsers only allow audio after the visitor touches the page */
  const events = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
  const wake = () => {
    if (audio && audio.state === "running") return events.forEach(n => removeEventListener(n, wake, true));
    if (sound) start();
  };
  events.forEach(n => addEventListener(n, wake, true));
  if (sound) setTimeout(start);
  const speak = w => {
    if (!window.speechSynthesis) return;
    const v = new SpeechSynthesisUtterance(w); v.lang = "en-GB"; v.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(v);
  };
  let word = "";
  hint.addEventListener("click", () => { if (word) speak(word); });
  const toggleNight = () => { forced = !forced; night = forced; label(); if (calm) draw(0); };
  const toggleRain = () => { rain = !rain; if (rainGain) rainGain.gain.value = rain ? .06 : .012; label(); if (calm) draw(0); };
  const buttons = [
    [() => plant(.05 + Math.random() * .9), () => en() ? "Plant a tree" : "Plantar árvore"],
    [toggleNight, () => forced ? (en() ? "Day" : "Dia") : (en() ? "Night" : "Noite")],
    [toggleRain, () => rain ? (en() ? "Stop rain" : "Parar chuva") : (en() ? "Rain" : "Chuva")],
    [() => { toggleSound(); label(); }, () => sound ? (en() ? "Sound off" : "Sem som") : (en() ? "Sound on" : "Ligar som")]
  ].map(([act, text]) => { const b = document.createElement("button"); b.type = "button"; b.onclick = act; bar.append(b); return [b, text]; });
  function label() { buttons.forEach(([b, text]) => b.textContent = text()); }
  document.addEventListener("ednalvo:toggle-sound", () => { toggleSound(); label(); });
  const say = () => { word = ""; label(); hint.textContent = en() ? "Plant a tree, learn a word" : (formal ? "Plante" : "Planta") + " uma árvore, " + (formal ? "aprenda" : "aprende") + " uma palavra"; };
  say(); new MutationObserver(say).observe(document.documentElement, {attributeFilter: ["lang"]});
  const more = make("button", "more", dock); more.removeAttribute("aria-hidden"); more.type = "button";
  const menu = () => more.textContent = dock.classList.contains("open") ? "×" : en() ? "Forest" : "Floresta";
  more.onclick = () => { dock.classList.toggle("open"); menu(); };
  menu(); new MutationObserver(menu).observe(document.documentElement, {attributeFilter: ["lang"]});
  addEventListener("click", e => {
    if (e.target.closest(".stamp, .art-sticker")) return toggleNight();
    if (e.target.closest("a, button, dialog, header, footer, .dock, main .wrap")) return;
    dock.classList.add("open"); menu(); plant(e.clientX / innerWidth);
  });

  /* Leaves around the picture */
  const art = document.querySelector(".hero-art");
  [[6,12,200],[1,30,160],[10,72,140],[84,78,25],[90,58,-10],[62,0,-60],[30,1,-115],[70,90,60]].forEach(([x, y, turn], i) => {
    const l = make("span", "leaf", art);
    Object.assign(l.style, {left: x + "%", top: y + "%", zIndex: i % 2 ? 2 : 0, animationDelay: -i * .7 + "s"});
    l.innerHTML = `<svg viewBox="-2 -16 50 32" style="rotate:${turn}deg"><path d="M0 0C10-18 34-18 44 0C34 18 10 18 0 0Z" fill="${i % 3 ? "#c8df78" : "#8fab4c"}" stroke="#20221c" stroke-width="1.5"/><path d="M0 0H36" stroke="#20221c"/></svg>`;
  });

  const onScroll = () => header.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, {passive: true}); onScroll();

  /* Fireflies */
  $$(".social-section, .offer, footer").forEach(sec => {
    for (let i = 0; i < 18; i++) {
      const f = make("span", "firefly", sec);
      f.style.left = (5 + i * 37) % 95 + "%"; f.style.top = (10 + i * 53) % 85 + "%";
      if (!calm) f.animate([{opacity: .1, translate: "0 0"}, {opacity: 1, translate: (i % 2 ? 30 : -30) + "px -20px"}, {opacity: .1, translate: "0 -40px"}],
        {duration: 3500 + i * 300, delay: -i * 900, iterations: Infinity, direction: "alternate"});
    }
  });

  addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; }, {passive: true});
  if (calm) return;

  /* Butterflies that follow the mouse */
  if (matchMedia("(pointer: fine)").matches) {
    let tx = innerWidth * .8, ty = 200;
    addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; }, {passive: true});
    const flies = [0, 1].map(i => { const b = make("div", "butterfly", document.body); b.innerHTML = "<i></i><i></i>"; return {b, x: -40, y: 200 + i * 200}; });
    (function fly(t) {
      flies.forEach((f, i) => {
        f.x += (tx + Math.cos((t || 0) / 700 + i * 3) * 90 - f.x) * (.012 + i * .006);
        f.y += (ty + Math.sin((t || 0) / 500 + i * 2) * 60 - f.y) * (.012 + i * .006);
        f.b.style.translate = `${f.x}px ${f.y}px`;
      });
      requestAnimationFrame(fly);
    })();
  }

  /* Entrances, language fade, 3D cards */
  const rise = (el, delay) => el.animate([{opacity: 0, translate: "0 40px", scale: .95}, {opacity: 1, translate: "0 0", scale: 1}], {duration: 800, delay, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards"});
  $$(".hero-grid > div:first-child > *").forEach((el, i) => rise(el, i * 90));
  const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { io.unobserve(e.target); e.target.style.opacity = ""; rise(e.target, i * 90); }), {threshold: .12});
  $$("main h2, .section-intro, .card, .venture-card, .social-link, .offer-card, .level, .price-band, .about-mark, .about-text, .cta-panel").forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.style.opacity = "0"; io.observe(el); }
  });
  $$(".lang-btn").forEach(b => b.addEventListener("click", () => document.querySelector("main").animate([{opacity: .2}, {opacity: 1}], 500)));
  $$(".card, .venture-card, .offer-card, .level").forEach(c => {
    c.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(700px) rotateX(${-y * 9}deg) rotateY(${x * 9}deg) translateY(-5px)`;
    });
    c.addEventListener("pointerleave", () => c.style.transform = "");
  });
})();
