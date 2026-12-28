(() => {
  const formal = location.pathname.includes("aulas");
  const en = () => document.documentElement.lang === "en";
  const t = (pt, english) => en() ? english : pt;
  const make = (tag, props, parent) => { const el = Object.assign(document.createElement(tag), props); if (parent) parent.append(el); return el; };
  const onLang = fn => { fn(); new MutationObserver(fn).observe(document.documentElement, {attributeFilter: ["lang"]}); };

  /* Word game */
  // Each word carries a small visual cue, so the scene changes with its meaning.
  const words = [
    ["semente","seed","🌱","#526c38,#c3d77b"], ["crescer","grow","🌿","#315a35,#a7c86a"],
    ["folha","leaf","🍃","#244d36,#b5ca78"], ["raiz","root","🌳","#503b2b,#b6a06b"],
    ["pássaro","bird","🐦","#6ca9bc,#e6d18a"], ["rio","river","🏞️","#287c91,#b2d8ca"],
    ["aprender","learn","📖","#4f6944,#e8d58a"], ["falar","speak","💬","#527f6c,#c9df9a"],
    ["corajoso","brave","🦁","#a85e36,#f2c66d"], ["sonho","dream","💭","#4e527e,#d8b6dd"],
    ["luz","light","☀️","#d18a2e,#f7e6a0"], ["voz","voice","🎙️","#855d4a,#e7b8a0"],
    ["ouvir","listen","👂","#537b78,#c4dfcf"], ["caminhada","journey","🥾","#586548,#d8c28b"],
    ["raposa","fox","🦊","#9b542e,#f3c06a"], ["chuva","rain","🌧️","#48667c,#b7d5e0"],
    ["árvore","tree","🌲","#244b35,#91b56c"], ["flor","flower","🌸","#9c6c7d,#f1c6ca"],
    ["montanha","mountain","⛰️","#596b70,#d8d3bb"], ["mar","sea","🌊","#176b83,#8bd0d0"],
    ["nuvem","cloud","☁️","#7b9aa4,#e8e6d6"], ["estrela","star","⭐","#44466c,#e9c86c"],
    ["lua","moon","🌙","#333d63,#a4b1ce"], ["fogo","fire","🔥","#873d2c,#f4a34f"],
    ["casa","house","🏡","#8b7650,#e4d5a5"], ["janela","window","🪟","#4e8790,#d4e7d8"],
    ["livro","book","📚","#78533f,#dfbd83"], ["água","water","💧","#2c7291,#a7d9e8"],
    ["pedra","stone","🪨","#62645d,#c9c6b8"], ["ponte","bridge","🌉","#4d6374,#e3c58b"],
    ["amigo","friend","🤝","#6e8c61,#e7d7a0"], ["família","family","🏠","#9b7656,#e9d0a4"],
    ["feliz","happy","😊","#c68a3e,#f6df87"], ["calmo","calm","🧘","#648d83,#d2e4c8"],
    ["pensar","think","💡","#645e85,#e7d58c"], ["construir","build","🧱","#9a6d4c,#dfc19a"],
    ["correr","run","🏃","#587b49,#e7cf83"], ["nadar","swim","🏊","#267c98,#a7dce0"],
    ["comida","food","🍲","#9b6744,#edc58c"], ["fruta","fruit","🍊","#b56a35,#f3d17b"],
    ["música","music","🎵","#66538c,#d8b5df"], ["tempo","time","⏳","#79664a,#e7d5a5"],
    ["cidade","city","🌆","#536a7e,#e9bd81"], ["estrada","road","🛤️","#58634c,#d6c39a"],
    ["jardim","garden","🪴","#3d704d,#c4d986"], ["borboleta","butterfly","🦋","#4b7292,#d6c0e9"],
    ["abelha","bee","🐝","#92743a,#f1d778"], ["gelo","ice","🧊","#6294a9,#d9eff0"],
    ["areia","sand","🏖️","#b58c55,#f1d9a1"], ["noite","night","🌌","#222c4e,#7886a9"]
  ];
  const dialog = make("dialog", {className: "game"}, document.body);
  let score = 0, last = -1;
  const round = () => {
    let i; do i = Math.floor(Math.random() * words.length); while (i === last);
    last = i;
    const picks = [i];
    while (picks.length < 3) { const j = Math.floor(Math.random() * words.length); if (!picks.includes(j)) picks.push(j); }
    picks.sort(() => Math.random() - .5);
    dialog.textContent = "";
    const [portuguese, english, emoji, palette] = words[i];
    const scene = make("div", {className: "word-scene", "aria-hidden": "true"}, dialog);
    scene.style.setProperty("--scene-a", palette.split(",")[0]);
    scene.style.setProperty("--scene-b", palette.split(",")[1]);
    make("span", {className: "word-scene-icon", textContent: emoji}, scene);
    make("h3", {textContent: t("Como se diz em inglês?", "Which English word means:") + " “" + portuguese + "”?"}, dialog);
    const result = make("p", {className: "game-score", textContent: t("Pontos: ", "Score: ") + score}, dialog);
    result.setAttribute("aria-live", "polite");
    const box = make("div", {className: "options"}, dialog);
    picks.forEach(j => make("button", {type: "button", textContent: words[j][1], onclick: () => {
      const right = i === j;
      let on = true;
      try { on = localStorage.getItem("ednalvo_sound3") !== "off"; } catch (err) {}
      if (on && window.speechSynthesis) { const v = new SpeechSynthesisUtterance(words[i][1]); v.lang = "en-GB"; v.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(v); }
      score = right ? score + 1 : 0;
      result.textContent = right ? t("Certo!", "Correct!") + " · " + words[i][1] : words[i][0] + " = " + words[i][1];
      result.classList.toggle("is-correct", right);
      result.classList.toggle("is-wrong", !right);
      box.querySelectorAll("button").forEach(b => { b.disabled = true; if (b.textContent === words[i][1]) b.classList.add("is-answer"); else if (b.textContent === words[j][1]) b.classList.add("is-picked"); });
      setTimeout(round, right ? 700 : 1800);
    }}, box));
    make("button", {type: "button", className: "close", textContent: t("Fechar", "Close"), onclick: () => dialog.close()}, dialog);
  };
  const bar = document.querySelector(".bar");
  if (bar) {
    const open = make("button", {type: "button", onclick: () => { score = 0; round(); dialog.showModal(); }}, bar);
    onLang(() => open.textContent = t("Jogo de palavras", "Word game"));
  }

  const levels = document.querySelector(".levels");
  if (!levels) return;

  /* Next class countdown (Maputo is UTC+2 all year) */
  const slots = [...levels.querySelectorAll(".schedule")].map((el, i) => ({out: make("span", {className: "next-class"}, el), start: i ? 1110 : 1200, end: i ? 1190 : 1290}));
  const tick = () => {
    const now = new Date(Date.now() + 7200000), day = now.getUTCDay(), minute = now.getUTCHours() * 60 + now.getUTCMinutes();
    slots.forEach(s => {
      if (day % 6 && minute >= s.start && minute < s.end) return s.out.textContent = t("Hora de aula agora", "Class time right now");
      let d = 0;
      while (!((day + d) % 7 % 6) || (d === 0 && minute >= s.start)) d++;
      const left = d * 1440 + s.start - minute, days = Math.floor(left / 1440), h = Math.floor(left % 1440 / 60);
      s.out.textContent = t("Próxima aula em ", "Next class in ") + (days ? days + "d " : "") + h + "h " + left % 60 + "min";
    });
  };
  onLang(tick); setInterval(tick, 30000);

  /* Level test */
  const quiz = [["I ___ from Mozambique.", ["am", "is", "are"]], ["She ___ English every day.", ["studies", "study", "studying"]], ["Yesterday I ___ to the market.", ["went", "go", "gone"]], ["I have lived here ___ 2020.", ["since", "for", "from"]], ["If I had more time, I ___ read more.", ["would", "will", "am"]]];
  const panel = make("div", {className: "test"});
  levels.before(panel);
  let step = -1, right = 0;
  const show = () => {
    panel.textContent = "";
    make("h3", {textContent: t("Qual é a sua turma?", "Which class is yours?")}, panel);
    const text = make("p", {}, panel), box = make("div", {className: "options"}, panel);
    text.setAttribute("aria-live", "polite");
    const button = (label, act) => make("button", {type: "button", textContent: label, onclick: act}, box);
    if (step < 0) {
      text.textContent = t("Responda a 5 perguntas rápidas e descubra por onde começar.", "Answer 5 quick questions to find your starting point.");
      button(t("Começar o teste", "Start the test"), () => { step = 0; right = 0; show(); });
    } else if (step < quiz.length) {
      const [question, answers] = quiz[step];
      text.textContent = (step + 1) + "/5 · " + question;
      [...answers].sort().forEach(a => button(a, () => { if (a === answers[0]) right++; step++; show(); }));
    } else {
      const inter = right >= 3;
      text.textContent = right + "/5. " + (inter ? t("Sugestão: turma intermédia, 18:30–19:50.", "Suggested: intermediate class, 18:30–19:50.") : t("Sugestão: turma de iniciantes, 20:00–21:30.", "Suggested: beginner class, 20:00–21:30.")) + t(" O professor confirma o seu nível.", " Your teacher will confirm your level.");
      const msg = t("Olá Ednalvo, fiz o teste no site: ", "Hi Ednalvo, I took the test on your site: ") + right + "/5. " + t("Gostaria de saber sobre a turma ", "I'd like to ask about the ") + (inter ? t("intermédia.", "intermediate class.") : t("de iniciantes.", "beginner class."));
      make("a", {href: "https://wa.me/258834070156?text=" + encodeURIComponent(msg), target: "_blank", rel: "noopener noreferrer", textContent: t("Enviar no WhatsApp", "Send on WhatsApp")}, box);
      button(t("Repetir", "Try again"), () => { step = -1; show(); });
    }
  };
  onLang(show);
})();

document.querySelector(".frog")?.addEventListener("click", e => {
  e.currentTarget.animate([{translate: "0 0"}, {translate: "0 -34px", scale: "1 1.08"}, {translate: "0 0", scale: "1.08 .9"}, {translate: "0 0", scale: 1}], 650);
  if (!window.speechSynthesis) return;
  const v = new SpeechSynthesisUtterance("frog"); v.lang = "en-GB"; v.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(v);
});
