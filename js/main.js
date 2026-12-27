(function () {
  /* Coordonnées facultatives */
  const c = window.SITE || {}, list = document.querySelector("[data-contact]");
  const add = (label, text, href) => {
    if (!text) return;
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = label;
    if (href) { const a = document.createElement("a"); a.href = href; a.textContent = text; dd.append(a); }
    else dd.textContent = text;
    list.append(dt, dd);
  };
  add("Téléphone", c.phone, "tel:" + (c.phone || "").replace(/[^\d+]/g, ""));
  add("WhatsApp", c.whatsapp && "Écrire un message", "https://wa.me/" + c.whatsapp);
  add("E-mail", c.email, "mailto:" + c.email);
  add("Horaires", c.hours);

  /* Copier l'adresse */
  const copy = document.querySelector("[data-copy]"), status = document.querySelector("[data-status]");
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      status.textContent = "Adresse copiée.";
    } catch (e) {
      status.textContent = "Copie impossible ici. Sélectionnez l'adresse ci-dessus.";
    }
  });

  /* Mouvement : sans GSAP, la page reste complète avec la poule fixe. */
  if (!window.gsap || !window.ScrollTrigger || !window.FIGURES) return;
  gsap.registerPlugin(ScrollTrigger);
  const F = window.FIGURES, tiles = [...document.querySelectorAll(".figure polygon")];
  const panels = gsap.utils.toArray(".panel"), root = document.documentElement;
  const n = tiles.length, SPREAD = 0.45, ease = gsap.parseEase("power2.inOut");
  const mix = F.slice(1).map((to, i) => ({
    bg: gsap.utils.interpolate(F[i].bg, to.bg),
    tiles: to.tiles.map((t, k) => ({
      p: gsap.utils.interpolate(F[i].tiles[k].p, t.p),
      fill: gsap.utils.interpolate(F[i].tiles[k].fill, t.fill)
    }))
  }));
  const state = { t: 0 };
  const render = () => {
    const i = Math.min(Math.floor(state.t), mix.length - 1), f = state.t - i;
    root.style.setProperty("--bg", mix[i].bg(f));
    tiles.forEach((el, k) => {
      const e = ease(gsap.utils.clamp(0, 1, (f - (k / n) * SPREAD) / (1 - SPREAD)));
      el.setAttribute("points", mix[i].tiles[k].p(e).map((v) => v.toFixed(1)).join(" "));
      el.setAttribute("fill", mix[i].tiles[k].fill(e));
    });
  };

  gsap.matchMedia().add({
    motion: "(prefers-reduced-motion: no-preference)",
    reduce: "(prefers-reduced-motion: reduce)"
  }, (ctx) => {
    const { reduce } = ctx.conditions;
    const go = (instant) => {
      const sum = triggers.reduce((s, t) => s + t.progress, 0);
      const t = reduce ? Math.round(sum) : sum;
      if (reduce || instant) { gsap.killTweensOf(state); state.t = t; render(); }
      else gsap.to(state, { t, duration: 0.5, ease: "power3.out", overwrite: true, onUpdate: render });
    };
    const triggers = [];
    panels.slice(1).forEach((p) => triggers.push(ScrollTrigger.create({
      trigger: p, start: "top 90%", end: () => (window.innerWidth <= 760 ? "top 50%" : "top 35%"), onUpdate: () => go()
    })));
    const sync = () => go(true);
    ScrollTrigger.addEventListener("refresh", sync);
    ScrollTrigger.refresh();

    /* Entrée : les tuiles tombent en place, une seule fois, en haut de page. */
    if (!reduce && window.scrollY < 50) {
      gsap.from(tiles, {
        x: () => gsap.utils.random(-260, 260), y: () => gsap.utils.random(-420, -120),
        rotation: () => gsap.utils.random(-160, 160), scale: 0.5, opacity: 0,
        transformOrigin: "50% 50%", duration: 1, ease: "back.out(1.2)", stagger: 0.05
      });
    }
    return () => ScrollTrigger.removeEventListener("refresh", sync);
  });
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
