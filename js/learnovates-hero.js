/* Learnovates homepage hero: opening film, ambient particles and pointer parallax.
   The finished hero is plain HTML/CSS, so it stays complete if this file or GSAP never loads. */
(function () {
  const hero = document.querySelector("[data-learnovates-hero]");
  if (!hero) return;

  const find = selector => hero.querySelector(selector);
  const findAll = selector => Array.from(hero.querySelectorAll(selector));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const small = window.matchMedia("(max-width: 767px)");
  const gsap = window.gsap;

  /* ---------- Particles (one canvas for ambience, sparks and the book dissolving) ---------- */
  const particles = (function () {
    const canvas = find("[data-hero-particles]");
    const context = canvas.getContext("2d");
    const colours = ["212,172,85", "212,172,85", "73,48,207", "232,196,110"];
    let ambient = [];
    let sparks = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let visible = true;
    const random = (min, max) => min + Math.random() * (max - min);

    function resize() {
      const box = hero.getBoundingClientRect();
      if (Math.abs(box.width - width) < 1 && Math.abs(box.height - height) < 1) return;
      width = canvas.width = Math.round(box.width);
      height = canvas.height = Math.round(box.height);
      ambient = Array.from({ length: small.matches ? 18 : 48 }, () => ({
        x: random(0, width), y: random(0, height), r: random(1, 2.8), vy: random(5, 16),
        phase: random(0, 6.3), alpha: random(.25, .65), colour: colours[Math.floor(random(0, 4))]
      }));
    }

    function dot(x, y, r, colour, alpha) {
      context.globalAlpha = alpha;
      context.fillStyle = `rgb(${colour})`;
      context.beginPath();
      context.arc(x, y, r, 0, 6.2832);
      context.fill();
    }

    function tick(now) {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      context.clearRect(0, 0, width, height);
      ambient.forEach(p => {
        p.y -= p.vy * dt;
        if (p.y < -5) { p.y = height + 5; p.x = random(0, width); }
        dot(p.x + Math.sin(now / 2600 + p.phase) * 14, p.y, p.r, p.colour, p.alpha * (.7 + .3 * Math.sin(now / 900 + p.phase)));
      });
      sparks = sparks.filter(p => (p.life -= dt) > 0);
      sparks.forEach(p => {
        p.vx *= 1 - 1.1 * dt;
        p.vy = p.vy * (1 - .9 * dt) - 26 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const age = p.life / p.full;
        dot(p.x, p.y, p.r * (.4 + .6 * age), p.colour, Math.min(1, age * 1.7));
      });
      frame = requestAnimationFrame(tick);
    }

    function update() {
      const run = visible && !document.hidden && !reduced.matches;
      if (run && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      if (!run && frame) { cancelAnimationFrame(frame); frame = 0; context.clearRect(0, 0, width, height); }
    }

    function emit(count, area, speed, life) {
      const total = small.matches ? Math.round(count * .4) : count;
      for (let i = 0; i < total; i += 1) {
        const full = random(life * .6, life * 1.2);
        sparks.push({
          x: area.x + random(-.5, .5) * area.width, y: area.y + random(-.5, .5) * area.height,
          vx: random(-1, 1) * speed.x, vy: random(speed.up, speed.down), r: random(1.1, 3.4),
          life: full, full, colour: colours[Math.floor(random(0, 4))]
        });
      }
    }

    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(hero);
    if ("IntersectionObserver" in window) new IntersectionObserver(entries => { visible = entries[entries.length - 1].isIntersecting; update(); }).observe(hero);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener?.("change", update);
    update();
    return { emit };
  })();

  /* ---------- Pointer parallax ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let queued = false;
    let point = null;
    hero.addEventListener("pointermove", event => {
      point = event;
      if (queued || reduced.matches) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        hero.style.setProperty("--lh-x", (point.clientX / window.innerWidth - .5).toFixed(3));
        hero.style.setProperty("--lh-y", (point.clientY / window.innerHeight - .5).toFixed(3));
      });
    }, { passive: true });
  }

  /* ---------- Should the film play? ---------- */
  if (!hero.classList.contains("is-preparing") || !gsap || window.scrollY > 40) {
    hero.classList.remove("is-preparing");
    return;
  }
  try { sessionStorage.setItem("learnovatesIntroSeen", "1"); } catch (error) { /* Storage can be blocked; the film still plays. */ }

  const content = find("[data-hero-content]");
  const stage = find("[data-hero-stage]");
  const identity = find("[data-hero-identity]");
  const brand = find("[data-hero-brand]");
  const title = find("[data-hero-title]");
  const introbar = find("[data-hero-introbar]");
  const journey = find("[data-hero-journey]");
  const closing = find("[data-hero-closing]");
  const steps = findAll(".learnovates-hero-step");
  const original = { brand: brand.innerHTML, title: title.innerHTML };
  let timeline = null;
  let finished = false;

  function buildBook() {
    const half = front => `
      <div class="learnovates-hero-half" data-half="${front ? "front" : "back"}">
        <span class="learnovates-hero-board" data-z="${front ? 1 : -1}"></span>
        ${front ? `<span class="learnovates-hero-cover" data-z="1.04"><svg viewBox="0 0 300 408" aria-hidden="true">
          <defs>
            <linearGradient id="lh-foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e6b5"/><stop offset=".35" stop-color="#D4AC55"/><stop offset=".6" stop-color="#fbeec6"/><stop offset="1" stop-color="#b98d35"/></linearGradient>
            <radialGradient id="lh-emboss"><stop offset="0" stop-color="#fff" stop-opacity=".17"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
          </defs>
          <path d="M22 0v408" stroke="#120750" stroke-opacity=".55" stroke-width="3"/><path d="M26 0v408" stroke="#fff" stroke-opacity=".14" stroke-width="2"/>
          <circle cx="160" cy="204" r="150" fill="url(#lh-emboss)"/>
          <g fill="none" stroke="url(#lh-foil)">
            <rect x="40" y="18" width="242" height="372" rx="4" stroke-width="4"/><rect x="49" y="27" width="224" height="354" rx="2" stroke-width="1.3"/>
            <path d="M49 67q40 0 40-40M273 67q-40 0-40-40M49 341q40 0 40 40M273 341q-40 0-40 40" stroke-width="1.8"/>
            <path d="M49 55q28 0 28-28M273 55q-28 0-28-28M49 353q28 0 28 28M273 353q-28 0-28 28" stroke-width="1"/>
            <path d="M103 262h44M175 262h44" stroke-width="1.6"/><path d="M161 255l7 7-7 7-7-7z" stroke-width="1.6"/>
            <path d="M161 88l44 18-44 18-44-18zM137 115v18c12 11 36 11 48 0v-18M205 106v26" stroke-width="2.6" stroke-linejoin="round"/>
          </g>
          <g font-family="Manrope,sans-serif" font-weight="800" text-anchor="middle" fill="url(#lh-foil)"><text x="161" y="192" font-size="35" letter-spacing="4">YOUR</text><text x="161" y="235" font-size="39" letter-spacing="1.5">FUTURE</text></g>
        </svg></span>` : ""}
        <span class="learnovates-hero-spine"></span>
        <span class="learnovates-hero-edge learnovates-hero-edge-side"></span>
        <span class="learnovates-hero-edge learnovates-hero-edge-top"></span>
        <span class="learnovates-hero-edge learnovates-hero-edge-foot"></span>
        <span class="learnovates-hero-sheet"></span>
      </div>`;
    const rays = [-34, -21, -9, 4, 15, 28].map((angle, i) => `<path d="M-5 0L${i % 2 ? -30 : -19} -330H${i % 2 ? 30 : 19}L5 0z" transform="translate(200 330) rotate(${angle})" fill="url(#lh-ray)"/>`).join("");
    stage.innerHTML = `
      <div class="learnovates-hero-shadow"></div>
      <div class="learnovates-hero-scene"><div class="learnovates-hero-book">
        ${half(false)}${'<div class="learnovates-hero-leaf"><span></span><span></span></div>'.repeat(small.matches ? 4 : 7)}${half(true)}
      </div></div>
      <div class="learnovates-hero-rays"><svg viewBox="0 0 400 330" aria-hidden="true"><defs><linearGradient id="lh-ray" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-330"><stop offset="0" stop-color="#D4AC55" stop-opacity=".62"/><stop offset="1" stop-color="#D4AC55" stop-opacity="0"/></linearGradient></defs>${rays}</svg></div>
      <div class="learnovates-hero-light"></div>`;
  }

  function splitWords(node) {
    Array.from(node.childNodes).forEach(child => {
      if (child.nodeType === Node.ELEMENT_NODE) { splitWords(child); return; }
      const pieces = child.textContent.split(/(\s+)/).map(piece => {
        if (!piece.trim()) return document.createTextNode(piece ? " " : "");
        const word = document.createElement("span");
        word.className = "learnovates-hero-word";
        word.textContent = piece;
        return word;
      });
      child.replaceWith(...pieces);
    });
  }

  function finish(quick) {
    if (finished) return;
    finished = true;
    timeline?.kill();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    gsap.set([content, introbar, ...introbar.children, ...content.querySelectorAll("*")], { clearProps: "all" });
    // The page sets no inline styles here itself, so drop everything the film left behind.
    [content, introbar, ...introbar.children, ...content.querySelectorAll("*")].forEach(node => node.removeAttribute("style"));
    brand.innerHTML = original.brand;
    title.innerHTML = original.title;
    brand.classList.remove("is-split");
    const hadFocus = introbar.contains(document.activeElement);
    hero.classList.remove("is-intro", "is-preparing");
    stage.replaceChildren();
    if (hadFocus) find(".learnovates-hero-button-primary").focus({ preventScroll: true });
    if (quick) gsap.fromTo(content, { opacity: 0 }, { opacity: 1, duration: .45, clearProps: "opacity" });
  }

  let startWidth = window.innerWidth;
  function onScroll() { if (window.scrollY > 40) finish(false); }
  function onResize() { if (window.innerWidth !== startWidth) finish(false); }

  function play() {
    if (finished) return;
    startWidth = window.innerWidth;
    buildBook();
    splitWords(title);
    brand.innerHTML = Array.from(original.brand).map(letter => `<span>${letter}</span>`).join("");
    brand.classList.add("is-split");
    hero.classList.remove("is-preparing");
    hero.classList.add("is-intro");

    /* Measurements, all relative to the top of the hero. */
    const top = hero.getBoundingClientRect().top;
    const middle = hero.clientWidth / 2;
    const screen = Math.max(420, window.innerHeight - (top + window.scrollY));
    const room = screen - (small.matches ? 74 : 70);
    introbar.style.top = screen - 66 + "px";
    stage.style.height = screen + "px";
    const boxOf = node => {
      const box = node.getBoundingClientRect();
      return { top: box.top - top, bottom: box.bottom - top, height: box.height, width: box.width, x: box.left + box.width / 2 };
    };

    /* Book geometry */
    const bookWidth = Math.min(room * .4, hero.clientWidth * .36, 300);
    const bookHeight = bookWidth * 1.36;
    const thick = bookWidth * .085;
    const gutter = room * .69;
    stage.style.setProperty("--w", bookWidth + "px");
    stage.style.setProperty("--h", bookHeight + "px");
    stage.style.setProperty("--t", thick + "px");
    const scene = find(".learnovates-hero-scene");
    const book = find(".learnovates-hero-book");
    const shadow = find(".learnovates-hero-shadow");
    const light = find(".learnovates-hero-light");
    const rays = find(".learnovates-hero-rays");
    const front = find('[data-half="front"]');
    const leaves = findAll(".learnovates-hero-leaf");
    [front, find('[data-half="back"]')].forEach((half, isBack) => {
      const sign = isBack ? -1 : 1;
      const part = name => half.querySelector(name);
      half.querySelectorAll("[data-z]").forEach(node => { node.style.transform = `translateZ(${Number(node.dataset.z) * thick}px)`; });
      part(".learnovates-hero-edge-side").style.transform = `rotateY(${90 * sign}deg)`;
      part(".learnovates-hero-edge-top").style.transform = `rotateX(${90 * sign}deg)`;
      part(".learnovates-hero-edge-foot").style.transform = `rotateX(${-90 * sign}deg)`;
      part(".learnovates-hero-spine").style.transform = `rotateY(${-90 * sign}deg)`;
    });
    gsap.set(scene, { top: room * .5 });
    gsap.set(shadow, { left: middle - bookWidth, top: room * .5 + bookHeight * .52, width: bookWidth * 2, height: bookWidth * .34 });
    gsap.set(light, { left: middle - bookWidth * .8, top: gutter - bookWidth * .5, width: bookWidth * 1.6, height: bookWidth * 1, scale: .2, opacity: 0 });
    gsap.set(rays, { left: middle - bookWidth * 1.15, top: gutter - bookWidth * 1.9, width: bookWidth * 2.3, height: bookWidth * 1.9, scaleY: .1, opacity: 0 });

    /* Brand geometry: it lives in its final place and is lifted to centre stage. */
    const brandBox = boxOf(brand);
    const identityBox = boxOf(identity);
    const zoom = Math.min(1.75, (hero.clientWidth * .9) / brandBox.width);
    const identityMiddle = identityBox.top + identityBox.height / 2;
    const liftHigh = room * .3 - identityMiddle;
    const liftCentre = room * .48 - identityMiddle;
    const brandMiddle = identityMiddle + (brandBox.top + brandBox.height / 2 - identityMiddle) * zoom + liftHigh;
    const depth = (gutter - brandMiddle) / zoom; // Distance from the letters down to the gutter.
    const letters = Array.from(brand.children);
    const partner = find("[data-hero-partner]");
    const experts = find("[data-hero-experts]");
    const underline = find("[data-hero-underline]");
    const support = Array.from(find("[data-hero-support]").children);

    /* Camera stops: the finished page is panned past the viewport, so nothing is duplicated. */
    const journeyBox = boxOf(journey);
    const closingBox = boxOf(closing);
    const journeyTop = Math.min(0, Math.max(14, (room - journeyBox.height) / 2) - journeyBox.top);
    const stepStops = steps.map(step => Math.min(journeyTop, room - 14 - boxOf(step).bottom));
    const closingTop = Math.min(0, (room - closingBox.height) / 2 - closingBox.top);
    const vertical = small.matches;

    /* Opening state */
    gsap.set(identity, { y: liftHigh, scale: zoom });
    gsap.set(brand, { clipPath: `inset(-900px -900px ${brandBox.height / 2 - depth}px -900px)` });
    gsap.set([partner, experts, title, ...support, journey, closing], { autoAlpha: 0 });
    gsap.set(underline, { scaleX: 0 });
    gsap.set(book, { x: -bookWidth / 2, y: room * .42, rotationX: 34, rotationY: -215, rotationZ: 12, scale: .62 });

    const spread = { x: middle, y: gutter, width: bookWidth * 1.9, height: bookHeight * .55 };
    const slit = { x: middle, y: gutter, width: bookWidth * .3, height: bookHeight * .2 };
    const tl = timeline = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: () => finish(false) });

    /* 0–2s: the book arrives, tilts onto its back and opens. */
    tl.fromTo(scene, { opacity: 0 }, { opacity: 1, duration: .2, ease: "none" }, 0)
      .to(book, { y: 0, rotationX: 6, rotationY: -26, rotationZ: 0, scale: 1, duration: .95, ease: "power3.out" }, 0)
      .fromTo(shadow, { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .9 }, .1)
      .to(book, { x: 0, rotationX: 54, rotationY: 0, duration: .95, ease: "power2.inOut" }, .95)
      .to(scene, { top: gutter, duration: .95, ease: "power2.inOut" }, .95)
      .to(shadow, { top: gutter + bookHeight * .2, width: bookWidth * 2.7, left: middle - bookWidth * 1.35, duration: .95, ease: "power2.inOut" }, .95)
      .to(front, { rotationY: -180, duration: .95, ease: "power2.inOut" }, 1.02);
    leaves.forEach((leaf, i) => {
      const turned = i < leaves.length - 2;
      tl.fromTo(leaf, { rotationY: -.2 * (i + 1), z: .3 * (leaves.length - i) }, {
        rotationY: turned ? -178 + i * 3.2 : -5 - (leaves.length - 1 - i) * 7, duration: turned ? .8 : .7, ease: "sine.inOut"
      }, 1.2 + i * .085);
    });
    tl.to(light, { opacity: 1, scale: 1, duration: .8, ease: "power2.out" }, 1.35)
      .to(rays, { opacity: 1, scaleY: 1, duration: .9, ease: "power2.out" }, 1.4)
      .to(rays, { rotation: 3, duration: 1.4, ease: "sine.inOut" }, 1.5);
    [1.45, 1.65, 1.85, 2.05, 2.25].forEach(time => tl.call(() => particles.emit(20, slit, { x: 130, up: -330, down: -120 }, 1.5), null, time));

    /* 2–3s: letters climb out of the gutter, masked by the page line until they clear it. */
    const fromCentre = letters.map((_, i) => Math.abs(i - (letters.length - 1) / 2));
    letters.forEach((letter, i) => {
      const box = letter.getBoundingClientRect();
      const offset = (middle - (box.left + box.width / 2)) / zoom;
      const at = 1.95 + i * .05;
      tl.fromTo(letter, { x: offset * .9, y: depth + brandBox.height * .75, scale: .45, rotationX: -70, rotationY: offset > 0 ? 38 : -38, transformPerspective: 700 },
        { y: depth * .3, rotationX: -20, duration: .32, ease: "power2.out" }, at)
        .to(letter, { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0, duration: .5, ease: "back.out(1.25)" }, at + .28 + fromCentre[i] * .008);
      if (i % 2 === 0) tl.call(() => particles.emit(9, { x: middle - offset * zoom * .4, y: (gutter + brandMiddle) / 2, width: 60, height: gutter - brandMiddle }, { x: 40, up: -170, down: -30 }, 1), null, at + .2);
    });
    tl.set(brand, { clipPath: "none" }, 3.2)
      .call(() => brand.classList.add("is-sweeping"), null, 3.1);

    /* 3s: the book breaks into gold dust and never returns. */
    tl.call(() => particles.emit(230, spread, { x: 150, up: -230, down: 30 }, 1.6), null, 3.02)
      .to([scene, shadow], { opacity: 0, duration: .5, ease: "power1.in" }, 2.98)
      .to(scene, { scale: 1.08, duration: .5, ease: "power1.in" }, 2.98)
      .to([light, rays], { opacity: 0, duration: .6, ease: "power1.inOut" }, 3.05)
      .set(stage, { display: "none" }, 3.7)

    /* 3–4s: brand identity. */
      .to(identity, { y: liftCentre, duration: .8, ease: "power2.inOut" }, 3.05)
      .fromTo(partner, { autoAlpha: 0, y: 24, filter: "blur(8px)", letterSpacing: ".5em" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", letterSpacing: ".2em", duration: .65 }, 3.25)
      .fromTo(experts, { autoAlpha: 0, y: 24, filter: "blur(8px)", letterSpacing: ".6em" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", letterSpacing: vertical ? ".2em" : ".28em", duration: .65 }, 3.42)
      .to(underline, { scaleX: 1, duration: .6, ease: "power2.inOut" }, 3.62)

    /* 4–6s: headline. */
      .to(identity, { y: 0, scale: 1, duration: .75, ease: "power3.inOut" }, 4.15)
      .set(title, { autoAlpha: 1 }, 4.4);
    Array.from(title.children).forEach((line, i) => {
      tl.fromTo(line.querySelectorAll(".learnovates-hero-word"), { autoAlpha: 0, y: 38, rotationX: -55, filter: "blur(7px)", transformPerspective: 700 },
        { autoAlpha: 1, y: 0, rotationX: 0, filter: "blur(0px)", duration: .5, stagger: .08 }, 4.5 + i * .3);
    });
    const goldWord = find(".learnovates-hero-gold");
    tl.fromTo(goldWord, { backgroundSize: "0% .11em" }, { backgroundSize: "100% .11em", duration: .5, ease: "power2.inOut" }, 5.45)
      .fromTo(support, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .09 }, 5.2)

    /* 6–9s: the admission roadmap draws itself. */
      .to(content, { y: journeyTop, duration: .8, ease: "power3.inOut" }, 6.35)
      .set(journey, { autoAlpha: 1 }, 6.4)
      .fromTo(find("[data-hero-journey-heading]").children, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .08 }, 6.65);
    steps.forEach((step, i) => {
      const at = 7.05 + i * .37;
      const line = step.querySelector(".learnovates-hero-path-line");
      tl.fromTo(step.querySelector(".learnovates-hero-node"), { scale: 0 }, { scale: 1, duration: .4, ease: "back.out(2)" }, at)
        .fromTo(step.querySelector(".learnovates-hero-card"), { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: .5 }, at + .06)
        .fromTo(line, vertical ? { scaleY: 0 } : { scaleX: 0 }, vertical ? { scaleY: 1, duration: .32, ease: "none" } : { scaleX: 1, duration: .32, ease: "none" }, at + .1);
      if (stepStops[i] < (i ? stepStops[i - 1] : journeyTop) - 1) tl.to(content, { y: stepStops[i], duration: .4, ease: "power2.inOut" }, at - .06);
    });
    steps.slice(0, -1).forEach((step, i) => {
      const glow = step.querySelector(".learnovates-hero-path-light");
      tl.set(glow, { animation: "none" }, 0)
        .fromTo(glow, { opacity: 1, xPercent: 0, yPercent: 0 }, { ...(vertical ? { yPercent: 100 } : { xPercent: 100 }), duration: .13, ease: "none", immediateRender: false }, 8.95 + i * .13)
        .set(glow, { opacity: 0 }, 8.95 + (i + 1) * .13);
    });

    /* 9–10s: the invitation, then back up to the finished hero. */
    tl.to(content, { y: closingTop, duration: .7, ease: "power3.inOut" }, 9.5)
      .set(closing, { autoAlpha: 1 }, 9.5)
      .to(find(".learnovates-hero-introbar-link"), { autoAlpha: 0, duration: .3 }, 9.5)
      .fromTo(closing, { scale: .95, y: 30 }, { scale: 1, y: 0, duration: .7 }, 9.65)
      .fromTo(closing.children, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .45, stagger: .07 }, 9.75)
      .to(introbar, { autoAlpha: 0, duration: .3 }, 10.75)
      .to(content, { y: 0, duration: .9, ease: "power3.inOut" }, 10.85);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
  }

  find("[data-hero-skip]").addEventListener("click", () => finish(true));
  find(".learnovates-hero-introbar-link").addEventListener("click", () => finish(false));

  /* Start once the heading font is ready, so letter positions are measured correctly. */
  const fonts = document.fonts?.load ? document.fonts.load('800 60px "Manrope"').catch(() => {}) : Promise.resolve();
  Promise.race([fonts, new Promise(resolve => setTimeout(resolve, 900))]).then(() => {
    try { play(); } catch (error) { finish(false); throw error; }
  });
})();
