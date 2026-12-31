function setupKineticHero() {
  const hero = document.querySelector("[data-kinetic-hero]");
  if (!hero) return;

  const stage = hero.querySelector(".kinetic-stage");
  const scenes = Array.from(hero.querySelectorAll("[data-kinetic-scene]"));
  const byName = Object.fromEntries(scenes.map(scene => [scene.dataset.kineticScene, scene]));
  const button = hero.querySelector("[data-kinetic-button]");
  const playControl = hero.querySelector("[data-kinetic-play]");
  const skipControl = hero.querySelector("[data-kinetic-skip]");
  const stats = document.querySelector(".stats-band");

  const DUR = Object.freeze({
    brand: 3.6, promise: 3.4, courses: 4.2, admission: 5, cta: 3.8, total: 20,
    welcome: 0.38, brandWipe: 0.34, brandZoom: 0.48, capDrop: 0.48, cubeTurn: 0.45, admissionRush: 0.64, buttonLand: 0.42
  });
  const EASE = Object.freeze({
    snap: "expo.out", settle: "power4.inOut", impact: "power2.inOut"
  });
  const LABEL = Object.freeze({
    brand: 0, promise: 3.6, courses: 7, admission: 11.2, cta: 16.2, end: 20
  });

  if (!stage || !byName.brand || !byName.promise || !byName.courses || !byName.admission || !byName.cta) return;
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) return;

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger, window.SplitText);

  const splits = {};
  let master = null;
  let lastProgress = 0;
  let finished = false;
  let userPaused = false;
  let visibilityPaused = false;
  let resizeFrame = 0;

  function makeSplit(selector, type) {
    const target = hero.querySelector(selector);
    if (!target) return null;
    const split = window.SplitText.create(target, {
      type: type || "chars,words",
      charsClass: "kinetic-split-char",
      wordsClass: "kinetic-split-word",
      aria: "hidden"
    });
    target.setAttribute("aria-label", target.textContent.trim());
    return split;
  }

  function makeSplits() {
    splits.welcome = makeSplit('[data-kinetic-split="welcome"]', "words,chars");
    splits.brand = makeSplit('[data-kinetic-split="brand"]', "words,chars");
    splits.your = makeSplit(".kinetic-promise-your", "words,chars");
    splits.future = makeSplit(".kinetic-future", "words,chars");
    splits.starts = makeSplit(".kinetic-starts", "words,chars");
    splits.here = makeSplit(".kinetic-here", "words,chars");
    splits.closer = makeSplit(".kinetic-closer", "words,chars");
    splits.than = makeSplit(".kinetic-than", "words,chars");
    splits.book = makeSplit(".kinetic-book-copy", "words,chars");
    splits.open = makeSplit(".kinetic-open", "words,chars");
  }

  function chars(key) {
    return splits[key] ? Array.from(splits[key].chars) : [];
  }

  function activate(name) {
    scenes.forEach(function (scene) {
      const active = scene === byName[name];
      scene.classList.toggle("is-live", active);
      const interactive = active && name === "cta" && finished;
      scene.setAttribute("aria-hidden", String(!interactive));
      scene.inert = !interactive;
    });
    if (button) button.tabIndex = name === "cta" && finished ? 0 : -1;
  }

  function setFinalState() {
    finished = true;
    activate("cta");
    hero.classList.add("is-enhanced", "is-resting");
    const steps = hero.querySelector(".kinetic-cta-steps");
    const book = hero.querySelector(".kinetic-book-copy");
    const bar = hero.querySelector(".kinetic-book-bar");
    if (steps) gsap.set(steps, { autoAlpha: 0, y: -90 });
    if (book) gsap.set(book, { autoAlpha: 1, clipPath: "inset(-1px)" });
    if (bar) gsap.set(bar, { clipPath: "inset(0 -1px)" });
    if (button) {
      gsap.set(button, { autoAlpha: 1, xPercent: -50, y: 0, scaleX: 1, rotation: 0, visibility: "visible" });
      button.tabIndex = 0;
      button.removeAttribute("aria-hidden");
    }
    if (playControl) {
      playControl.textContent = "Replay";
      playControl.setAttribute("aria-label", "Replay hero animation");
    }
    if (skipControl) {
      skipControl.textContent = "Replay";
      skipControl.setAttribute("aria-label", "Replay hero animation");
    }
  }

  // True text width, even when centred text overflows its box on both sides.
  function naturalWidth(node) {
    if (getComputedStyle(node).whiteSpace === "normal") return node.scrollWidth;
    const previous = node.style.cssText;
    node.style.position = "absolute";
    node.style.inset = "auto";
    node.style.width = "max-content";
    const width = node.offsetWidth;
    node.style.cssText = previous;
    return width;
  }

  function centerText() {
    gsap.set(hero.querySelectorAll(".kinetic-brand-name,.kinetic-starts,.kinetic-closer"), { xPercent: -50, yPercent: -50, x: 0, y: 0, z: 0 });
    gsap.set(hero.querySelectorAll(".kinetic-promise-your,.kinetic-than,.kinetic-brand-cap"), { xPercent: -50, x: 0 });
  }

  function fitText() {
    const fitTargets = hero.querySelectorAll(".kinetic-brand-name,.kinetic-welcome,.kinetic-promise-your,.kinetic-future,.kinetic-starts,.kinetic-here,.kinetic-closer,.kinetic-than,.kinetic-dream-words,.kinetic-open-block,.kinetic-admission-lockup,.kinetic-cta-steps,.kinetic-book-copy,.kinetic-cube-face");
    // The front cube face sits half its width toward the viewer, so perspective enlarges it.
    const cubeWidth = hero.querySelector("[data-kinetic-cube]")?.clientWidth || 0;
    const cubeScale = Math.max(0.2, 1 - cubeWidth / 2 / 1200);
    fitTargets.forEach(function (node) {
      node.style.fontSize = "";
      const computed = parseFloat(getComputedStyle(node).fontSize) || 40;
      const isCubeFace = node.classList.contains("kinetic-cube-face");
      const fillsStage = node.matches(".kinetic-brand-name,.kinetic-future,.kinetic-starts,.kinetic-here,.kinetic-closer,.kinetic-than") || isCubeFace;
      const targetWidth = Math.max(40, isCubeFace ? node.clientWidth * 0.8 * cubeScale : stage.clientWidth * 0.88);
      const natural = naturalWidth(node);
      if (natural > 0 && fillsStage) node.style.fontSize = (computed * targetWidth / natural) + "px";
      else if (natural > stage.clientWidth * 0.9) node.style.fontSize = (computed * stage.clientWidth * 0.9 / natural) + "px";
    });
    hero.style.setProperty("--kh-header-height", Math.ceil(document.querySelector("[data-site-header]")?.getBoundingClientRect().height || 82) + "px");
  }

  function setCourseRows(label) {
    hero.querySelectorAll(".kinetic-course-rows span").forEach(function (row) {
      row.textContent = (label + " ").repeat(5).trim();
    });
  }

  function addBrand(tl) {
    const welcome = chars("welcome");
    const brand = chars("brand");
    const cap = hero.querySelector(".kinetic-brand-cap");
    const tassel = cap?.querySelector(".cap-tassel");
    const blue = hero.querySelector(".kinetic-brand-blue");
    const invert = hero.querySelector(".kinetic-brand-invert");
    const cover = hero.querySelector(".kinetic-cap-cover");
    const name = hero.querySelector(".kinetic-brand-name");

    tl.call(function () { activate("brand"); }, null, LABEL.brand);
    tl.fromTo(welcome, { autoAlpha: 0, y: 55, x: function (i) { return (i - (welcome.length - 1) / 2) * 14; } },
      { autoAlpha: 1, y: 0, x: 0, duration: DUR.welcome, stagger: 0.025, ease: EASE.snap }, 0.05);
    tl.to(welcome, { autoAlpha: 0, y: -25, duration: 0.14, ease: EASE.snap }, 0.82);
    tl.fromTo(blue, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(-1px)", duration: DUR.brandWipe, ease: EASE.settle }, 0.96);
    tl.set(name, { color: "#FFFFFF" }, 1.0);
    tl.fromTo(name, { autoAlpha: 0, x: "18vw", scale: 3.2 },
      { autoAlpha: 1, x: 0, scale: 1, duration: DUR.brandZoom, ease: EASE.snap }, 1.0);
    tl.fromTo(brand, { autoAlpha: 0, y: 70, x: function (i) { return (i - (brand.length - 1) / 2) * 10; } },
      { autoAlpha: 1, y: 0, x: 0, duration: 0.4, stagger: 0.02, ease: EASE.snap }, 1.0);
    tl.fromTo(invert, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(-1px)", duration: 0.16, ease: "power4.inOut" }, 1.9);
    tl.set(name, { color: "#21109A" }, 1.9);
    tl.to(invert, { clipPath: "inset(0 100% 0 0)", duration: 0.14, ease: "power4.inOut" }, 2.4);
    tl.set(name, { color: "#FFFFFF" }, 2.4);
    tl.fromTo(cap, { autoAlpha: 0, y: -180, rotation: -28, scale: 0.55 },
      { autoAlpha: 1, y: 0, rotation: 0, scale: 1, duration: DUR.capDrop, ease: "bounce.out" }, 2.4);
    if (tassel) tl.fromTo(tassel, { rotation: -48 }, { rotation: 38, duration: 0.18, yoyo: true, repeat: 2, ease: "power2.inOut" }, 2.58);
    tl.to(cap, { scale: 5, duration: 0.4, ease: EASE.snap }, 3.2);
    tl.to(cover, { clipPath: "circle(155% at 50% 45%)", duration: 0.4, ease: "power4.inOut" }, 3.2);
  }

  function addPromise(tl) {
    const your = chars("your");
    const future = chars("future");
    const starts = chars("starts");
    const here = chars("here");
    const gold = hero.querySelector(".kinetic-promise-gold");
    const outlines = hero.querySelector(".kinetic-promise-outlines");
    const block = hero.querySelector(".kinetic-here-block");
    const lockup = hero.querySelector(".kinetic-promise-lockup");
    const futureNode = hero.querySelector(".kinetic-future");
    const startsNode = hero.querySelector(".kinetic-starts");
    const yourNode = hero.querySelector(".kinetic-promise-your");

    tl.call(function () { activate("promise"); }, null, LABEL.promise);
    tl.fromTo(yourNode, { autoAlpha: 0, scale: 0.45 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: EASE.snap }, 3.62);
    tl.fromTo(your, { autoAlpha: 0, x: function (i) { return ((your.length - 1) / 2 - i) * 5; } },
      { autoAlpha: 1, x: function (i) { return (i - (your.length - 1) / 2) * 29; }, duration: 0.45, stagger: 0.035, ease: EASE.snap }, 3.62);
    tl.fromTo(gold, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(-1px)", duration: 0.28, ease: EASE.settle }, 4.2);
    tl.to(your, { autoAlpha: 0, duration: 0.12, ease: EASE.snap }, 4.2);
    tl.set(futureNode, { color: "#171717" }, 4.2);
    tl.fromTo(futureNode, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.36, ease: EASE.snap }, 4.22);
    tl.fromTo(future, { autoAlpha: 0, y: function (i) { return i < future.length / 2 ? -95 : 95; } },
      { autoAlpha: 1, y: 0, duration: 0.36, stagger: 0.025, ease: EASE.snap }, 4.22);
    tl.fromTo(hero.querySelector(".kinetic-dash"), { scaleX: 0 }, { scaleX: 1, duration: 0.24, ease: EASE.snap }, 4.48);
    tl.set(outlines, { autoAlpha: 1, scale: 0.8 }, 4.9);
    tl.to(future, { autoAlpha: 0, duration: 0.12 }, 4.9);
    tl.set(startsNode, { color: "#171717" }, 4.9);
    tl.fromTo(startsNode, { autoAlpha: 0, scale: 2.8, rotation: -5 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.36, ease: EASE.snap }, 4.9);
    tl.fromTo(starts, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, stagger: 0.025, ease: EASE.snap }, 4.9);
    tl.to(outlines, { scale: 1.08, duration: 0.75, ease: "none" }, 5.05);
    tl.fromTo(block, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(-1px)", duration: 0.2, ease: EASE.impact }, 5.8);
    tl.fromTo(here, { autoAlpha: 0, x: 180, scale: 1.35 }, { autoAlpha: 1, x: 0, scale: 1, duration: 0.26, ease: EASE.snap }, 5.8);
    tl.set(lockup, { autoAlpha: 1 }, 6.4);
    tl.fromTo(lockup, { scale: 0.92 }, { scale: 1, duration: 0.26, ease: EASE.snap }, 6.4);
    tl.to(lockup, { scale: 1.03, duration: 0.58, ease: "none" }, 6.66);
  }

  function addCourses(tl, isMobile) {
    const panel = hero.querySelector(".kinetic-course-panel");
    const rows = hero.querySelector(".kinetic-course-rows");
    const cube = hero.querySelector("[data-kinetic-cube]");
    const cover = hero.querySelector(".kinetic-course-cover");
    const courseTurn = isMobile ? 0.4 : DUR.cubeTurn;

    tl.call(function () { activate("courses"); setCourseRows("MBBS"); }, null, LABEL.courses);
    tl.fromTo(panel, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(-1px)", duration: 0.42, ease: EASE.settle }, 7);
    tl.fromTo(rows, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(-1px)", duration: 0.42, ease: EASE.settle }, 7);
    tl.fromTo(hero.querySelector(".kinetic-cube-scene"), { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(-1px)", duration: 0.42, ease: EASE.settle }, 7);
    tl.to(rows.children[0], { x: -120, duration: 1.28, ease: "none" }, 7);
    tl.to(rows.children[1], { x: 120, duration: 1.28, ease: "none" }, 7);
    tl.to(rows.children[2], { x: -100, duration: 1.28, ease: "none" }, 7);
    tl.to(cube, { rotationY: -90, duration: courseTurn, ease: EASE.settle }, 8.3);
    tl.call(function () { setCourseRows("B.TECH"); }, null, 8.3);
    tl.to(rows.children[0], { x: 130, duration: 1.28, ease: "none" }, 8.3);
    tl.to(rows.children[1], { x: -130, duration: 1.28, ease: "none" }, 8.3);
    tl.to(rows.children[2], { x: 100, duration: 1.28, ease: "none" }, 8.3);
    tl.to(cube, { rotationY: -180, duration: courseTurn, ease: EASE.settle }, 9.6);
    tl.call(function () { setCourseRows("MBA"); }, null, 9.6);
    tl.to(rows.children[0], { x: -120, duration: 1.28, ease: "none" }, 9.6);
    tl.to(rows.children[1], { x: 120, duration: 1.28, ease: "none" }, 9.6);
    tl.to(rows.children[2], { x: -100, duration: 1.28, ease: "none" }, 9.6);
    tl.to(cover, { scale: 180, duration: 0.28, ease: EASE.snap }, 10.92);
  }

  function positionAperture() {
    const aperture = hero.querySelector(".kinetic-aperture");
    const openChars = chars("open");
    const o = openChars[0];
    if (!aperture || !o) return;
    const target = o.getBoundingClientRect();
    const bounds = stage.getBoundingClientRect();
    gsap.set(aperture, { x: target.left + target.width / 2 - bounds.left - 2, y: target.top + target.height / 2 - bounds.top - 2, scale: 0.001 });
  }

  function addAdmission(tl) {
    const words = Array.from(hero.querySelectorAll(".kinetic-dream-words span"));
    const closer = chars("closer");
    const than = chars("than");
    const gold = hero.querySelector(".kinetic-admission-gold");
    const lockup = hero.querySelector(".kinetic-admission-lockup");
    const openBlock = hero.querySelector(".kinetic-open-block");
    const dreamLine = hero.querySelector(".kinetic-dream-words");
    const closerLine = hero.querySelector(".kinetic-closer");
    const thanLine = hero.querySelector(".kinetic-than");
    const admissions = hero.querySelector(".kinetic-admissions");
    const open = hero.querySelector(".kinetic-open");
    const aperture = hero.querySelector(".kinetic-aperture");

    tl.call(function () { activate("admission"); }, null, LABEL.admission);
    tl.fromTo(dreamLine, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 11.2);
    tl.fromTo(words, { autoAlpha: 0, x: -140, y: 22 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.3, stagger: 0.35, ease: EASE.snap }, 11.2);
    tl.fromTo(closerLine, { autoAlpha: 0, scale: 0.12, z: -900 }, { autoAlpha: 1, scale: 1, z: 0, duration: DUR.admissionRush, ease: EASE.snap }, 12.3);
    tl.fromTo(closer, { autoAlpha: 0, y: 45 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.025, ease: EASE.snap }, 12.3);
    tl.fromTo(gold, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(-1px)", duration: 0.26, ease: EASE.settle }, 13.1);
    tl.to(words, { autoAlpha: 0, y: -70, duration: 0.16, ease: EASE.snap }, 13.1);
    tl.to(closerLine, { autoAlpha: 0, z: 80, duration: 0.16, ease: EASE.snap }, 13.1);
    tl.fromTo(thanLine, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.44, ease: EASE.snap }, 13.1);
    tl.fromTo(than, { autoAlpha: 0, y: function (i) { return -120 - i * 10; }, x: function (i) { return i * 5; } },
      { autoAlpha: 1, y: 0, x: 0, duration: 0.44, stagger: 0.035, ease: EASE.snap }, 13.1);
    tl.set(thanLine, { autoAlpha: 0 }, 13.7);
    tl.set(lockup, { autoAlpha: 1 }, 13.7);
    tl.fromTo(lockup, { scale: 0.94 }, { scale: 1, duration: 0.22, ease: EASE.snap }, 13.7);
    tl.fromTo(openBlock, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(-1px)", duration: 0.2, ease: EASE.impact }, 14.6);
    tl.fromTo(admissions, { x: -800 }, { x: 0, duration: 0.22, ease: EASE.snap }, 14.6);
    tl.fromTo(open, { x: 800 }, { x: 0, duration: 0.22, ease: EASE.snap }, 14.6);
    tl.to(openBlock, { x: -8, duration: 0.04, ease: "none" }, 14.83);
    tl.to(openBlock, { x: 8, duration: 0.04, ease: "none" }, 14.87);
    tl.to(openBlock, { x: -6, duration: 0.04, ease: "none" }, 14.91);
    tl.to(openBlock, { x: 5, duration: 0.04, ease: "none" }, 14.95);
    tl.to(openBlock, { x: 0, duration: 0.04, ease: "none" }, 14.99);
    tl.call(positionAperture, null, 15.7);
    tl.to(aperture, { scale: function () { return Math.ceil(Math.hypot(stage.clientWidth, stage.clientHeight) / 4) + 4; }, duration: 0.48, ease: EASE.snap }, 15.7);
    tl.call(function () { activate("cta"); }, null, 16.18);
  }

  function addCta(tl) {
    const steps = hero.querySelector(".kinetic-cta-steps");
    const stepWords = Array.from(steps.children);
    const bar = hero.querySelector(".kinetic-book-bar");
    const book = hero.querySelector(".kinetic-book-copy");
    const bookChars = chars("book");
    const cap = hero.querySelector(".kinetic-button-cap");
    const tassel = cap?.querySelector(".cap-tassel");
    const arrow = hero.querySelector(".kinetic-arrow");

    tl.fromTo(stepWords, { autoAlpha: 0, y: function (i) { return 110 - i * 25; } },
      { autoAlpha: 1, y: 0, duration: 0.32, stagger: 0.16, ease: EASE.snap }, 16.2);
    tl.to(stepWords, { y: -95, autoAlpha: 0, duration: 0.24, ease: EASE.snap }, 17.72);
    tl.fromTo(bar, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(-1px)", duration: 0.35, ease: EASE.settle }, 17.8);
    tl.fromTo(book, { autoAlpha: 0, clipPath: "inset(0 100% 0 0)" }, { autoAlpha: 1, clipPath: "inset(-1px)", duration: 0.36, ease: EASE.settle }, 17.82);
    tl.fromTo(bookChars, { y: 100, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.34, stagger: 0.018, ease: EASE.snap }, 17.84);
    tl.call(function () {
      byName.cta.inert = false;
      byName.cta.setAttribute("aria-hidden", "false");
    }, null, 18.6);
    tl.fromTo(button, { autoAlpha: 0, xPercent: -50, y: -72, scaleX: 0.08, rotation: -18, visibility: "visible" },
      { autoAlpha: 1, xPercent: -50, y: 0, scaleX: 1, rotation: 0, duration: DUR.buttonLand, ease: EASE.snap, onComplete: function () { button.tabIndex = 0; button.removeAttribute("aria-hidden"); } }, 18.6);
    tl.fromTo(cap, { rotation: -65, scale: 0.18, y: -100 }, { rotation: 0, scale: 0.5, y: 0, duration: 0.4, ease: EASE.snap }, 18.6);
    if (tassel) tl.to(tassel, { rotation: 28, duration: 0.16, yoyo: true, repeat: 2, ease: "power2.inOut" }, 18.86);
    tl.fromTo(arrow, { x: -18, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.26, ease: EASE.snap }, 19.26);
    tl.to({}, { duration: 0.48 }, 19.52);
  }

  function buildTimeline(isMobile) {
    const tl = gsap.timeline({ paused: true });
    tl.addLabel("brand", LABEL.brand);
    tl.addLabel("promise", LABEL.promise);
    tl.addLabel("courses", LABEL.courses);
    tl.addLabel("admission", LABEL.admission);
    tl.addLabel("cta", LABEL.cta);
    tl.addLabel("end", LABEL.end);
    addBrand(tl);
    addPromise(tl);
    addCourses(tl, isMobile);
    addAdmission(tl);
    addCta(tl);
    tl.to({}, { duration: Math.max(0.01, DUR.total - tl.duration()) }, LABEL.end - Math.max(0.01, DUR.total - tl.duration()));
    tl.eventCallback("onComplete", function () {
      finished = true;
      activate("cta");
      hero.classList.add("is-resting");
      button.tabIndex = 0;
      button.removeAttribute("aria-hidden");
      playControl.textContent = "Replay";
      playControl.setAttribute("aria-label", "Replay hero animation");
      skipControl.textContent = "Replay";
      skipControl.setAttribute("aria-label", "Replay hero animation");
    });
    return tl;
  }

  function replay() {
    finished = false;
    userPaused = false;
    hero.classList.remove("is-resting");
    activate("brand");
    if (button) {
      button.tabIndex = -1;
      button.setAttribute("aria-hidden", "true");
    }
    playControl.textContent = "Pause";
    playControl.setAttribute("aria-label", "Pause animation");
    skipControl.textContent = "Skip";
    skipControl.setAttribute("aria-label", "Skip animation");
    if (master) master.restart();
  }

  function resizeMeasure() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(function () {
      const progress = master ? master.progress() : lastProgress;
      fitText();
      if (master) master.progress(progress, true);
      const now = master ? master.time() : 0;
      if (now >= 15.7 && now < 16.18) positionAperture();
    });
  }

  hero.classList.add("is-enhanced");
  hero.querySelectorAll("[data-kinetic-scene]").forEach(function (scene) {
    scene.classList.remove("is-default", "is-live");
    scene.setAttribute("aria-hidden", "true");
    scene.inert = true;
  });
  if (button) {
    button.tabIndex = -1;
    button.setAttribute("aria-hidden", "true");
  }
  fitText();

  const media = gsap.matchMedia();
  media.add({
    isMobile: "(max-width: 767px)",
    isDesktop: "not all and (max-width: 767px)",
    reduce: "(prefers-reduced-motion: reduce)"
  }, function (context) {
    if (context.conditions.reduce) {
      setFinalState();
      return function () {
        hero.classList.remove("is-resting");
      };
    }

    makeSplits();
    fitText();
    centerText();
    finished = false;
    activate("brand");
    master = buildTimeline(context.conditions.isMobile);
    if (lastProgress > 0) {
      master.progress(lastProgress, true);
      const time = master.duration() * lastProgress;
      const currentScene = time < LABEL.promise ? "brand" : time < LABEL.courses ? "promise" : time < LABEL.admission ? "courses" : time < LABEL.cta ? "admission" : "cta";
      activate(currentScene);
      if (currentScene === "cta" && time >= 18.6) {
        byName.cta.inert = false;
        byName.cta.setAttribute("aria-hidden", "false");
      }
      if (currentScene === "cta" && time >= 19.02) {
        button.tabIndex = 0;
        button.removeAttribute("aria-hidden");
      }
      if (lastProgress >= 1) setFinalState();
    }
    visibilityPaused = !ScrollTrigger.isInViewport(hero);
    if (userPaused || visibilityPaused) master.pause();
    else master.play(lastProgress > 0 ? undefined : 0);

    const visibilityTrigger = ScrollTrigger.create({
      trigger: hero,
      start: "top bottom",
      end: "bottom top",
      onEnter: function () { visibilityPaused = false; if (master && !finished && !userPaused) master.play(); },
      onLeave: function () { visibilityPaused = true; if (master && !finished) { lastProgress = master.progress(); master.pause(); } },
      onEnterBack: function () { visibilityPaused = false; if (master && !finished && !userPaused) master.play(); },
      onLeaveBack: function () { visibilityPaused = true; if (master && !finished) { lastProgress = master.progress(); master.pause(); } }
    });
    const scrollMotion = gsap.timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
    });
    scrollMotion.to(hero, { scale: 0.92, ease: "none" }, 0);
    if (stats) {
      gsap.set(stats, { position: "relative", zIndex: 3 });
      scrollMotion.fromTo(stats, { y: 72 }, { y: 0, ease: "none" }, 0);
    }

    return function () {
      lastProgress = master ? master.progress() : lastProgress;
      visibilityTrigger.kill();
      scrollMotion.kill();
      if (master) master.kill();
      Object.keys(splits).forEach(function (key) {
        if (splits[key]) splits[key].revert();
        delete splits[key];
      });
      master = null;
    };
  });

  window.addEventListener("resize", resizeMeasure, { passive: true });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", resizeMeasure);
  hero.addEventListener("click", function (event) {
    if (event.target.closest("[data-kinetic-play]")) {
      if (finished) { replay(); return; }
      if (master.paused()) {
        userPaused = false;
        master.play();
        playControl.textContent = "Pause";
        playControl.setAttribute("aria-label", "Pause animation");
      } else {
        userPaused = true;
        master.pause();
        playControl.textContent = "Play";
        playControl.setAttribute("aria-label", "Play animation");
      }
    }
    if (event.target.closest("[data-kinetic-skip]")) {
      if (finished) { replay(); return; }
      master.progress(1);
      setFinalState();
    }
  });

  hero.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && master && !finished) {
      master.pause();
      playControl.textContent = "Play";
      playControl.setAttribute("aria-label", "Play animation");
    }
  });
}

function startKineticHero() {
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const maxWait = new Promise(function (resolve) { setTimeout(resolve, 1500); });
  Promise.race([fonts, maxWait]).then(setupKineticHero);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startKineticHero, { once: true });
} else {
  startKineticHero();
}

