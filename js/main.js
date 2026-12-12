/* =========================================================
   BUCHA: interações
   ========================================================= */
(function () {
  "use strict";

  const I18N = window.BUCHA_I18N;
  const MENU = window.BUCHA_MENU;
  const LOREM = window.BUCHA_LOREM;
  const SUPPORTED = ["pt", "en"];
  const STORAGE_KEY = "bucha-lang";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Horário (0 = domingo). [abre, fecha] em horas; fecho 24 = meia-noite
  const HOURS = {
    0: [10, 24], 1: [11, 23], 2: [11, 23], 3: [11, 23],
    4: [11, 23], 5: [11, 23], 6: [10, 24]
  };

  let lang = detectLanguage();
  let currentCat = "burek";

  /* ---------- Idioma ---------- */
  function detectLanguage() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) return saved;
    const prefs = navigator.languages || [navigator.language || "pt"];
    for (const l of prefs) {
      const code = String(l).slice(0, 2).toLowerCase();
      if (code === "pt") return "pt";
      if (code === "en") return "en";
    }
    return "en"; // outros idiomas: inglês
  }

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) ?? I18N.pt[key] ?? key;
  }

  function applyLanguage(next, persist) {
    lang = next;
    if (persist) localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll(".lang__btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.lang === lang);
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
    });

    renderMarquee();
    renderMenu(false);
    updateOpenStatus();
  }

  document.querySelectorAll(".lang__btn").forEach((btn) =>
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang, true))
  );

  /* =========================================================
     Ilustração do burek: rolo comprido e fino de massa folhada,
     tostado, com bolhas, e corte em espiral a mostrar o recheio.
     ========================================================= */
  // Gerador pseudo-aleatório com semente (a textura fica sempre igual)
  function rng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let uid = 0;
  const f1 = (n) => n.toFixed(1);

  const CHEESE = "url(#gCheese)";

  // Pingos de queijo derretido a escorrer a partir do corte (no sentido -x)
  function cheeseDrips(cx, h, R) {
    let s = "";
    [-0.28, 0.02, 0.3].forEach((k) => {
      const y = k * h + (R() - 0.5) * 6;
      const len = 14 + R() * 30;
      const w = 9 + R() * 6;
      s += `
        <path d="M${f1(cx)} ${f1(y)} L${f1(cx - len)} ${f1(y + (R() - 0.5) * 4)}" stroke="#F6E2A6" stroke-width="${f1(w + 2)}" stroke-linecap="round"/>
        <path d="M${f1(cx)} ${f1(y)} L${f1(cx - len)} ${f1(y + (R() - 0.5) * 4)}" stroke="#FFF7DC" stroke-width="${f1(w)}" stroke-linecap="round"/>
        <circle cx="${f1(cx - len * 0.4)}" cy="${f1(y - w * 0.18)}" r="${f1(w * 0.18)}" fill="#fff" opacity=".8"/>`;
    });
    return s;
  }

  // Face do corte: espiral de massa folhada com recheio entre as voltas
  function cutFace(cx, h, fill, cheese, R) {
    const rx = h * 0.2, ry = h / 2;
    const turns = cheese ? 2.3 : 3.2, steps = 90;
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const a = k * turns * Math.PI * 2;
      d += (i ? "L" : "M") + f1(cx + rx * 0.8 * k * Math.cos(a)) + " " + f1(ry * 0.82 * k * Math.sin(a));
    }
    // Queijo a sair ligeiramente para fora do corte (borda irregular)
    let blob = "";
    if (cheese) {
      const n = 14;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = 0.98 + R() * 0.14;
        blob += (i ? "L" : "M") + f1(cx + rx * r * Math.cos(a)) + " " + f1(ry * r * Math.sin(a));
      }
      blob = `<path d="${blob}Z" fill="#F7E3A8" stroke="#E9CB7C" stroke-width="1" stroke-linejoin="round"/>`;
    }
    return `
      <ellipse cx="${cx}" cy="0" rx="${rx}" ry="${ry}" fill="#9A5520"/>
      ${blob}
      <ellipse cx="${cx}" cy="0" rx="${f1(rx * 0.9)}" ry="${f1(ry * 0.9)}" fill="${cheese ? CHEESE : fill}"/>
      <path d="${d}" fill="none" stroke="#E2AE5E" stroke-width="${cheese ? 1.5 : 2.2}" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#A8692A" stroke-width=".7" opacity=".6" transform="translate(.8 1)"/>
      ${cheese ? `<ellipse cx="${f1(cx - rx * 0.25)}" cy="${f1(-ry * 0.3)}" rx="${f1(rx * 0.22)}" ry="${f1(ry * 0.14)}" fill="#fff" opacity=".75"/>` : ""}
      ${cheese ? cheeseDrips(cx, h, R) : ""}`;
  }

  // Um pedaço de burek, deitado no eixo x (0 a len), centrado em y=0.
  // left/right: "round" (ponta fechada) ou "cut" (cortado, mostra o recheio)
  function burekPiece({ len, h, left = "round", right = "round", fill = "#F3E7C2", cheese = false, seed = 1 }) {
    const R = rng(seed);
    const cap = h * 0.42;
    const xs = left === "round" ? cap : 0;
    const xe = right === "round" ? len - cap : len;
    const n = Math.max(2, Math.round((xe - xs) / 26));
    const jitter = () => (R() - 0.5) * h * 0.06;

    const top = [], bot = [];
    for (let i = 0; i <= n; i++) {
      const x = xs + ((xe - xs) * i) / n;
      top.push([x, -h / 2 + jitter()]);
      bot.push([x, h / 2 + jitter()]);
    }
    let d = `M${f1(top[0][0])} ${f1(top[0][1])}`;
    top.slice(1).forEach(([x, y]) => (d += ` L${f1(x)} ${f1(y)}`));
    d += right === "round"
      ? ` C${f1(xe + cap * 1.25)} ${f1(-h / 2)} ${f1(xe + cap * 1.25)} ${f1(h / 2)} ${f1(bot[n][0])} ${f1(bot[n][1])}`
      : ` L${f1(bot[n][0])} ${f1(bot[n][1])}`;
    bot.slice(0, n).reverse().forEach(([x, y]) => (d += ` L${f1(x)} ${f1(y)}`));
    d += left === "round"
      ? ` C${f1(xs - cap * 1.25)} ${f1(h / 2)} ${f1(xs - cap * 1.25)} ${f1(-h / 2)} ${f1(top[0][0])} ${f1(top[0][1])} Z`
      : " Z";

    // Textura: folhas de massa ao comprido, bolhas claras e pontos tostados
    let tex = "";
    for (let j = 0; j < 5; j++) {
      const y0 = -h * 0.32 + j * h * 0.16;
      let p = `M${f1(xs - cap * 0.5)} ${f1(y0)}`;
      for (let x = xs; x <= xe + cap * 0.5; x += 40) p += ` Q${f1(x + 20)} ${f1(y0 + (R() - 0.5) * h * 0.12)} ${f1(x + 40)} ${f1(y0)}`;
      tex += `<path d="${p}" fill="none" stroke="#F8DA98" stroke-width="1.4" opacity="${j % 2 ? 0.35 : 0.18}"/>`;
    }
    // Bolhas e lascas de massa: alongadas no sentido do rolo, mais claras no topo
    const blisters = Math.round(len / 11);
    for (let i = 0; i < blisters; i++) {
      const x = R() * len, y = (R() - 0.62) * h * 0.8;
      const rx = 5 + R() * 14, ry = 1.5 + R() * 3.5;
      tex += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#FBDF9E" opacity="${f1(0.25 + R() * 0.35)}" transform="rotate(${f1((R() - 0.5) * 16)} ${f1(x)} ${f1(y)})"/>`;
    }
    // Zonas mais tostadas, suaves
    for (let i = 0; i < len / 45; i++) {
      const x = R() * len, y = (R() - 0.5) * h * 0.6;
      tex += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(14 + R() * 22)}" ry="${f1(6 + R() * 8)}" fill="#7A3D0E" opacity="${f1(0.1 + R() * 0.12)}"/>`;
    }
    for (let i = 0; i < len / 26; i++) {
      const x = R() * len, y = (R() - 0.6) * h * 0.7;
      tex += `<path d="M${f1(x)} ${f1(y)} q${f1(8 + R() * 10)} ${f1(-2 - R() * 3)} ${f1(18 + R() * 16)} ${f1((R() - 0.5) * 3)}" fill="none" stroke="#FFF2CC" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>`;
    }
    // Brilho da massa
    tex += `<rect x="${-cap}" y="${f1(-h * 0.17)}" width="${len + cap * 2}" height="${f1(h * 0.07)}" fill="#FFF0C8" opacity=".22"/>`;

    const id = `bk${++uid}`;
    return `
      <g>
        <clipPath id="${id}"><path d="${d}"/></clipPath>
        <path d="${d}" fill="url(#gBurek)"/>
        <g clip-path="url(#${id})">${tex}
          <rect x="${-cap}" y="${f1(-h / 2)}" width="${len + cap * 2}" height="${f1(h * 0.14)}" fill="#3E1C05" opacity=".25"/>
        </g>
        <path d="${d}" fill="none" stroke="#4A2207" stroke-width="1.2" opacity=".5"/>
        ${left === "cut" ? cutFace(0, h, fill, cheese, R) : ""}
        ${right === "cut" ? cutFace(len, h, fill, cheese, R) : ""}
      </g>`;
  }

  // Cartão do menu: burek deitado com a ponta cortada
  function longBurekSVG(fill, seed, cheese) {
    return `
      <svg viewBox="0 0 600 200" aria-hidden="true">
        <ellipse cx="300" cy="150" rx="250" ry="12" fill="rgba(0,0,0,.45)"/>
        <g transform="translate(30 100)">${burekPiece({ len: 545, h: 92, left: "round", right: "cut", fill, cheese, seed })}</g>
      </svg>`;
  }

  /* ---------- Cena: burek no embrulho de papel (hero + exploded view) ----------
     Peças: metade de cima, metade de baixo, manga de cartão kraft e papel branco.
     Cada peça tem a posição "montada" (p = 0) e "explodida" (p = 1).        */
  const AXIS = 330, H = 90, SPLIT = 400;
  const PIECES = {
    upper: { dx: -70, dy: -55, rot: -8, cx: AXIS, cy: 250 },
    lower: { dx: 0, dy: 55, rot: 4, cx: AXIS, cy: 570 },
    kraft: { dx: 215, dy: -175, rot: 12, cx: AXIS, cy: 490 },
    paper: { dx: 215, dy: 50, rot: 9, cx: AXIS, cy: 615 }
  };

  // side "right": linha à esquerda e texto à direita; "left": o contrário
  function label(x, y, num, key, side = "right") {
    const s = side === "right" ? 1 : -1;
    return `
      <g class="scene__label" opacity="0">
        <path d="M${x - 46 * s} ${y} H${x - 15 * s}" stroke="#D6FF4F" stroke-width="2" stroke-dasharray="4 4"/>
        <circle cx="${x}" cy="${y}" r="13" fill="#D6FF4F"/>
        <text x="${x}" y="${y + 4}" text-anchor="middle" class="scene__num">${num}</text>
        <text x="${x + 22 * s}" y="${y + 5}" text-anchor="${s > 0 ? "start" : "end"}" class="scene__txt" data-i18n="${key}"></text>
      </g>`;
  }

  function buildScene(svg, withLabels) {
    if (!svg) return null;
    const doodles = `
      <g fill="none" stroke="#5E3E1E" stroke-width="1.6" opacity=".55" stroke-linecap="round">
        <circle cx="${AXIS - 24}" cy="410" r="9"/><path d="M${AXIS + 8} 405 q8 -10 16 0 t16 0"/>
        <path d="M${AXIS - 34} 450 l10 -12 l10 12 z"/><circle cx="${AXIS + 22}" cy="455" r="5"/>
        <path d="M${AXIS - 30} 500 q12 8 24 0 t24 0 t24 0"/><path d="M${AXIS - 10} 535 l6 6 l10 -12"/>
        <circle cx="${AXIS + 26}" cy="540" r="10"/><path d="M${AXIS - 36} 565 h22"/>
      </g>`;

    svg.innerHTML = `
      <g class="scene__tilt" transform="rotate(-7 350 420)">
        <ellipse class="scene__shadow" cx="${AXIS}" cy="772" rx="120" ry="12" fill="rgba(0,0,0,.35)"/>

        <g data-piece="lower">
          <g transform="translate(${AXIS} 740) rotate(-90)">
            ${burekPiece({ len: 740 - SPLIT, h: H, left: "round", right: "cut", cheese: true, seed: 7 })}
          </g>
          ${withLabels ? label(AXIS + 80, SPLIT + 10, "02", "explode.l2") : ""}
        </g>

        <g class="scene__strings"></g>

        <g data-piece="upper">
          <g transform="translate(${AXIS} ${SPLIT}) rotate(-90)">
            ${burekPiece({ len: SPLIT - 90, h: H, left: "cut", right: "round", cheese: true, seed: 3 })}
          </g>
          ${withLabels ? label(AXIS - 80, 200, "01", "explode.l1", "left") : ""}
        </g>

        <g data-piece="kraft">
          <path d="M${AXIS - 52} 384 L${AXIS - 20} 378 L${AXIS + 14} 386 L${AXIS + 52} 376 L${AXIS + 56} 600 L${AXIS - 56} 600 Z" fill="url(#gKraft)"/>
          ${doodles}
          ${withLabels ? label(AXIS - 10, 345, "03", "explode.l3") : ""}
        </g>

        <g data-piece="paper">
          <path d="M${AXIS - 62} 486 L${AXIS - 34} 470 L${AXIS - 6} 488 L${AXIS + 24} 466 L${AXIS + 62} 482 L${AXIS + 66} 762 L${AXIS - 66} 762 Z" fill="url(#gPaper)"/>
          <path d="M${AXIS - 40} 500 L${AXIS - 44} 750 M${AXIS + 30} 494 L${AXIS + 36} 752" stroke="#D2CDC2" stroke-width="2" opacity=".8"/>
          <text x="0" y="0" transform="translate(${AXIS + 12} 680) rotate(-90)" class="scene__brand">BUCHA</text>
        </g>
      </g>`;

    const nodes = {};
    svg.querySelectorAll("[data-piece]").forEach((g) => (nodes[g.dataset.piece] = g));
    const labels = svg.querySelectorAll(".scene__label");
    const shadow = svg.querySelector(".scene__shadow");
    const strings = svg.querySelector(".scene__strings");

    // Posição de um ponto da cena depois de aplicar o movimento da peça
    function movePoint(c, x, y, p) {
      const a = (c.rot * p * Math.PI) / 180;
      const cos = Math.cos(a), sin = Math.sin(a);
      return [
        c.cx + (x - c.cx) * cos - (y - c.cy) * sin + c.dx * p,
        c.cy + (x - c.cx) * sin + (y - c.cy) * cos + c.dy * p
      ];
    }

    // Fios de queijo esticados entre as duas metades: mais finos quanto mais afastadas
    const STRANDS = [
      { o: -0.27, sag: -14, w: 9 },
      { o: -0.05, sag: 10, w: 13 },
      { o: 0.2, sag: -6, w: 10 },
      { o: 0.33, sag: 16, w: 6 }
    ];
    function renderStrings(p) {
      if (p < 0.01) { strings.innerHTML = ""; return; }
      let s = "";
      STRANDS.forEach((st) => {
        const x = AXIS + st.o * H;
        const [ux, uy] = movePoint(PIECES.upper, x, SPLIT + 4, p);
        const [lx, ly] = movePoint(PIECES.lower, x, SPLIT - 4, p);
        const dist = Math.hypot(ux - lx, uy - ly);
        const w = Math.max(5, st.w + 3 - dist * 0.04);
        const mx = (ux + lx) / 2 + st.sag * p, my = (uy + ly) / 2;
        // Gota a meio do fio quando está esticado
        const drop = dist > 60 ? `<ellipse cx="${f1(mx + st.sag * 0.2)}" cy="${f1(my + 6)}" rx="${f1(w * 0.75)}" ry="${f1(w * 1.2)}" fill="#FFF3CF"/>` : "";
        s += `
          <path d="M${f1(ux)} ${f1(uy)} Q${f1(mx)} ${f1(my)} ${f1(lx)} ${f1(ly)}" fill="none" stroke="#EED492" stroke-width="${f1(w + 2)}" stroke-linecap="round"/>
          <path d="M${f1(ux)} ${f1(uy)} Q${f1(mx)} ${f1(my)} ${f1(lx)} ${f1(ly)}" fill="none" stroke="#FFF6D6" stroke-width="${f1(w)}" stroke-linecap="round"/>
          ${drop}`;
      });
      strings.innerHTML = s;
    }

    return function render(p) {
      renderStrings(p);
      for (const key in PIECES) {
        const c = PIECES[key];
        nodes[key].setAttribute(
          "transform",
          `translate(${f1(c.dx * p)} ${f1(c.dy * p)}) rotate(${(c.rot * p).toFixed(2)} ${c.cx} ${c.cy})`
        );
      }
      const lo = Math.min(Math.max((p - 0.55) / 0.4, 0), 1);
      labels.forEach((l) => l.setAttribute("opacity", lo.toFixed(3)));
      shadow.setAttribute("rx", f1(120 + 200 * p));
    };
  }

  const renderHero = buildScene(document.getElementById("heroScene"), false);
  if (renderHero) renderHero(0);
  const renderExplode = buildScene(document.getElementById("explodeScene"), true);

  /* ---------- Marquee ---------- */
  function renderMarquee() {
    const track = document.querySelector("[data-i18n-marquee]");
    if (!track) return;
    const one = t("marquee").map((w) => `<span class="marquee__item">${w}</span>`).join("");
    track.innerHTML = one.repeat(6); // repetido para loop contínuo
  }

  /* ---------- Menu ---------- */
  const grid = document.getElementById("menuGrid");
  const intro = document.querySelector(".menu__intro");

  function drinkSVG(color) {
    return `
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <path d="M62 40 h76 l-10 130 a10 10 0 0 1 -10 9 h-36 a10 10 0 0 1 -10 -9 z" fill="none" stroke="#F6F4EE" stroke-width="5" stroke-linejoin="round"/>
        <path d="M68 80 h64 l-7 88 a6 6 0 0 1 -6 5 h-38 a6 6 0 0 1 -6 -5 z" fill="${color}"/>
        <path d="M112 40 l14 -24 h18" fill="none" stroke="#D6FF4F" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="88" cy="110" r="4" fill="#fff" opacity=".5"/><circle cx="104" cy="135" r="3" fill="#fff" opacity=".4"/>
      </svg>`;
  }

  const fmt = () =>
    new Intl.NumberFormat(lang === "pt" ? "pt-PT" : "en-IE", { style: "currency", currency: "EUR" });

  function renderMenu(animate) {
    if (!grid) return;
    const f = fmt();
    const isBurek = currentCat === "burek";
    grid.innerHTML = MENU[currentCat]
      .map((item, i) => {
        const name = (item[lang] || item.pt).name;
        const art = isBurek ? longBurekSVG(item.fill, 11 + i * 7, item.cheese) : drinkSVG(item.drink);
        const anim = animate ? `animation-delay:${i * 70}ms` : "animation:none";
        return `
          <article class="dish ${isBurek ? "dish--burek" : "dish--drink"}" style="${anim}">
            <div class="dish__img">${art}</div>
            <div class="dish__body">
              <div class="dish__top">
                <h3 class="dish__name">${name}</h3>
                <span class="dish__price">${f.format(item.price)}</span>
              </div>
              <p class="dish__desc">${LOREM}</p>
            </div>
          </article>`;
      })
      .join("");
    if (intro) intro.textContent = t(isBurek ? "menu.intro" : "menu.introDrinks");
  }

  document.querySelectorAll(".tab").forEach((tab) =>
    tab.addEventListener("click", () => {
      if (tab.dataset.cat === currentCat) return;
      currentCat = tab.dataset.cat;
      document.querySelectorAll(".tab").forEach((x) => {
        x.classList.toggle("is-active", x === tab);
        x.setAttribute("aria-selected", x === tab);
      });
      renderMenu(true);
    })
  );

  /* ---------- Exploded view (progresso do scroll em --p, 0 a 1) ---------- */
  // O scroll define o alvo; a cena aproxima-se suavemente a cada frame (sem saltos)
  const explode = document.getElementById("explode");
  let target = 0, current = 0, animating = false;

  function explodeTarget() {
    const r = explode.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const raw = Math.min(Math.max(-r.top / total, 0), 1);
    const p = Math.min(Math.max((raw - 0.02) / 0.78, 0), 1);
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // easeInOutCubic
  }

  function tick() {
    current += (target - current) * 0.14;
    if (Math.abs(target - current) < 0.0004) current = target;
    renderExplode(current);
    if (current !== target) requestAnimationFrame(tick);
    else animating = false;
  }

  function updateExplode() {
    if (!explode || !renderExplode) return;
    if (reducedMotion) { renderExplode(1); return; }
    target = explodeTarget();
    if (!animating && target !== current) {
      animating = true;
      requestAnimationFrame(tick);
    }
  }

  /* ---------- Estado aberto/fechado (hora de Lisboa) ---------- */
  function updateOpenStatus() {
    const el = document.getElementById("openStatus");
    if (!el) return;
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Lisbon", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type).value;
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    const now = Number(get("hour")) % 24 + Number(get("minute")) / 60;
    const [open, close] = HOURS[day];
    const isOpen = now >= open && now < close;
    el.textContent = t(isOpen ? "loc.open" : "loc.closed");
    el.classList.toggle("is-open", isOpen);
  }
  setInterval(updateOpenStatus, 60_000);

  /* ---------- Header / menu mobile ---------- */
  const header = document.querySelector(".header");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle("is-scrolled", window.scrollY > 20);
      updateExplode();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  function setNav(open) {
    burger.setAttribute("aria-expanded", open);
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  }
  burger.addEventListener("click", () => setNav(burger.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));

  /* ---------- Reveal ao fazer scroll ---------- */
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    io.observe(el);
  });

  /* ---------- Init ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
  applyLanguage(lang, false);
  onScroll();
})();
