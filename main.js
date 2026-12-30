(() => {
  "use strict";

  const DOOR_URL =
    "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063048_97fd9a70-adbe-46bd-bfce-ec1004f6c7d8.png&w=2000&q=85";

  const TOTAL_MS = 7400;
  const TOTAL_S = TOTAL_MS / 1000;
  const RAIN_CLIP_END = 3.6;
  const RAIN_XFADE = 0.75;
  const TILT_START = 1.25;
  const TILT_END = 2.85;
  const TILT_WINDOW = TILT_END - TILT_START;
  const RAIN_START = 2.4;

  const hero = document.getElementById("hero");
  const stage = document.getElementById("stage");
  const nav = document.getElementById("nav");
  const layerBack = document.getElementById("layerBack");
  const layerMid = document.getElementById("layerMid");
  const layerFront = document.getElementById("layerFront");
  const topShade = document.getElementById("topShade");
  const headline = document.getElementById("headline");
  const headlineInner = document.getElementById("headlineInner");
  const kicker = document.getElementById("kicker");
  const word = document.getElementById("word");
  const baselineProbe = document.getElementById("baselineProbe");
  const letters = Array.from(word.querySelectorAll(".letter"));
  const opening = document.getElementById("opening");
  const doors = document.getElementById("doors");
  const doorLeft = document.getElementById("doorLeft");
  const doorRight = document.getElementById("doorRight");
  const imgAerial = document.getElementById("imgAerial");
  const imgBack = document.getElementById("imgBack");
  const imgMid = document.getElementById("imgMid");
  const imgFront = document.getElementById("imgFront");
  const tiltVideo = document.getElementById("tiltVideo");
  const rainA = document.getElementById("rainA");
  const rainB = document.getElementById("rainB");

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let cachedWidthPerEm = null;
  let cachedBaselineRatio = null;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function at(timeSec) {
    return clamp(timeSec / TOTAL_S, 0, 1);
  }

  function measureWordMetrics() {
    const prevFontSize = word.style.fontSize;
    const prevTop = word.style.top;
    const prevVis = word.style.visibility;

    word.style.visibility = "hidden";
    word.style.fontSize = "100px";
    word.style.top = "0px";

    const wordRect = word.getBoundingClientRect();
    const probeRect = baselineProbe.getBoundingClientRect();

    // Measure actual width of the visible letters only
    const firstRect = letters[0].getBoundingClientRect();
    const lastRect = letters[letters.length - 1].getBoundingClientRect();
    const measuredWidth = lastRect.right - firstRect.left;

    // Fallback to wordRect.width if needed
    const widthAt100 = measuredWidth > 0 ? measuredWidth : wordRect.width;
    const baselineOffset = probeRect.bottom - wordRect.top;

    cachedWidthPerEm = widthAt100 / 100;
    cachedBaselineRatio = baselineOffset / 100;

    word.style.fontSize = prevFontSize;
    word.style.top = prevTop;
    word.style.visibility = prevVis;
  }

  function updateLayout() {
    const heroRect = hero.getBoundingClientRect();
    const vw = heroRect.width;
    const vh = heroRect.height;

    if (!vw || !vh) return;

    // Nav unit --u
    const isNarrow = window.innerWidth < 820;
    const isShort = window.innerHeight <= 500;
    const u = isNarrow || isShort ? 1 : Math.min(vw / 1440, vh / 900);
    document.documentElement.style.setProperty("--u", `${u}px`);

    // Exact 16:9 covering stage
    const stageW = Math.max(vw, (vh * 16) / 9);
    const stageH = (stageW * 9) / 16;
    stage.style.width = `${stageW}px`;
    stage.style.height = `${stageH}px`;
    headlineInner.style.width = `${vw}px`;

    // Measure word at 100px once font is loaded (and before first layout)
    if (cachedWidthPerEm === null || cachedBaselineRatio === null) {
      measureWordMetrics();
    }

    const widthPerEm = cachedWidthPerEm || 3.35;
    const baselineRatio = cachedBaselineRatio || 0.968;

    // Baseline in stage coordinates
    const isPortrait = vh > 1.2 * vw;
    const baselineStageY = stageH * (isPortrait ? 0.362 : 0.43);

    // Convert baseline to hero/viewport coordinates to check gap under nav
    const stageTop = (vh - stageH) / 2;
    const baselineViewportY = stageTop + baselineStageY;
    const navRect = nav.getBoundingClientRect();
    const navBottom = navRect.bottom - heroRect.top;

    // Three size bounds (converted to font-size px)
    const sizeByStage = (0.625 * stageW) / widthPerEm;
    const sizeByViewport = (0.92 * vw) / widthPerEm;
    const gap = Math.max(24, baselineViewportY - (navBottom + 0.035 * vh));
    const sizeByGap = gap / 0.88;

    const fontSize = Math.min(sizeByStage, sizeByViewport, sizeByGap);

    word.style.fontSize = `${fontSize}px`;
    word.style.top = `${baselineStageY - fontSize * baselineRatio}px`;

    // Kicker: 0.118 * word size, top at baseline - (0.727 + 0.02)em, shifted 0.1em left of centre
    kicker.style.fontSize = `${fontSize * 0.118}px`;
    kicker.style.top = `${baselineStageY - fontSize * (0.727 + 0.02)}px`;
    kicker.style.transform = `translateX(-50%) translateX(${-0.1 * fontSize}px)`;
  }

  // Keep hero navigation as real multi-page links (Home / The Firm / Skyline Homes / Talk To Us / Enquire)
  const scrollCue = document.getElementById("scrollCue");
  if (scrollCue) {
    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY > 80) {
          scrollCue.classList.add("is-hidden");
        } else {
          scrollCue.classList.remove("is-hidden");
        }
      },
      { passive: true }
    );
  }

  // Dual rain crossfade controller
  let rainStarted = false;
  let activeRain = rainA;
  let standbyRain = rainB;
  let rainSwapLock = false;
  let pauseTimer = null;

  function onRainTimeUpdate(e) {
    const vid = e.currentTarget;
    if (vid !== activeRain || rainSwapLock) return;
    if (vid.currentTime < RAIN_CLIP_END - RAIN_XFADE) return;

    rainSwapLock = true;
    const prev = activeRain;
    const next = standbyRain;

    activeRain = next;
    standbyRain = prev;

    next.currentTime = 0;
    const playPromise = next.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
    next.classList.add("is-on");
    prev.classList.remove("is-on");

    if (pauseTimer) clearTimeout(pauseTimer);
    pauseTimer = setTimeout(() => {
      if (prev !== activeRain) {
        prev.pause();
      }
      rainSwapLock = false;
    }, 800);
  }

  function startRainLoop() {
    if (rainStarted || prefersReducedMotion) return;
    rainStarted = true;

    rainA.addEventListener("timeupdate", onRainTimeUpdate);
    rainB.addEventListener("timeupdate", onRainTimeUpdate);

    activeRain = rainA;
    standbyRain = rainB;
    activeRain.currentTime = 0;
    activeRain.classList.add("is-on");
    const playPromise = activeRain.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }

  function createPausedAnim(el, keyframes) {
    const anim = el.animate(keyframes, {
      duration: TOTAL_MS,
      fill: "both",
    });
    anim.pause();
    anim.currentTime = 0;
    return anim;
  }

  function buildAnimations() {
    const anims = [];

    // Left door: 0.02 -> 1.13s, translateX 0 -> -101%
    anims.push(
      createPausedAnim(doorLeft, [
        { offset: 0, transform: "translateX(0%)" },
        { offset: at(0.02), transform: "translateX(0%)", easing: "cubic-bezier(.1,.2,.8,1)" },
        { offset: at(1.13), transform: "translateX(-101%)" },
        { offset: 1, transform: "translateX(-101%)" },
      ])
    );

    // Right door: 0.02 -> 1.24s, translateX 0 -> 101%
    anims.push(
      createPausedAnim(doorRight, [
        { offset: 0, transform: "translateX(0%)" },
        { offset: at(0.02), transform: "translateX(0%)", easing: "cubic-bezier(.4,.6,.9,1)" },
        { offset: at(1.24), transform: "translateX(101%)" },
        { offset: 1, transform: "translateX(101%)" },
      ])
    );

    // Tilt video opacity: 1.19 -> 1.47s, 0 -> 1, ease-in-out
    anims.push(
      createPausedAnim(tiltVideo, [
        { offset: 0, opacity: 0 },
        { offset: at(1.19), opacity: 0, easing: "ease-in-out" },
        { offset: at(1.47), opacity: 1 },
        { offset: 1, opacity: 1 },
      ])
    );

    // Opening box opacity: 2.45 -> 2.95s, 1 -> 0
    anims.push(
      createPausedAnim(opening, [
        { offset: 0, opacity: 1 },
        { offset: at(2.45), opacity: 1, easing: "cubic-bezier(.45,0,.55,1)" },
        { offset: at(2.95), opacity: 0 },
        { offset: 1, opacity: 0 },
      ])
    );

    // Nav: 2.45 -> 2.75s, opacity 0 -> 1, translateY -6px -> 0, ease-out
    anims.push(
      createPausedAnim(nav, [
        { offset: 0, opacity: 0, transform: "translateY(-6px)" },
        { offset: at(2.45), opacity: 0, transform: "translateY(-6px)", easing: "ease-out" },
        { offset: at(2.75), opacity: 1, transform: "translateY(0px)" },
        { offset: 1, opacity: 1, transform: "translateY(0px)" },
      ])
    );

    // Kicker: 2.45 -> 3.10s, opacity 0 -> 1, translate 0 0.5em -> 0
    anims.push(
      createPausedAnim(kicker, [
        { offset: 0, opacity: 0, translate: "0 0.5em" },
        { offset: at(2.45), opacity: 0, translate: "0 0.5em", easing: "cubic-bezier(.2,.65,.3,1)" },
        { offset: at(3.1), opacity: 1, translate: "0 0" },
        { offset: 1, opacity: 1, translate: "0 0" },
      ])
    );

    // Letters S, u, m, m, i, t: 2.45 + i * 0.054 -> +0.70
    letters.forEach((letter, i) => {
      const start = 2.45 + i * 0.054;
      const end = start + 0.7;
      anims.push(
        createPausedAnim(letter, [
          { offset: 0, opacity: 0, transform: "translateY(0.14em)" },
          {
            offset: at(start),
            opacity: 0,
            transform: "translateY(0.14em)",
            easing: "cubic-bezier(.2,.65,.3,1)",
          },
          { offset: at(end), opacity: 1, transform: "translateY(0em)" },
          { offset: 1, opacity: 1, transform: "translateY(0em)" },
        ])
      );
    });

    // Top shade: 2.90 -> 3.70s, opacity 0 -> 1, ease-in-out
    anims.push(
      createPausedAnim(topShade, [
        { offset: 0, opacity: 0 },
        { offset: at(2.9), opacity: 0, easing: "ease-in-out" },
        { offset: at(3.7), opacity: 1 },
        { offset: 1, opacity: 1 },
      ])
    );

    // Back layer: 2.90 -> 4.30s, translateY 0 -> -1.5%
    anims.push(
      createPausedAnim(layerBack, [
        { offset: 0, transform: "translateY(0%)" },
        { offset: at(2.9), transform: "translateY(0%)", easing: "cubic-bezier(.45,0,.35,1)" },
        { offset: at(4.3), transform: "translateY(-1.5%)" },
        { offset: 1, transform: "translateY(-1.5%)" },
      ])
    );

    // Mid layer: 2.90 -> 4.30 (-4%), hold to 4.60, -> 6.90 (0%)
    anims.push(
      createPausedAnim(layerMid, [
        { offset: 0, transform: "translateY(0%)" },
        { offset: at(2.9), transform: "translateY(0%)", easing: "cubic-bezier(.45,0,.35,1)" },
        { offset: at(4.3), transform: "translateY(-4%)" },
        { offset: at(4.6), transform: "translateY(-4%)", easing: "cubic-bezier(.45,0,.55,1)" },
        { offset: at(6.9), transform: "translateY(0%)" },
        { offset: 1, transform: "translateY(0%)" },
      ])
    );

    // Headline block: 3.00 -> 4.80s, translateY 6% -> 0%
    anims.push(
      createPausedAnim(headline, [
        { offset: 0, transform: "translateY(6%)" },
        { offset: at(3.0), transform: "translateY(6%)", easing: "cubic-bezier(.3,0,.4,1)" },
        { offset: at(4.8), transform: "translateY(0%)" },
        { offset: 1, transform: "translateY(0%)" },
      ])
    );

    // Front layer: 3.35 -> 6.00 (-2.5%) -> 7.30 (0%)
    anims.push(
      createPausedAnim(layerFront, [
        { offset: 0, transform: "translateY(66%)" },
        { offset: at(3.35), transform: "translateY(66%)", easing: "cubic-bezier(.2,.5,.2,1)" },
        { offset: at(6.0), transform: "translateY(-2.5%)", easing: "cubic-bezier(.45,0,.55,1)" },
        { offset: at(7.3), transform: "translateY(0%)" },
        { offset: 1, transform: "translateY(0%)" },
      ])
    );

    return anims;
  }

  let introStarted = false;

  function startIntro() {
    if (introStarted) return;
    introStarted = true;

    const anims = buildAnimations();
    const startTime = performance.now();

    let tiltStarted = false;
    let tiltEnded = false;

    function tick(now) {
      const elapsedMs = Math.min(now - startTime, TOTAL_MS);
      const t = elapsedMs / 1000;

      for (let i = 0; i < anims.length; i++) {
        anims[i].currentTime = elapsedMs;
      }

      // Tilt video playback synced to 1.25s -> 2.85s
      if (t >= TILT_START && t < TILT_END) {
        const clipDur = tiltVideo.duration && Number.isFinite(tiltVideo.duration) ? tiltVideo.duration : 5.04;
        const baseRate = clipDur / TILT_WINDOW;
        const targetTime = ((t - TILT_START) / TILT_WINDOW) * clipDur;

        if (!tiltStarted) {
          tiltStarted = true;
          try {
            tiltVideo.currentTime = 0;
          } catch (_) {}
          tiltVideo.playbackRate = baseRate;
          const p = tiltVideo.play();
          if (p && typeof p.catch === "function") {
            p.catch(() => {});
          }
        } else {
          const drift = targetTime - tiltVideo.currentTime;
          const nudged = clamp(baseRate + drift * 2.5, baseRate * 0.85, baseRate * 1.2);
          tiltVideo.playbackRate = nudged;
        }
      } else if (t >= TILT_END && !tiltEnded) {
        tiltEnded = true;
        const clipDur = tiltVideo.duration && Number.isFinite(tiltVideo.duration) ? tiltVideo.duration : 5.04;
        tiltVideo.pause();
        try {
          if (Math.abs(tiltVideo.currentTime - clipDur) > 0.08) {
            tiltVideo.currentTime = Math.max(0, clipDur - 0.02);
          }
        } catch (_) {}
      }

      // Start rain loop at 2.40s
      if (t >= RAIN_START) {
        startRainLoop();
      }

      if (elapsedMs < TOTAL_MS) {
        requestAnimationFrame(tick);
      } else {
        hero.classList.remove("intro");
        document.body.classList.remove("is-intro-locked");
        opening.hidden = true;
        doors.hidden = true;
        opening.style.display = "none";
        doors.style.display = "none";
      }
    }

    requestAnimationFrame(tick);
  }

  function applyReducedMotionFinalState() {
    hero.classList.remove("intro");
    document.body.classList.remove("is-intro-locked");
    opening.hidden = true;
    doors.hidden = true;
    opening.style.display = "none";
    doors.style.display = "none";
    layerBack.style.transform = "translateY(-1.5%)";
    layerMid.style.transform = "translateY(0%)";
    layerFront.style.transform = "translateY(0%)";
    headline.style.transform = "translateY(0%)";
    topShade.style.opacity = "1";
    nav.style.opacity = "1";
    nav.style.transform = "translateY(0px)";
    kicker.style.opacity = "1";
    kicker.style.translate = "0 0";
    letters.forEach((l) => {
      l.style.opacity = "1";
      l.style.transform = "translateY(0em)";
    });
    tiltVideo.removeAttribute("src");
    tiltVideo.load();
    rainA.removeAttribute("src");
    rainA.load();
    rainB.removeAttribute("src");
    rainB.load();
  }

  function waitForImageElement(img) {
    return new Promise((resolve) => {
      if (img.complete && img.naturalWidth > 0) {
        resolve();
        return;
      }
      const done = () => resolve();
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    });
  }

  function waitForDoorImage() {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = DOOR_URL;
      if (img.complete && img.naturalWidth > 0) {
        resolve();
        return;
      }
      const done = () => resolve();
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    });
  }

  function waitForTiltReady() {
    return new Promise((resolve) => {
      if (tiltVideo.readyState >= 4) {
        resolve();
        return;
      }
      const done = () => resolve();
      tiltVideo.addEventListener("canplaythrough", done, { once: true });
      tiltVideo.addEventListener("error", done, { once: true });
    });
  }

  // Initial layout pass immediately, then refine once Inter font is ready
  updateLayout();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      cachedWidthPerEm = null;
      cachedBaselineRatio = null;
      updateLayout();
    });
  }

  window.addEventListener("resize", () => {
    updateLayout();
  });

  if (prefersReducedMotion) {
    applyReducedMotionFinalState();
    return;
  }

  // Failsafe starts intro at 5s regardless
  const failsafe = setTimeout(() => {
    startIntro();
  }, 5000);

  Promise.all([
    waitForDoorImage(),
    waitForImageElement(imgAerial),
    waitForImageElement(imgBack),
    waitForImageElement(imgMid),
    waitForImageElement(imgFront),
    waitForTiltReady(),
  ]).then(() => {
    clearTimeout(failsafe);
    setTimeout(startIntro, 120);
  });
})();
