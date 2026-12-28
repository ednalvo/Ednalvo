(() => {
  const classes = location.pathname.includes("aulas");
  const en = () => document.documentElement.lang === "en";
  const t = (pt, english) => en() ? english : pt;
  const make = (tag, props, parent) => { const el = Object.assign(document.createElement(tag), props); parent.append(el); return el; };
  const dock = document.querySelector(".dock");
  if (!dock) return;

  if (!classes) {
    const more = make("button", { type: "button", className: "more", "aria-expanded": "false" }, dock);
    const label = () => {
      const isOpen = dock.classList.contains("open");
      more.textContent = isOpen ? "×" : t("Explorar a floresta ↗", "Explore the forest ↗");
      more.setAttribute("aria-label", isOpen ? t("Fechar floresta", "Close forest") : t("Explorar a floresta", "Explore the forest"));
      more.setAttribute("title", isOpen ? t("Fechar floresta", "Close forest") : t("Explorar a floresta", "Explore the forest"));
      more.setAttribute("aria-expanded", String(isOpen));
    };
    more.onclick = e => { e.stopPropagation(); dock.classList.toggle("open"); label(); };
    label();
    new MutationObserver(label).observe(document.documentElement, { attributeFilter: ["lang"] });
    document.querySelector(".hero")?.addEventListener("click", e => {
      if (!e.target.closest("a, button, .dock")) { dock.classList.add("open"); label(); }
    });
  }

  const message = () => {
    if (classes) {
      const result = document.querySelector(".test p")?.textContent.match(/^(\d)\/5\./);
      const score = result ? t(" Fiz o teste no site: ", " I took the test on your site: ") + result[1] + "/5." : "";
      return t("Olá Ednalvo, gostaria de saber mais sobre as aulas de inglês.", "Hi Ednalvo, I'd like to ask about your English classes.") + score;
    }
    const projects = document.querySelector("#projects");
    return projects && projects.getBoundingClientRect().top < innerHeight / 2 && projects.getBoundingClientRect().bottom > innerHeight / 2
      ? t("Olá António, vi os teus projectos no site e gostaria de conversar.", "Hi António, I saw your projects on your site and would like to talk.")
      : t("Olá António, vi o teu site e gostaria de conversar.", "Hi António, I saw your site and would like to talk.");
  };
  const wa = make("a", { className: "contact-chip wa", target: "_blank", rel: "noopener noreferrer", href: "#", "aria-label": "WhatsApp" }, dock);
  wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 21l1.7-5A9 9 0 1 1 8 19.3Z"/><path d="M9 8.5c.8 2 2 3.2 4.3 4.1l1.2-1.2 2.2 1.1-.2 2c-.2.7-1.1 1-2 .8-4.3-1.1-7.5-4.4-8.3-7.3-.2-.9.2-1.7.9-1.9l1.9-.1.9 2.1Z"/></svg><span>WhatsApp</span>';
  const link = () => "https://wa.me/258834070156?text=" + encodeURIComponent(message());
  wa.href = link();
  ["pointerdown", "focus", "click"].forEach(n => wa.addEventListener(n, () => { wa.href = link(); }));

  // The bird replaces the Telegram shortcut and becomes a quiet, visual sound switch.
  const bird = make("button", { type: "button", className: "contact-chip bird-sound", "aria-label": t("Ligar som da floresta", "Turn forest sound on"), title: t("Som da floresta", "Forest sound") }, dock);
  bird.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><path d="M3 20.6c4.7-.5 7.1-3.4 9.2-7.8 1.2-2.5 3.3-4.1 6.1-4.1 2.1 0 3.8.9 5.1 2.4l5.6-1.7-2.8 4.1c.6 1.4.7 2.8.2 4.2-.9 2.7-3.4 4.5-6.4 4.5h-5.2c-2.6 0-4.8 1-6.8 2.7l.9-4.1c-1.7.2-3.6.1-5.9-.2Zm15.1-9.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"/><path class="sound-mark" d="M21.5 24.5c2.5-.9 4.1-2.8 4.8-5.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const syncBird = () => {
    let on = true;
    try { on = localStorage.getItem("ednalvo_sound3") !== "off"; } catch (e) {}
    bird.classList.toggle("sound-off", !on);
    bird.setAttribute("aria-pressed", String(on));
    bird.setAttribute("aria-label", on ? t("Desligar som da floresta", "Turn forest sound off") : t("Ligar som da floresta", "Turn forest sound on"));
    bird.title = on ? t("Som ligado", "Sound on") : t("Som desligado", "Sound off");
  };
  bird.addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("ednalvo:toggle-sound"));
  });
  // The sound engine broadcasts its actual state after each toggle, regardless
  // of whether the change came from this bird or the forest's control bar.
  document.addEventListener("ednalvo:sound-state", syncBird);
  window.addEventListener("storage", syncBird);
  new MutationObserver(syncBird).observe(document.documentElement, { attributeFilter: ["lang"] });
  syncBird();
})();
