/* ==========================================================================
   play with vivian — Interactive Storytelling & UI Engine (Vanilla JS)
   Matches original 16.4xvh scroll track, ~750ms rAF lerp, unified .world
   zoom matrix, Section 03 moving spotlight, and Section 04 3D projector beam
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Content & Section Specifications (Matched to Original Scroll Checkpoints)
     ------------------------------------------------------------------------ */
  const SECTIONS = [
    { id: "01", slug: "home", name: "home", anchorProgress: 0.0 },
    { id: "02", slug: "about", name: "about me", anchorProgress: 0.27 },
    { id: "03", slug: "videos", name: "my videos", anchorProgress: 0.48 },
    { id: "04", slug: "built", name: "things i've built", anchorProgress: 0.69 },
    { id: "05", slug: "say-hi", name: "say hi", anchorProgress: 0.97 },
  ];

  const PROJECTS = [
    {
      num: "01 / 04",
      title: "koi pond",
      desc: "my home page. 550k+ views on the reels about it.",
      primaryUrl: "https://playwithvivian.com/",
      links: [{ label: "playwithvivian.com \u2197", url: "https://playwithvivian.com/" }],
    },
    {
      num: "02 / 04",
      title: "photobooth",
      desc: "step inside, take a strip, keep it.",
      primaryUrl: "https://playwithvivian.com/photobooth",
      links: [{ label: "playwithvivian.com/photobooth \u2197", url: "https://playwithvivian.com/photobooth" }],
    },
    {
      num: "03 / 04",
      title: "where i've been",
      desc: "a globe of every place i've been.",
      primaryUrl: "https://playwithvivian.com/where-ive-been",
      links: [{ label: "playwithvivian.com/where-ive-been \u2197", url: "https://playwithvivian.com/where-ive-been" }],
    },
    {
      num: "04 / 04",
      title: "joie beauty",
      desc: "my beauty brand. built it to multi-six-figures.",
      primaryUrl: "https://joiebeauty.co/",
      links: [
        { label: "joiebeauty.co \u2197", url: "https://joiebeauty.co/" },
        { label: "@joiebeautyco \u2197", url: "https://www.instagram.com/joiebeautyco/" },
      ],
    },
  ];

  // Normalized center of circular glass lens inside assets/placeholders/slide-projector.png
  const LENS_NORM_X = 0.897;
  const LENS_NORM_Y = 0.554;

  /* ------------------------------------------------------------------------
     2. DOM References
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const preloader = document.getElementById("preloader");
  const scrollTrack = document.getElementById("scroll-track");
  const stage = document.getElementById("stage");

  const layerHero = document.getElementById("home");
  const world = document.getElementById("world");
  const heroHeadline = document.getElementById("hero-headline");
  const heroHardware = document.getElementById("hero-hardware");
  const heroCharWrap = document.getElementById("hero-character-wrap");
  const danceBtn = document.getElementById("vivian-dance-btn");
  const danceNotes = document.getElementById("dance-notes");

  const aboutStage = document.getElementById("about-stage");
  const aboutContent = document.getElementById("about-content");
  const aboutPara = document.getElementById("about-para");
  const aboutTokens = Array.from(aboutPara.querySelectorAll(":scope > .w, :scope > .ic"));
  const stickers = Array.from(aboutPara.querySelectorAll(".ic"));

  const fxFloorline = document.getElementById("fx-floorline");
  const floorDock = document.getElementById("sticker-floor-dock");
  const cascadeContainer = document.getElementById("cascade-drops");

  const layerVid = document.getElementById("instagram");
  const pvSpot = document.getElementById("pv-spot");
  const pvLeft = document.getElementById("pv-left");
  const viewCounterEl = document.getElementById("view-counter");
  const pvFx = document.getElementById("pv-fx");
  const podiumCols = Array.from(document.querySelectorAll(".pv-col"));
  const reelCards = Array.from(document.querySelectorAll(".pv-card"));
  const pillarLabels = Array.from(document.querySelectorAll(".pv-stat-lbl"));

  const layerProj = document.getElementById("built");
  const beamCanvas = document.getElementById("proj-beam-canvas");
  const beamCtx = beamCanvas.getContext("2d");
  const projCaption = document.getElementById("proj-caption");
  const projCounter = document.getElementById("proj-counter");
  const projTitle = document.getElementById("proj-title");
  const projDesc = document.getElementById("proj-desc");
  const projLinks = document.getElementById("proj-links");
  const projWall = document.getElementById("proj-wall");
  const projWallLink = document.getElementById("proj-wall-link");
  const projSlides = Array.from(document.querySelectorAll(".proj-slide"));
  const projHint = document.getElementById("proj-hint");
  const projectorBtn = document.getElementById("projector-btn");

  const layerContact = document.getElementById("say-hi");

  const soundKnob = document.getElementById("sound-knob");
  const soundLabel = document.getElementById("sound-label");

  const ipodNav = document.getElementById("ipod-nav");
  const ipodNowNum = document.getElementById("ipod-now-num");
  const ipodNowName = document.getElementById("ipod-now-name");
  const ipodRows = Array.from(document.querySelectorAll(".player-row"));
  const ipodWheel = document.getElementById("ipod-wheel");
  const ipodMenuBtn = document.getElementById("ipod-menu-btn");
  const ipodPrevBtn = document.getElementById("ipod-prev-btn");
  const ipodNextBtn = document.getElementById("ipod-next-btn");
  const ipodPlayBtn = document.getElementById("ipod-play-btn");
  const ipodCenterBtn = document.getElementById("ipod-center-btn");

  const cursorDot = document.getElementById("cursor-dot");
  const cursorDog = document.getElementById("cursor-dog");

  /* ------------------------------------------------------------------------
     3. Procedural Web Audio Foley & Ambient Pad (Toggled via Sound Knob)
     ------------------------------------------------------------------------ */
  const Sound = (() => {
    let ctx = null;
    let enabled = false;
    let ambientGain = null;
    let oscs = [];

    function ensureCtx() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === "suspended") ctx.resume();
      return ctx;
    }

    function startAmbient() {
      const c = ensureCtx();
      if (!c || ambientGain) return;
      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;

      ambientGain = c.createGain();
      ambientGain.gain.setValueAtTime(0.0001, c.currentTime);
      ambientGain.gain.exponentialRampToValueAtTime(0.022, c.currentTime + 1.2);

      const freqs = [174.61, 220.0, 261.63, 329.63, 392.0];
      oscs = freqs.map((f, idx) => {
        const o = c.createOscillator();
        o.type = idx % 2 === 0 ? "sine" : "triangle";
        o.frequency.value = f;
        o.detune.value = (idx - 2) * 3.5;
        o.connect(filter);
        o.start();
        return o;
      });

      filter.connect(ambientGain);
      ambientGain.connect(c.destination);
    }

    function stopAmbient() {
      if (!ctx || !ambientGain) return;
      const g = ambientGain;
      const activeOscs = oscs;
      ambientGain = null;
      oscs = [];
      g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
      setTimeout(() => {
        activeOscs.forEach((o) => {
          try { o.stop(); } catch (_) {}
        });
        try { g.disconnect(); } catch (_) {}
      }, 900);
    }

    function clickTick(pitch = 1150) {
      if (!enabled) return;
      const c = ensureCtx();
      if (!c) return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(pitch, c.currentTime);
      o.frequency.exponentialRampToValueAtTime(320, c.currentTime + 0.022);
      g.gain.setValueAtTime(0.06, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.024);
      o.connect(g);
      g.connect(c.destination);
      o.start();
      o.stop(c.currentTime + 0.026);
    }

    function pop(up = false) {
      if (!enabled) return;
      const c = ensureCtx();
      if (!c) return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(up ? 380 : 620, c.currentTime);
      o.frequency.exponentialRampToValueAtTime(up ? 740 : 290, c.currentTime + 0.11);
      g.gain.setValueAtTime(0.075, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);
      o.connect(g);
      g.connect(c.destination);
      o.start();
      o.stop(c.currentTime + 0.13);
    }

    function projectorClack() {
      if (!enabled) return;
      ensureCtx();
      clickTick(480);
      setTimeout(() => clickTick(860), 62);
    }

    function danceChime() {
      if (!enabled) return;
      const c = ensureCtx();
      if (!c) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        const t0 = c.currentTime + i * 0.09;
        o.type = "sine";
        o.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.05, t0);
        g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.24);
        o.connect(g);
        g.connect(c.destination);
        o.start(t0);
        o.stop(t0 + 0.25);
      });
    }

    function toggle() {
      enabled = !enabled;
      if (enabled) {
        startAmbient();
        clickTick(1320);
      } else {
        stopAmbient();
      }
      return enabled;
    }

    return { toggle, clickTick, pop, projectorClack, danceChime };
  })();

  soundKnob.addEventListener("click", () => {
    const on = Sound.toggle();
    soundKnob.classList.toggle("on", on);
    soundKnob.setAttribute("aria-pressed", String(on));
    soundLabel.textContent = on ? "sound on" : "sound off";
  });

  /* ------------------------------------------------------------------------
     4. Responsive Viewport, .world Laptop Quad & Beam Canvas Sizing
     ------------------------------------------------------------------------ */
  let isPhone = false;
  let isNarrowPhone = false;
  let stageW = 1440;
  let stageH = 900;

  // Unified .world resting transform metrics for #about-stage
  let lap = {
    x: 548,
    y: 553.32,
    w: 344.02,
    h: 215.01,
    s0: 0.2389,
    restX: 548,
    restY: 553.32,
    clipTop: 0,
    clipBottom: 0,
  };

  const droppedStickers = new Map();

  function pruneFloorDock() {
    const maxDocked = isPhone ? 1 : 4;
    while (droppedStickers.size > maxDocked) {
      const oldestKey = droppedStickers.keys().next().value;
      const oldest = droppedStickers.get(oldestKey);
      if (!oldest) break;
      oldest.el.remove();
      oldest.btn.classList.remove("dropped");
      droppedStickers.delete(oldestKey);
    }
  }

  function updateLayoutMetrics() {
    const vw = stage.clientWidth || document.documentElement.clientWidth || window.innerWidth;
    const vh = stage.clientHeight || document.documentElement.clientHeight || window.innerHeight;
    stageW = vw;
    stageH = vh;

    // Exact 16.4x viewportHeight virtual scroll track matching original (14,760px at 900px, 13,316.8px at 812px)
    scrollTrack.style.height = `${Math.round(vh * 16.4)}px`;

    // Original breakpoint behavior: <770px width or tall portrait aspect <0.72 activates html.phone
    isPhone = vw < 768 || vw / vh < 0.72;
    isNarrowPhone = vw < 520;
    root.classList.toggle("phone", isPhone);
    root.classList.toggle("narrow-phone", isNarrowPhone);

    pillarLabels.forEach((lbl) => {
      lbl.textContent = isPhone ? lbl.dataset.cat : "VIEWS";
    });

    // Compute 16:10 laptop screen quad inside .world
    let w, h, x, y;
    if (!isPhone) {
      // Desktop & split-pane (770px..2560px+): keep laptop generously readable & clear of right iPod
      w = Math.max(336, Math.min(vw * 0.2389, vh * 0.42));
      if (vw < 1020) {
        // On split-pane viewports (like 760x900..1000x900), center laptop cleanly above/left of iPod
        w = Math.min(340, vw * 0.45);
      }
      h = w / 1.6;
      x = (vw - w) * 0.5;
      y = vw < 1020 ? vh * 0.585 : vh * 0.6148;
    } else {
      // Mobile / tall portrait
      w = Math.min(vw * 0.58, 248);
      h = w / 1.6;
      x = (vw - w) * 0.5;
      y = vh * 0.555;
    }

    const s0 = w / vw;
    let restX = x;
    let restY;
    let aboutFs;

    if (!isNarrowPhone) {
      // Center .about-stage vertically on the laptop screen center so all 9 lines sit dead-center & unclipped
      restY = y + (h - vh * s0) * 0.5;
      // Scale font-size proportionally to min(vw, vh*1.6) so all 9 lines fit 70% of the 16:10 screen height
      const effW = Math.min(vw, vh * 1.6);
      aboutFs = Math.max(20, Math.min(58.63, effW * 0.0392));
    } else {
      // Narrow phone (<520px, e.g. 375x812): align top of bio paragraph cleanly inside top of laptop bezel
      aboutFs = Math.max(21, Math.min(26.6, vw * 0.068));
      const topPadInStage = 46;
      restY = y - topPadInStage * s0;
    }

    // Mathematical bezel-exact clip bounds: visible region of .about-stage at z=0 maps to [y, y + h]
    const clipTop = Math.max(0, (y - restY) / s0);
    const clipBottom = Math.max(0, vh - (y + h - restY) / s0);

    lap = { x, y, w, h, s0, restX, restY, clipTop, clipBottom };

    root.style.setProperty("--stage-w", `${vw}px`);
    root.style.setProperty("--stage-h", `${vh}px`);
    root.style.setProperty("--lap-x", `${x.toFixed(2)}px`);
    root.style.setProperty("--lap-y", `${y.toFixed(2)}px`);
    root.style.setProperty("--lap-w", `${w.toFixed(2)}px`);
    root.style.setProperty("--lap-h", `${h.toFixed(2)}px`);
    root.style.setProperty("--about-fs", `${aboutFs.toFixed(2)}px`);

    // Lock #about-stage at its constant resting quad inside .world
    aboutStage.style.transform = `translate3d(${restX.toFixed(2)}px, ${restY.toFixed(2)}px, 0) scale(${s0.toFixed(6)})`;

    // Resize volumetric projector beam canvas
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    beamCanvas.width = Math.round(vw * dpr);
    beamCanvas.height = Math.round(vh * dpr);
    beamCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    updateProjectorLensOrigin();
    updateSpotlightPosition();
  }

  function updateProjectorLensOrigin() {
    const pRect = projectorBtn.getBoundingClientRect();
    const wRect = projWall.getBoundingClientRect();
    if (pRect.width > 0 && wRect.width > 0) {
      const lx = pRect.left + pRect.width * LENS_NORM_X;
      const ly = pRect.top + pRect.height * LENS_NORM_Y;
      const ox = lx - wRect.left;
      const oy = ly - wRect.top;
      projWall.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
    }
  }

  window.addEventListener("resize", () => {
    updateLayoutMetrics();
    pruneFloorDock();
    renderTimeline(smoothProgress, true);
  });

  /* ------------------------------------------------------------------------
     5. Hero Character Head Parallax & Dance Interaction
     ------------------------------------------------------------------------ */
  let activeSectionIndex = 0;

  window.addEventListener("pointermove", (e) => {
    if (activeSectionIndex !== 0 || isPhone) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    heroCharWrap.style.setProperty("--head-x", `${(nx * 5.5).toFixed(2)}px`);
    heroCharWrap.style.setProperty("--head-y", `${(ny * 3.5).toFixed(2)}px`);
    heroCharWrap.style.setProperty("--head-rot", `${(nx * 1.35).toFixed(2)}deg`);
  });

  danceBtn.addEventListener("click", () => {
    Sound.danceChime();
    heroCharWrap.classList.remove("dancing");
    void heroCharWrap.offsetWidth;
    heroCharWrap.classList.add("dancing");

    const glyphs = ["\u266A", "\u266B", "\u2726", "\u266A"];
    glyphs.forEach((g, idx) => {
      setTimeout(() => {
        const note = document.createElement("span");
        note.className = "dance-note";
        note.textContent = g;
        note.style.left = `${34 + Math.random() * 32}%`;
        note.style.top = `${18 + Math.random() * 16}%`;
        note.style.setProperty("--nx", `${(Math.random() - 0.5) * 68}px`);
        note.style.setProperty("--nr", `${(Math.random() - 0.5) * 38}deg`);
        danceNotes.appendChild(note);
        setTimeout(() => note.remove(), 1200);
      }, idx * 140);
    });
  });

  heroCharWrap.addEventListener("animationend", () => {
    heroCharWrap.classList.remove("dancing");
  });

  /* ------------------------------------------------------------------------
     6. Section 02 · About Me — Interactive Click-to-Drop & Scroll Cascade
     ------------------------------------------------------------------------ */
  stickers.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.id;

      if (droppedStickers.has(id)) {
        const existing = droppedStickers.get(id);
        existing.el.remove();
        droppedStickers.delete(id);
        btn.classList.remove("dropped");
        Sound.pop(true);
        return;
      }

      const maxDocked = isPhone ? 1 : 4;
      if (droppedStickers.size >= maxDocked) {
        const oldestKey = droppedStickers.keys().next().value;
        const oldest = droppedStickers.get(oldestKey);
        if (oldest) {
          oldest.el.remove();
          oldest.btn.classList.remove("dropped");
          droppedStickers.delete(oldestKey);
        }
      }

      btn.classList.add("dropped");
      Sound.pop(false);

      const item = document.createElement("div");
      item.className = "floor-item";

      if (btn.dataset.links) {
        try {
          const links = JSON.parse(btn.dataset.links);
          if (Array.isArray(links) && links.length) {
            const linksWrap = document.createElement("div");
            linksWrap.className = "cap-links";
            links.forEach((lnk) => {
              const a = document.createElement("a");
              a.className = "hit";
              a.href = lnk.url;
              a.target = "_blank";
              a.rel = "noopener";
              a.textContent = lnk.label;
              linksWrap.appendChild(a);
            });
            item.appendChild(linksWrap);
          }
        } catch (_) {}
      }

      if (btn.dataset.caption) {
        const cap = document.createElement("div");
        cap.className = "caption";
        cap.textContent = btn.dataset.caption;
        item.appendChild(cap);
      }

      const art = document.createElement("button");
      art.type = "button";
      art.className = "floor-item-art hit";
      art.setAttribute("aria-label", `Return ${btn.dataset.caption || "sticker"} to bio`);
      art.innerHTML = btn.innerHTML;
      art.addEventListener("click", () => {
        item.remove();
        droppedStickers.delete(id);
        btn.classList.remove("dropped");
        Sound.pop(true);
      });
      item.appendChild(art);

      floorDock.appendChild(item);
      droppedStickers.set(id, { el: item, btn });
    });
  });

  // Pre-build 8 scroll-cascade sticker badges for the 30% -> 36% gravity drop onto .floorline
  const cascadeBadges = stickers.map((btn, i) => {
    const el = document.createElement("div");
    el.className = "cascade-badge";
    el.innerHTML = btn.innerHTML;
    cascadeContainer.appendChild(el);
    return {
      el,
      btn,
      slotFrac: 0.14 + (i / Math.max(1, stickers.length - 1)) * 0.72,
      spinDeg: (i % 2 === 0 ? 1 : -1) * (14 + (i * 7) % 22),
      delay: (i * 0.045) % 0.24,
    };
  });

  /* ------------------------------------------------------------------------
     7. Section 03 · My Videos — Dynamic Overhead Spotlight & Reel Timer Loop
     ------------------------------------------------------------------------ */
  let activeReelIdx = 0;
  let reelInterval = null;
  let hoveredReelIdx = -1;
  let particleTimer = null;

  function updateSpotlightPosition() {
    const col = podiumCols[activeReelIdx];
    if (!col) return;
    const rect = col.getBoundingClientRect();
    if (rect.width > 0) {
      const centerX = rect.left + rect.width * 0.5;
      pvSpot.style.setProperty("--spot-x", `${centerX.toFixed(1)}px`);
    }
  }

  function setPlayingReel(idx) {
    activeReelIdx = idx;
    reelCards.forEach((card, i) => {
      if (i === idx) {
        card.classList.remove("playing");
        void card.offsetWidth;
        card.classList.add("playing");
      } else {
        card.classList.remove("playing");
      }
    });
    updateSpotlightPosition();
  }

  function startVideoShowcaseLoop() {
    if (!reelInterval) {
      setPlayingReel(activeReelIdx);
      reelInterval = setInterval(() => {
        if (hoveredReelIdx === -1) {
          setPlayingReel((activeReelIdx + 1) % reelCards.length);
        }
      }, 4200);
    }
    if (!particleTimer) {
      particleTimer = setInterval(spawnVideoParticle, 750);
    }
  }

  function stopVideoShowcaseLoop() {
    if (reelInterval) {
      clearInterval(reelInterval);
      reelInterval = null;
    }
    if (particleTimer) {
      clearInterval(particleTimer);
      particleTimer = null;
    }
  }

  function spawnVideoParticle() {
    if (activeSectionIndex !== 2) return;
    const el = document.createElement("span");
    el.className = "pv-particle";
    const isHeart = Math.random() > 0.45;
    el.innerHTML = isHeart
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20.5s-7.5-4.6-9.5-9.3C1.1 7.8 3.4 4.5 7 4.5c2.1 0 3.8 1.2 5 2.8 1.2-1.6 2.9-2.8 5-2.8 3.6 0 5.9 3.3 4.5 6.7-2 4.7-9.5 9.3-9.5 9.3z"/></svg>`
      : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="6,4 20,12 6,20"/></svg>`;
    el.style.left = `${44 + Math.random() * 42}%`;
    el.style.setProperty("--dx", `${(Math.random() - 0.5) * 60}px`);
    el.style.setProperty("--dr", `${(Math.random() - 0.5) * 36}deg`);
    el.style.setProperty("--dur", `${5.2 + Math.random() * 2.8}s`);
    pvFx.appendChild(el);
    setTimeout(() => el.remove(), 8200);
  }

  reelCards.forEach((card, idx) => {
    card.addEventListener("pointerenter", () => {
      hoveredReelIdx = idx;
      setPlayingReel(idx);
    });
    card.addEventListener("pointerleave", () => {
      hoveredReelIdx = -1;
    });
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--sx", `${x.toFixed(1)}%`);
      card.style.setProperty("--sy", `${y.toFixed(1)}%`);
    });
  });

  /* ------------------------------------------------------------------------
     8. Section 04 · Things I've Built — 3D Projector, Slide Gate & Canvas Beam
     ------------------------------------------------------------------------ */
  let currentSlideIdx = 0;
  let lastScrollSlideBand = 0;
  let beamIntensity = 0;

  // 30 drifting dust motes rendered inside the volumetric light cone
  const dustParticles = Array.from({ length: 30 }, () => ({
    u: Math.random(),
    v: Math.random(),
    r: 0.9 + Math.random() * 1.7,
    speedU: (Math.random() - 0.5) * 0.035,
    speedV: -0.02 - Math.random() * 0.045,
    phase: Math.random() * Math.PI * 2,
  }));

  function setProjectSlide(nextIdx, fromClick = false) {
    const idx = ((nextIdx % PROJECTS.length) + PROJECTS.length) % PROJECTS.length;
    if (idx === currentSlideIdx && !fromClick) return;
    currentSlideIdx = idx;

    if (fromClick) {
      Sound.projectorClack();
      projectorBtn.classList.remove("clicking");
      void projectorBtn.offsetWidth;
      projectorBtn.classList.add("clicking");
    }

    const p = PROJECTS[idx];
    projCounter.textContent = p.num;
    projTitle.textContent = p.title;
    projDesc.textContent = p.desc;
    projWallLink.href = p.primaryUrl;
    projWallLink.setAttribute("aria-label", `Open projected project: ${p.title}`);

    projLinks.innerHTML = "";
    p.links.forEach((lnk) => {
      const a = document.createElement("a");
      a.className = "proj-pill hit";
      a.href = lnk.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = lnk.label;
      projLinks.appendChild(a);
    });

    projSlides.forEach((img, i) => {
      const isTarget = i === idx;
      img.classList.remove("entering");
      img.classList.toggle("active", isTarget);
      if (isTarget) {
        void img.offsetWidth;
        img.classList.add("entering");
      }
    });
  }

  projectorBtn.addEventListener("click", () => {
    setProjectSlide(currentSlideIdx + 1, true);
  });

  projectorBtn.addEventListener("animationend", () => {
    projectorBtn.classList.remove("clicking");
  });

  function drawProjectorBeam(dt, nowMs) {
    beamCtx.clearRect(0, 0, stageW, stageH);
    if (beamIntensity <= 0.01) return;

    const pRect = projectorBtn.getBoundingClientRect();
    const wRect = projWall.getBoundingClientRect();
    if (pRect.width <= 0 || wRect.width <= 0) return;

    const lx = pRect.left + pRect.width * LENS_NORM_X;
    const ly = pRect.top + pRect.height * LENS_NORM_Y;
    const lensR = Math.max(8, pRect.width * 0.062);

    // Determine outer tangent corners of .proj-wall from lens (lx, ly)
    const corners = [
      { x: wRect.left, y: wRect.top },
      { x: wRect.right, y: wRect.top },
      { x: wRect.right, y: wRect.bottom },
      { x: wRect.left, y: wRect.bottom },
    ];
    const wcx = (wRect.left + wRect.right) * 0.5;
    const wcy = (wRect.top + wRect.bottom) * 0.5;
    const baseAngle = Math.atan2(wcy - ly, wcx - lx);

    let minDiff = Infinity;
    let maxDiff = -Infinity;
    let cA = corners[0];
    let cB = corners[2];

    corners.forEach((c) => {
      let d = Math.atan2(c.y - ly, c.x - lx) - baseAngle;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      if (d < minDiff) {
        minDiff = d;
        cA = c;
      }
      if (d > maxDiff) {
        maxDiff = d;
        cB = c;
      }
    });

    const perpAngle = baseAngle + Math.PI * 0.5;
    const lAx = lx - Math.cos(perpAngle) * lensR;
    const lAy = ly - Math.sin(perpAngle) * lensR;
    const lBx = lx + Math.cos(perpAngle) * lensR;
    const lBy = ly + Math.sin(perpAngle) * lensR;

    // Subtle realistic warm projector lamp flicker
    const flicker = 0.96 + 0.04 * Math.sin(nowMs * 0.017) * Math.cos(nowMs * 0.029);
    const alpha = beamIntensity * flicker;

    beamCtx.save();

    // 1. Soft volumetric trapezoid cone
    const grad = beamCtx.createLinearGradient(lx, ly, wcx, wcy);
    grad.addColorStop(0, `rgba(252, 238, 246, ${(0.28 * alpha).toFixed(3)})`);
    grad.addColorStop(0.28, `rgba(236, 220, 238, ${(0.14 * alpha).toFixed(3)})`);
    grad.addColorStop(0.75, `rgba(220, 208, 232, ${(0.055 * alpha).toFixed(3)})`);
    grad.addColorStop(1, `rgba(220, 208, 232, ${(0.018 * alpha).toFixed(3)})`);

    beamCtx.save();
    if ("filter" in beamCtx) {
      beamCtx.filter = "blur(11px)";
    }
    beamCtx.beginPath();
    beamCtx.moveTo(lAx, lAy);
    beamCtx.lineTo(cA.x, cA.y);
    beamCtx.lineTo(cB.x, cB.y);
    beamCtx.lineTo(lBx, lBy);
    beamCtx.closePath();
    beamCtx.fillStyle = grad;
    beamCtx.fill();

    // Warm bright optical flare at lens exit
    const lensFlare = beamCtx.createRadialGradient(lx, ly, 1, lx, ly, lensR * 2.6);
    lensFlare.addColorStop(0, `rgba(255, 248, 252, ${(0.46 * alpha).toFixed(3)})`);
    lensFlare.addColorStop(1, "rgba(255, 240, 248, 0)");
    beamCtx.fillStyle = lensFlare;
    beamCtx.beginPath();
    beamCtx.arc(lx, ly, lensR * 2.6, 0, Math.PI * 2);
    beamCtx.fill();
    beamCtx.restore();

    // 2. Drifting dust bokeh motes clipped strictly inside the light beam
    beamCtx.beginPath();
    beamCtx.moveTo(lAx, lAy);
    beamCtx.lineTo(cA.x, cA.y);
    beamCtx.lineTo(cB.x, cB.y);
    beamCtx.lineTo(lBx, lBy);
    beamCtx.closePath();
    beamCtx.clip();

    dustParticles.forEach((m) => {
      m.u += m.speedU * dt;
      m.v += m.speedV * dt;
      if (m.u < 0.04) m.u = 0.94;
      if (m.u > 0.96) m.u = 0.06;
      if (m.v < 0) m.v = 1;
      if (m.v > 1) m.v = 0;

      // Bilinear interpolation inside beam trapezoid [lens -> wall]
      const t = 0.04 + m.u * 0.72; // concentrate dust near warm projector beam mouth
      const topX = lAx + (cA.x - lAx) * t;
      const topY = lAy + (cA.y - lAy) * t;
      const botX = lBx + (cB.x - lBx) * t;
      const botY = lBy + (cB.y - lBy) * t;
      const px = topX + (botX - topX) * m.v;
      const py = topY + (botY - topY) * m.v;

      const twinkle = 0.45 + 0.55 * Math.sin(nowMs * 0.003 + m.phase);
      const distFade = 1 - t * 0.75;
      const mAlpha = alpha * twinkle * distFade * 0.52;

      beamCtx.fillStyle = `rgba(255, 244, 250, ${mAlpha.toFixed(3)})`;
      beamCtx.beginPath();
      beamCtx.arc(px, py, m.r, 0, Math.PI * 2);
      beamCtx.fill();
    });

    beamCtx.restore();
  }

  /* ------------------------------------------------------------------------
     9. Master Scroll Timeline & Exponential rAF Lerp (~750ms Settle)
     ------------------------------------------------------------------------ */
  let targetProgress = 0;
  let smoothProgress = 0;
  let lastRafTime = performance.now();

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function remap(v, a, b) {
    return clamp01((v - a) / (b - a));
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function lerpColor(rgbA, rgbB, t) {
    const r = Math.round(rgbA[0] + (rgbB[0] - rgbA[0]) * t);
    const g = Math.round(rgbA[1] + (rgbB[1] - rgbA[1]) * t);
    const b = Math.round(rgbA[2] + (rgbB[2] - rgbA[2]) * t);
    return `rgb(${r}, ${g}, ${b})`;
  }

  const COL_IVORY = [242, 236, 226];
  const COL_ABOUT = [244, 231, 234];
  const COL_MIST = [228, 229, 234];
  const COL_DARK = [21, 18, 23];

  function getMaxScroll() {
    return Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
  }

  function syncTargetFromScroll() {
    targetProgress = clamp01(window.scrollY / getMaxScroll());
  }

  window.addEventListener("scroll", syncTargetFromScroll, { passive: true });

  function scrollToSection(index) {
    const clamped = Math.max(0, Math.min(SECTIONS.length - 1, index));
    const destY = SECTIONS[clamped].anchorProgress * getMaxScroll();
    window.scrollTo({ top: destY, behavior: "smooth" });
    Sound.clickTick(1080);
  }

  function updateActiveSectionUI(secIdx) {
    if (secIdx === activeSectionIndex) return;
    activeSectionIndex = secIdx;

    const sec = SECTIONS[secIdx];
    stage.dataset.section = sec.id;
    ipodNowNum.textContent = sec.id;
    ipodNowName.textContent = sec.name;

    ipodWheel.setAttribute("aria-valuenow", String(secIdx + 1));
    ipodWheel.setAttribute("aria-valuetext", `${sec.id} · ${sec.name}`);

    ipodRows.forEach((row, i) => {
      row.classList.toggle("active", i === secIdx);
    });

    if (secIdx === 2) {
      startVideoShowcaseLoop();
      requestAnimationFrame(updateSpotlightPosition);
    } else {
      stopVideoShowcaseLoop();
    }

    if (secIdx === 3) {
      requestAnimationFrame(updateProjectorLensOrigin);
    }
  }

  function renderTimeline(p) {
    // 1. Active section label on iPod (matches original checkpoint boundaries)
    let secIdx = 0;
    if (p < 0.075) {
      secIdx = 0; // 01 · home
    } else if (p < 0.385) {
      secIdx = 1; // 02 · about me
    } else if (p < 0.61) {
      secIdx = 2; // 03 · my videos
    } else if (p < 0.895) {
      secIdx = 3; // 04 · things i've built
    } else {
      secIdx = 4; // 05 · say hi
    }
    updateActiveSectionUI(secIdx);

    // 2. Continuous #stage RGB background color curve across 0% -> 100%
    if (p < 0.08) {
      stage.style.backgroundColor = "rgb(242, 236, 226)";
    } else if (p < 0.105) {
      stage.style.backgroundColor = lerpColor(COL_IVORY, COL_ABOUT, remap(p, 0.08, 0.105));
    } else if (p < 0.335) {
      stage.style.backgroundColor = "rgb(244, 231, 234)";
    } else if (p < 0.355) {
      stage.style.backgroundColor = lerpColor(COL_ABOUT, COL_MIST, remap(p, 0.335, 0.355));
    } else if (p < 0.388) {
      stage.style.backgroundColor = lerpColor(COL_MIST, COL_DARK, easeInOutCubic(remap(p, 0.355, 0.388)));
    } else if (p < 0.875) {
      stage.style.backgroundColor = "rgb(21, 18, 23)";
    } else if (p < 0.94) {
      stage.style.backgroundColor = lerpColor(COL_DARK, COL_IVORY, easeInOutCubic(remap(p, 0.875, 0.94)));
    } else {
      stage.style.backgroundColor = "rgb(242, 236, 226)";
    }

    // 3. Section 01 & 02 — Unified .world Camera Zoom + Word Illumination + 30%–36% Sticker Cascade
    const inHeroAbout = p < 0.388;
    layerHero.classList.toggle("on", inHeroAbout);
    layerHero.classList.toggle("live", p < 0.32);

    if (inHeroAbout) {
      // Hero headline fades out across 1.2% -> 3.8%
      const headAlpha = 1 - remap(p, 0.012, 0.038);
      heroHeadline.style.opacity = headAlpha.toFixed(3);
      heroHeadline.style.visibility = headAlpha <= 0.01 ? "hidden" : "visible";

      // Unified .world zoom from laptop screen quad (1.5% -> 9.5%)
      const z = easeInOutCubic(remap(p, 0.015, 0.095));
      const curScale = lap.s0 + (1 - lap.s0) * z;
      const ws = curScale / lap.s0;
      const tx = lap.restX * (1 - z - ws);
      const ty = lap.restY * (1 - z - ws);

      if (z <= 0.0001) {
        world.style.transform = "none";
      } else {
        world.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${ws.toFixed(5)})`;
      }

      // Bezel-exact clip-path clears smoothly to none when zoom finishes
      if ((lap.clipTop > 0.2 || lap.clipBottom > 0.2) && z < 0.998) {
        const ct = (lap.clipTop * (1 - z)).toFixed(2);
        const cb = (lap.clipBottom * (1 - z)).toFixed(2);
        const rad = ((1 - z) * 4).toFixed(1);
        aboutStage.style.clipPath = `inset(${ct}px 0px ${cb}px 0px round ${rad}px)`;
      } else {
        aboutStage.style.clipPath = "none";
      }

      // Character & laptop hardware fade out cleanly at 8.2% -> 10.2% (already outside viewport edges)
      const hwAlpha = 1 - remap(p, 0.082, 0.102);
      heroHardware.style.opacity = hwAlpha.toFixed(3);
      heroHardware.style.visibility = hwAlpha <= 0.01 ? "hidden" : "visible";

      aboutStage.classList.toggle("interactive", z > 0.92 && p < 0.305);

      // Word-by-word bio illumination across 9.5% -> 28%
      const revealT = remap(p, 0.095, 0.28);
      const baseLit = 4; // "hi, i'm [avatar] vivian," lit inside laptop at rest
      const litCount = baseLit + Math.floor(revealT * (aboutTokens.length - baseLit + 1));
      for (let i = 0; i < aboutTokens.length; i++) {
        aboutTokens[i].classList.toggle("lit", i < litCount);
      }

      // Transition 02 -> 03 (30% -> 36.5%): Bio clears & 8 stickers drop with gravity onto .floorline
      const exitParaAlpha = (1 - remap(p, 0.31, 0.352)) * (1 - remap(p, 0.352, 0.382));
      aboutContent.style.opacity = exitParaAlpha.toFixed(3);

      const roomFade = 1 - remap(p, 0.335, 0.382);
      aboutStage.style.opacity = roomFade.toFixed(3);
    }

    // FX Layer: Glowing Floorline & Gravity Sticker Cascade (active in Section 02 & 30%–37% exit)
    const floorIn = remap(p, 0.085, 0.11);
    const floorOut = 1 - remap(p, 0.362, 0.386);
    const floorAlpha = Math.min(floorIn, floorOut);
    fxFloorline.style.opacity = floorAlpha.toFixed(3);
    floorDock.style.opacity = (Math.min(floorIn, 1 - remap(p, 0.305, 0.33))).toFixed(3);

    const inCascade = p >= 0.298 && p <= 0.385;
    if (inCascade) {
      const floorY = stageH - (isPhone ? 158 : 66) - 26;
      const casGlobalT = remap(p, 0.30, 0.362);
      const casFadeOut = 1 - remap(p, 0.362, 0.384);

      cascadeBadges.forEach((b) => {
        b.btn.classList.add("cascading");
        const localT = clamp01((casGlobalT - b.delay) / (1 - b.delay));
        const grav = localT * localT;
        const startX = stageW * b.slotFrac;
        const startY = stageH * 0.36 + (b.slotFrac * 110);
        const curY = startY + (floorY - startY) * Math.min(1, grav * 1.08);
        const rot = b.spinDeg * localT;
        b.el.style.opacity = (clamp01(localT * 4) * casFadeOut).toFixed(3);
        b.el.style.transform = `translate3d(${startX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      });
    } else {
      cascadeBadges.forEach((b) => {
        b.btn.classList.remove("cascading");
        if (b.el.style.opacity !== "0") b.el.style.opacity = "0";
      });
    }

    // 4. Section 03 · My Videos (38.5% -> 60.5%)
    const inVid = p >= 0.382 && p < 0.608;
    layerVid.classList.toggle("on", inVid);
    layerVid.classList.toggle("live", p >= 0.398 && p < 0.582);

    if (inVid) {
      const vidEnter = easeOutCubic(remap(p, 0.386, 0.425));
      const vidExit = 1 - remap(p, 0.578, 0.606);
      const vidAlpha = Math.min(vidEnter, vidExit);
      layerVid.style.opacity = vidAlpha.toFixed(3);

      // Left column subtle rise
      const leftY = (1 - vidEnter) * 20 - (1 - vidExit) * 14;
      pvLeft.style.transform = `translate3d(0, ${leftY.toFixed(1)}px, 0)`;

      // Staggered podium columns entrance (matches original 40%–42.5% stagger)
      const colRanges = [
        [0.39, 0.42],
        [0.395, 0.428],
        [0.404, 0.436],
      ];
      podiumCols.forEach((col, idx) => {
        const cIn = easeOutCubic(remap(p, colRanges[idx][0], colRanges[idx][1]));
        const yOff = idx === 1 ? (1 - cIn) * -95 : (1 - cIn) * 32;
        col.style.opacity = (cIn * vidExit).toFixed(3);
        col.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0)`;
      });

      // Scroll-scrubbed view counter: 2,018,718 at 39.5% -> 2,643,123 at 46%
      const countT = easeOutCubic(remap(p, 0.395, 0.46));
      const countVal = Math.round(2018718 + (2643123 - 2018718) * countT);
      viewCounterEl.textContent = countVal.toLocaleString("en-US");
    }

    // 5. Section 04 · Things I've Built (60% -> 90.5%)
    const inProj = p >= 0.598 && p < 0.91;
    layerProj.classList.toggle("on", inProj);
    layerProj.classList.toggle("live", p >= 0.625 && p < 0.885);

    if (inProj) {
      layerProj.style.opacity = "1";

      // Projector rises in first (60% -> 63%) and fades out at exit (88% -> 90.8%)
      const projIn = easeOutCubic(remap(p, 0.60, 0.632));
      const projOut = 1 - remap(p, 0.88, 0.908);
      const projVis = Math.min(projIn, projOut);
      const projY = (1 - projIn) * 14;
      projectorBtn.style.opacity = projVis.toFixed(3);
      projectorBtn.style.transform = `translate3d(0, ${projY.toFixed(1)}px, 0)`;
      projHint.style.opacity = (projVis * 0.72).toFixed(3);

      // Projection wall scales out from the projector lens (62% -> 65.2%) & retracts back to lens (86.5% -> 89.8%)
      const wallIn = easeOutCubic(remap(p, 0.62, 0.652));
      const wallOut = easeInOutCubic(1 - remap(p, 0.865, 0.898));
      const wallAlpha = Math.min(wallIn, wallOut);
      const wallScale = 0.935 + 0.065 * wallAlpha;
      projWall.style.opacity = wallAlpha.toFixed(3);
      projWall.style.transform = `scale(${wallScale.toFixed(4)})`;

      // Volumetric beam intensity matches wall projection
      beamIntensity = wallAlpha;

      // Top-left caption enters at 63.5% -> 66% and fades at 86% -> 88.8%
      const capAlpha = Math.min(easeOutCubic(remap(p, 0.635, 0.66)), 1 - remap(p, 0.86, 0.888));
      projCaption.style.opacity = capAlpha.toFixed(3);

      // Scroll-driven slide bands (65%..86%): 01/04 -> 02/04 -> 03/04 -> 04/04
      if (p >= 0.645 && p <= 0.865) {
        let band = 0;
        if (p < 0.72) band = 0;
        else if (p < 0.775) band = 1;
        else if (p < 0.815) band = 2;
        else band = 3;

        if (band !== lastScrollSlideBand) {
          lastScrollSlideBand = band;
          setProjectSlide(band, false);
        }
      }
    } else {
      beamIntensity = 0;
    }

    // 6. Section 05 · Say Hi (89.5% -> 100%)
    const inContact = p >= 0.892;
    layerContact.classList.toggle("on", inContact);
    layerContact.classList.toggle("live", p >= 0.905);
    if (inContact) {
      const contactAlpha = easeOutCubic(remap(p, 0.892, 0.94));
      layerContact.style.opacity = contactAlpha.toFixed(3);
    }
  }

  function rafLoop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastRafTime) / 1000));
    lastRafTime = now;

    // Exponential decay lerp (~750ms settle time matching original site inertia)
    const diff = targetProgress - smoothProgress;
    if (Math.abs(diff) > 0.00004) {
      const alpha = 1 - Math.exp(-dt * 7.8);
      smoothProgress += diff * alpha;
      renderTimeline(smoothProgress);
    } else if (smoothProgress !== targetProgress) {
      smoothProgress = targetProgress;
      renderTimeline(smoothProgress);
    }

    if (beamIntensity > 0.01) {
      drawProjectorBeam(dt, now);
    }

    requestAnimationFrame(rafLoop);
  }

  /* ------------------------------------------------------------------------
     10. Pearlescent iPod Navigation Widget (Menu + Circular Click Wheel)
     ------------------------------------------------------------------------ */
  let isListing = false;

  function setListing(open) {
    isListing = open;
    ipodNav.classList.toggle("listing", isListing);
    Sound.clickTick(1260);
  }

  ipodMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setListing(!isListing);
  });

  ipodPrevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    scrollToSection(activeSectionIndex - 1);
  });

  ipodNextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    scrollToSection(activeSectionIndex + 1);
  });

  ipodPlayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (activeSectionIndex === 3) {
      setProjectSlide(currentSlideIdx + 1, true);
    } else {
      scrollToSection((activeSectionIndex + 1) % SECTIONS.length);
    }
  });

  ipodCenterBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isListing) {
      setListing(false);
    } else if (activeSectionIndex === 3) {
      setProjectSlide(currentSlideIdx + 1, true);
    } else {
      scrollToSection((activeSectionIndex + 1) % SECTIONS.length);
    }
  });

  ipodRows.forEach((row) => {
    row.addEventListener("click", () => {
      const idx = Number(row.dataset.goto) || 0;
      setListing(false);
      scrollToSection(idx);
    });
  });

  // Rotary Click-Wheel Drag
  let wheelDragging = false;
  let lastWheelAngle = 0;
  let angleAccumulator = 0;

  function getWheelAngle(clientX, clientY) {
    const rect = ipodWheel.getBoundingClientRect();
    return Math.atan2(clientY - (rect.top + rect.height * 0.5), clientX - (rect.left + rect.width * 0.5));
  }

  ipodWheel.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    wheelDragging = true;
    angleAccumulator = 0;
    lastWheelAngle = getWheelAngle(e.clientX, e.clientY);
    ipodWheel.setPointerCapture(e.pointerId);
  });

  ipodWheel.addEventListener("pointermove", (e) => {
    if (!wheelDragging) return;
    const angle = getWheelAngle(e.clientX, e.clientY);
    let delta = angle - lastWheelAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    lastWheelAngle = angle;
    angleAccumulator += delta;

    const STEP_RAD = 0.72;
    if (angleAccumulator > STEP_RAD) {
      angleAccumulator = 0;
      scrollToSection(Math.min(SECTIONS.length - 1, activeSectionIndex + 1));
    } else if (angleAccumulator < -STEP_RAD) {
      angleAccumulator = 0;
      scrollToSection(Math.max(0, activeSectionIndex - 1));
    }
  });

  ipodWheel.addEventListener("pointerup", () => { wheelDragging = false; });
  ipodWheel.addEventListener("pointercancel", () => { wheelDragging = false; });

  ipodWheel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      scrollToSection(activeSectionIndex + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      scrollToSection(activeSectionIndex - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setListing(!isListing);
    }
  });

  /* ------------------------------------------------------------------------
     11. Custom Cursor & Fluffy Samoyed Companion Sprite (Fine Pointer)
     ------------------------------------------------------------------------ */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  if (finePointer.matches) {
    root.classList.add("cc");

    let mouseX = window.innerWidth * 0.25;
    let mouseY = window.innerHeight * 0.75;
    let dogX = mouseX - 28;
    let dogY = mouseY + 12;
    let dogFacing = 1;

    window.addEventListener("pointermove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      const hit = e.target && e.target.closest && e.target.closest(".hit, a, button, [role='slider']");
      cursorDot.classList.toggle("hover", Boolean(hit));
    });

    window.addEventListener("pointerdown", () => cursorDot.classList.add("down"));
    window.addEventListener("pointerup", () => cursorDot.classList.remove("down"));

    function updateCompanionDog() {
      const dx = mouseX - dogX;
      const dy = mouseY - dogY;
      const dist = Math.hypot(dx, dy);

      if (dist > 26) {
        dogX += dx * 0.085;
        dogY += dy * 0.085;
        if (Math.abs(dx) > 1.5) dogFacing = dx > 0 ? 1 : -1;
        cursorDog.classList.add("running");
        cursorDog.classList.remove("idle");
      } else {
        cursorDog.classList.remove("running");
        cursorDog.classList.add("idle");
      }

      cursorDog.style.transform = `translate3d(${dogX.toFixed(1)}px, ${dogY.toFixed(1)}px, 0) scaleX(${dogFacing})`;
      requestAnimationFrame(updateCompanionDog);
    }
    requestAnimationFrame(updateCompanionDog);
  }

  /* ------------------------------------------------------------------------
     12. Boot & Dismiss Preloader
     ------------------------------------------------------------------------ */
  function init() {
    updateLayoutMetrics();
    syncTargetFromScroll();
    smoothProgress = targetProgress;
    renderTimeline(smoothProgress);
    lastRafTime = performance.now();
    requestAnimationFrame(rafLoop);

    const dismiss = () => {
      setTimeout(() => preloader.classList.add("done"), 160);
    };

    if (document.readyState === "complete") {
      dismiss();
    } else {
      window.addEventListener("load", dismiss, { once: true });
      setTimeout(dismiss, 1500);
    }
  }

  init();
})();
