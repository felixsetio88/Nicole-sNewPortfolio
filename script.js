/* ==========================================================================
   nicole angela · portfolio 2026 — Interactive Storytelling & UI Engine
   16.4xvh scroll track, ~750ms rAF lerp, unified .world laptop zoom,
   Section 03 moving spotlight, Section 04 3D projector beam, & detail drawer
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Content & Section Specifications
     ------------------------------------------------------------------------ */
  const SECTIONS = [
    { id: "01", slug: "home", name: "home", anchorProgress: 0.0 },
    { id: "02", slug: "about", name: "about me", anchorProgress: 0.27 },
    { id: "03", slug: "social", name: "social & stories", anchorProgress: 0.48 },
    { id: "04", slug: "work", name: "featured work", anchorProgress: 0.69 },
    { id: "05", slug: "say-hi", name: "say hi", anchorProgress: 0.97 },
  ];

  const PROJECTS = [
    {
      num: "01 / 04",
      title: "mixmatch market",
      desc: "PR team volunteer \u00b7 contacted 15 media partners & brands for the oct 2026 gen-z bazaar.",
      modal: "case-mixmatch",
      links: [
        { label: "open case study \u2197", modal: "case-mixmatch" },
        { label: "@nic0leangela \u2197", url: "https://instagram.com/nic0leangela" },
      ],
    },
    {
      num: "02 / 04",
      title: "community & inclusive PR",
      desc: "inklusio, advocares, know it, lookatlove & ~30 children taught communication skills.",
      modal: "case-community",
      links: [
        { label: "roles & timeline \u2197", modal: "case-community" },
        { label: "linkedin \u2197", url: "https://linkedin.com/in/nic0leangela" },
      ],
    },
    {
      num: "03 / 04",
      title: "stories & STEM carousels",
      desc: "#jagasatucerita top 10 finalist (9 slides) & rootedinstem AI in space exploration (8 slides).",
      modal: "story-jsc",
      links: [
        { label: "read #jagasatucerita \u2197", modal: "story-jsc" },
        { label: "read rootedinstem \u2197", modal: "story-ris" },
      ],
    },
    {
      num: "04 / 04",
      title: "muse & 100+ certificates",
      desc: "freelance beauty, editorial & character muse (@musebyngela) + verified training credentials.",
      modal: "muse-certs",
      links: [
        { label: "lookbook & certs \u2197", modal: "muse-certs" },
        { label: "@musebyngela \u2197", url: "https://instagram.com/musebyngela" },
      ],
    },
  ];

  const CURATED_CERTS = [
    { src: "c_mhcv.jpg", cat: "vol", title: "Mental Health Campaign Volunteer", sub: "Dirimu \u00d7 Menty Space \u00b7 Oct 6\u201311, 2026" },
    { src: "c_mix.jpg", cat: "vol", title: "Public Relations Team, Volunteer", sub: "MixMatch Market Vol. 1 \u00b7 Oct 6, 2026" },
    { src: "c_speak.jpg", cat: "trn", title: "Public Speaking: Master Your Voice", sub: "Motiva Center \u00b7 Oct 2, 2026" },
    { src: "c_msseo.jpg", cat: "trn", title: "SEO & Content Writing", sub: "MySkill \u00b7 Sep 7, 2026" },
    { src: "c_dilema.jpg", cat: "vol", title: "Dilema Ruang Aman", sub: "Srikandi Berkarya \u00b7 Sep 6, 2026" },
    { src: "c_tdc.jpg", cat: "trn", title: "Brand Yourself, Lead the Future", sub: "TDC Summit Fest \u00b7 Sep 5, 2026" },
    { src: "c_aitrain.jpg", cat: "trn", title: "AI Training (15 JP)", sub: "Generation Girl Batch 17 \u00b7 Aug 23\u201327, 2026" },
    { src: "c_msmc.jpg", cat: "trn", title: "Creating Marketing Campaign", sub: "MySkill \u00b7 Aug 20, 2026" },
    { src: "c_canva.jpg", cat: "trn", title: "Masterclass Canva AI", sub: "SGB VA Community \u00b7 Aug 19\u201320, 2026" },
    { src: "c_improve.jpg", cat: "trn", title: "The Power of Voice", sub: "ImproveHub \u00b7 Aug 16, 2026" },
    { src: "c_write.jpg", cat: "trn", title: "Write to Earn: Article Writing", sub: "Girls Beyond \u00b7 Aug 14, 2026" },
    { src: "c_sgbsmm.jpg", cat: "trn", title: "Remote Social Media Manager", sub: "SGB VA Community \u00b7 Aug 12\u201313, 2026" },
    { src: "c_revou.jpg", cat: "trn", title: "Intro to Digital Marketing", sub: "RevoU \u00b7 Aug 2026" },
    { src: "c_pulse.jpg", cat: "vol", title: "Online Volunteer \u00b7 Pulse Patrol", sub: "Bulan Bakti 2026 \u00b7 BEM IKM FKUI" },
    { src: "c_sehat.jpg", cat: "vol", title: "Online Volunteer \u00b7 SEHAT Campaign", sub: "AMSA Youth Project UGM" },
    { src: "c_lal.jpg", cat: "vol", title: "Across Piling Peaks", sub: "LookAtLove \u00b7 Certificate of Participation" },
    { src: "c_uiwib.jpg", cat: "trn", title: "Build Your Portfolio Workshop", sub: "UI Women in Business" },
    { src: "c_harisenin.jpg", cat: "trn", title: "Content Creator Starter Pack", sub: "Harisenin.com \u00d7 Teens Club" },
  ];

  // Normalized center of circular glass lens inside assets/placeholders/slide-projector.png
  const LENS_NORM_X = 0.897;
  const LENS_NORM_Y = 0.554;

  // Exact normalized inner 16:10 screen glass opening inside 900x1200 hero-nicole.png & hero-laptop-fg.png
  const SCREEN_NX = 218 / 900;
  const SCREEN_NY = 732 / 1200;
  const SCREEN_NW = 464 / 900;
  const SCREEN_NH = 290 / 1200;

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
  const heroUnit = document.getElementById("hero-unit");
  const heroHardware = document.getElementById("hero-hardware");
  const heroCharWrap = document.getElementById("hero-character-wrap");
  const heroLaptopFgWrap = document.getElementById("hero-laptop-fg-wrap");
  const danceBtn = document.getElementById("nicole-dance-btn");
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

  const pmodal = document.getElementById("portfolio-modal");
  const pmodalBackdrop = document.getElementById("pmodal-backdrop");
  const pmodalClose = document.getElementById("pmodal-close");
  const pmodalKicker = document.getElementById("pmodal-kicker");
  const pmodalTitle = document.getElementById("pmodal-title");
  const pmodalBody = document.getElementById("pmodal-body");
  const pmodalTabs = Array.from(document.querySelectorAll(".pmodal-tab"));
  const zoomLb = document.getElementById("zoom-lb");
  const zoomLbImg = document.getElementById("zoom-lb-img");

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
     4. Interactive Portfolio Detail Drawer & Lightbox
     ------------------------------------------------------------------------ */
  let certFilter = "all";

  function renderCertGridHTML() {
    const filtered = CURATED_CERTS.filter((c) => certFilter === "all" || c.cat === certFilter);
    return filtered
      .map(
        (c) => `
        <div class="pm-card">
          <img class="pm-photo" src="assets/nicole/g-${c.src}" alt="Certificate: ${c.title}" data-zoom />
          <span class="pm-meta">${c.cat === "vol" ? "VOLUNTEERING & CAMPAIGNS" : "TRAINING"}</span>
          <h3>${c.title}</h3>
          <p>${c.sub}</p>
        </div>`
      )
      .join("");
  }

  function renderModalTab(tabKey) {
    pmodalTabs.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabKey);
    });

    if (tabKey === "case-mixmatch") {
      pmodalKicker.textContent = "CASE STUDY \u00b7 PUBLIC RELATIONS";
      pmodalTitle.textContent = "MixMatch Market Vol. 1";
      pmodalBody.innerHTML = `
        <p class="pm-lede">
          <strong>Public Relations Team Volunteer (3-month program)</strong> &mdash; A Gen-Z fashion, F&amp;B and lifestyle bazaar,
          <em>&ldquo;2026 is the New 2016&rdquo;</em>, held October 2&ndash;3, 2026 in Jakarta.
        </p>
        <div class="pm-pills">
          <span class="pm-pill">15 media partners &amp; brands contacted</span>
          <span class="pm-pill">Media outreach</span>
          <span class="pm-pill">Brand communication</span>
          <span class="pm-pill">Verified Oct 6, 2026</span>
        </div>
        <div class="pm-grid">
          <div class="pm-card">
            <span class="pm-meta">OUTREACH</span>
            <h3>15 Partners &amp; Brands</h3>
            <p>Reached out to 15 external media partners and lifestyle brands with clear briefs and consistent brand tone to build pre-event awareness.</p>
          </div>
          <div class="pm-card">
            <span class="pm-meta">EXECUTION</span>
            <h3>Relationship Building</h3>
            <p>Maintained responsive, professional follow-ups across external media and brand contacts throughout the 3-month campaign window.</p>
          </div>
          <div class="pm-card">
            <span class="pm-meta">VERIFIED RESULT</span>
            <h3>Founder Certificate</h3>
            <p>Participation and PR contribution certified by MixMatch Market co-founders Nicole Serafina Ryned and Felice Julz Sanitia (Oct 6, 2026).</p>
          </div>
        </div>
        <div class="pm-strip">
          <figure><img src="assets/nicole/g-mix_team.jpg" alt="MixMatch Market PR team" data-zoom /><figcaption>MixMatch Market PR Team</figcaption></figure>
          <figure><img src="assets/nicole/g-mix_sign.jpg" alt="MixMatch Market welcome board" data-zoom /><figcaption>Event Booth Welcome Sign</figcaption></figure>
          <figure><img src="assets/nicole/g-c_mix.jpg" alt="MixMatch Market PR Volunteer Certificate" data-zoom /><figcaption>Verified PR Volunteer Certificate</figcaption></figure>
        </div>
      `;
    } else if (tabKey === "case-community") {
      pmodalKicker.textContent = "EXPERIENCE \u00b7 PR, TEACHING & LANGUAGES";
      pmodalTitle.textContent = "Inclusive PR, Organizations & Timeline";
      pmodalBody.innerHTML = `
        <p class="pm-lede">
          From high-school student council PR (OSIS Humas) at SMA Katolik Sang Timur Jakarta to youth nonprofits, disability &amp; autism advocacy, and teaching communication skills to ~30 children.
        </p>
        <div class="pm-grid">
          <div class="pm-card">
            <span class="pm-meta">AUG 2026 &ndash; PRESENT</span>
            <h3>Inklusio</h3>
            <p>Public Relations Volunteer for an initiative serving the hearing and Deaf communities with accessible, considerate messaging.</p>
          </div>
          <div class="pm-card">
            <span class="pm-meta">2025 &ndash; 2026</span>
            <h3>Advocares</h3>
            <p>Public Relations for an autism research &amp; advocacy project &mdash; connecting respectfully with parents of autistic children and experts.</p>
          </div>
          <div class="pm-card">
            <span class="pm-meta">SEP 2026 &ndash; PRESENT</span>
            <h3>Know It (@knowit_id)</h3>
            <p>Public Relations for a youth-led education nonprofit supporting SDG 4: Quality Education.</p>
          </div>
          <div class="pm-card">
            <span class="pm-meta">AUG 2026 &ndash; PRESENT</span>
            <h3>LookAtLove</h3>
            <p>PR &amp; Content Volunteer (Write to Publish Vol. III), writing educational storytelling on social awareness &amp; youth empowerment.</p>
          </div>
          <div class="pm-card">
            <span class="pm-meta">AUG &ndash; SEP 2026</span>
            <h3>Teaching ~30 Children</h3>
            <p>Taught basic communication skills (self-introductions, active listening, polite expression, confidence) with a church youth team, plus private elementary tutoring.</p>
          </div>
          <div class="pm-card">
            <span class="pm-meta">2023 &ndash; 2026 &middot; EDUCATION &amp; LANGUAGES</span>
            <h3>Sang Timur &amp; Languages</h3>
            <p><strong>SMA Katolik Sang Timur Jakarta</strong> (IPS, 2021&ndash;2026; OSIS Humas 2023&ndash;2025) &middot; <strong>Global Sevilla</strong> (Cambridge, 2014&ndash;2020). Languages: <strong>Indonesian</strong> (Native), <strong>English</strong> (Advanced), <strong>Mandarin</strong> (Basic).</p>
          </div>
        </div>
        <div class="pm-strip">
          <figure><img src="assets/nicole/g-knowit.jpg" alt="Know It PR team introduction post" data-zoom /><figcaption>@knowit_id PR Team Intro</figcaption></figure>
          <figure><img src="assets/nicole/g-teach1.jpg" alt="Children communication skills class" data-zoom /><figcaption>Communication Class (~30 kids)</figcaption></figure>
          <figure><img src="assets/nicole/g-teach2.jpg" alt="Group activity in communication class" data-zoom /><figcaption>Group Listening Activity</figcaption></figure>
          <figure><img src="assets/nicole/g-srikandi_card.jpg" alt="Srikandi Berkarya member card" data-zoom /><figcaption>Srikandi Berkarya Member</figcaption></figure>
          <figure><img src="assets/nicole/g-jss_card.jpg" alt="JagaSatuSatu.id member card" data-zoom /><figcaption>JagaSatuSatu.id Member</figcaption></figure>
        </div>
      `;
    } else if (tabKey === "story-jsc") {
      pmodalKicker.textContent = "TOP 10 FINALIST \u00b7 #JAGASATUCERITA (2026)";
      pmodalTitle.textContent = "When Misunderstanding Teaches the Meaning of Friendship";
      const slides = Array.from({ length: 9 }, (_, i) => i + 1)
        .map(
          (n) =>
            `<figure><img src="assets/nicole/g-jsc${n}.jpg" alt="#JagaSatuCerita slide ${n}" data-zoom /><figcaption>Slide 0${n} / 09</figcaption></figure>`
        )
        .join("");
      pmodalBody.innerHTML = `
        <p class="pm-lede">
          <em>Ketika Kesalahpahaman Mengajarkan Arti Pertemanan</em> &mdash; Published by <strong>@jagasatusatu.id</strong> and selected as a
          <strong>Top 10 Finalist</strong>. Swipe horizontally or click any slide to zoom in.
        </p>
        <blockquote class="pm-quote">&ldquo;Conflict doesn&rsquo;t just test a friendship. It can teach us how to be better friends.&rdquo;</blockquote>
        <div class="pm-strip">${slides}</div>
      `;
    } else if (tabKey === "story-ris") {
      pmodalKicker.textContent = "ROOTEDINSTEM \u00b7 CO-WRITTEN EDUCATIONAL CAROUSEL";
      pmodalTitle.textContent = "Beyond Our A-eyes: AI Pushing Space Exploration";
      const slides = Array.from({ length: 8 }, (_, i) => i + 1)
        .map(
          (n) =>
            `<figure><img src="assets/nicole/g-ris${n}.jpg" alt="RootedInSTEM slide ${n}" data-zoom /><figcaption>Slide 0${n} / 08</figcaption></figure>`
        )
        .join("");
      pmodalBody.innerHTML = `
        <p class="pm-lede">
          Co-written with Nadine on the <strong>RootedInSTEM Creative Design Team</strong> (@rootedinstem_org, published Oct 8, 2026).
          Translates LIGO gravitational-wave CNN detection and Mars Perseverance autonomy into clear, student-friendly storytelling.
        </p>
        <div class="pm-pills">
          <span class="pm-pill">Black hole &amp; neutron star mergers</span>
          <span class="pm-pill">Perseverance rover autonomy</span>
          <span class="pm-pill">52 likes &middot; 22 reposts &middot; 17 comments</span>
        </div>
        <div class="pm-strip">${slides}</div>
        <div class="pm-strip">
          <figure><img src="assets/nicole/g-doc.jpg" alt="Shared Google Doc slide draft" data-zoom /><figcaption>Shared Google Doc Copy Draft</figcaption></figure>
          <figure><img src="assets/nicole/g-tracker.jpg" alt="RootedInSTEM approved topic tracker" data-zoom /><figcaption>Approved Topic Tracker</figcaption></figure>
        </div>
      `;
    } else if (tabKey === "muse-certs") {
      pmodalKicker.textContent = "FREELANCE MUSE (@MUSEBYNGELA) & VERIFIED CERTIFICATES";
      pmodalTitle.textContent = "Muse Lookbook & Achievements";
      pmodalBody.innerHTML = `
        <p class="pm-lede">
          <strong>Freelance Muse &amp; Portrait Model</strong> (Height 157 cm &middot; Size M &middot; Shoes EU 37) for beauty, skincare, editorial studio, cafe lifestyle, and cosplay/character shoots &mdash; paired with <strong>100+ training &amp; volunteering certificates</strong>.
        </p>
        <div class="pm-pills">
          <a class="pm-pill link hit" href="https://instagram.com/musebyngela" target="_blank" rel="noopener">@musebyngela \u2197</a>
          <a class="pm-pill link hit" href="https://instagram.com/nic0leangela" target="_blank" rel="noopener">@nic0leangela (87.1K views) \u2197</a>
          <span class="pm-pill">Beauty &amp; editorial</span>
          <span class="pm-pill">Cafe &amp; lifestyle</span>
          <span class="pm-pill">Character styling</span>
        </div>
        <div class="pm-strip">
          <figure><img src="assets/nicole/g-mod_beauty.jpg" alt="Straight-hair beauty studio portrait" data-zoom /><figcaption>Beauty Studio &middot; Sep 4, 2026</figcaption></figure>
          <figure><img src="assets/nicole/g-mod_editorial.jpg" alt="Wavy-hair editorial studio portrait" data-zoom /><figcaption>Editorial Studio &middot; Sep 2, 2026</figcaption></figure>
          <figure><img src="assets/nicole/g-mod_teddy.jpg" alt="Standing portrait with plush prop" data-zoom /><figcaption>Lifestyle 3/4 &middot; Oct 9, 2026</figcaption></figure>
          <figure><img src="assets/nicole/g-mod_cafe.jpg" alt="Seated cafe portrait" data-zoom /><figcaption>Cafe Lifestyle &middot; Oct 9, 2026</figcaption></figure>
          <figure><img src="assets/nicole/g-mod_mirror.jpg" alt="Vintage mirror reflection portrait" data-zoom /><figcaption>Mirror Profile &middot; Oct 9, 2026</figcaption></figure>
          <figure><img src="assets/nicole/g-mod_char.jpg" alt="Character styling with silver wig" data-zoom /><figcaption>Character Styling</figcaption></figure>
          <figure><img src="assets/nicole/g-ig_profile.jpg" alt="Instagram @nic0leangela profile" data-zoom /><figcaption>@nic0leangela Profile (3,448)</figcaption></figure>
          <figure><img src="assets/nicole/g-insights.jpg" alt="Instagram 87.1K views dashboard" data-zoom /><figcaption>IG Insights (87.1K views)</figcaption></figure>
        </div>
        <div class="pm-filter-row" role="group" aria-label="Filter certificates">
          <button type="button" class="pm-filter-btn hit ${certFilter === "all" ? "on" : ""}" data-cf="all">All Featured (${CURATED_CERTS.length})</button>
          <button type="button" class="pm-filter-btn hit ${certFilter === "vol" ? "on" : ""}" data-cf="vol">Volunteering &amp; Campaigns</button>
          <button type="button" class="pm-filter-btn hit ${certFilter === "trn" ? "on" : ""}" data-cf="trn">Digital Marketing, PR &amp; AI Training</button>
        </div>
        <div id="pm-cert-grid" class="pm-grid">${renderCertGridHTML()}</div>
      `;
    }
    pmodalBody.scrollTop = 0;
  }

  function openPortfolioModal(tabKey = "case-mixmatch") {
    Sound.clickTick(1240);
    renderModalTab(tabKey);
    pmodal.hidden = false;
  }

  function closePortfolioModal() {
    pmodal.hidden = true;
    Sound.clickTick(860);
  }

  pmodalClose.addEventListener("click", closePortfolioModal);
  pmodalBackdrop.addEventListener("click", closePortfolioModal);

  pmodalTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      Sound.clickTick(1140);
      renderModalTab(btn.dataset.tab);
    });
  });

  pmodalBody.addEventListener("click", (e) => {
    const fBtn = e.target.closest("[data-cf]");
    if (fBtn) {
      certFilter = fBtn.dataset.cf;
      Sound.clickTick(1100);
      pmodalBody.querySelectorAll("[data-cf]").forEach((b) => b.classList.toggle("on", b === fBtn));
      const grid = document.getElementById("pm-cert-grid");
      if (grid) grid.innerHTML = renderCertGridHTML();
      return;
    }
    const zImg = e.target.closest("img[data-zoom]");
    if (zImg) {
      zoomLbImg.src = zImg.src;
      zoomLbImg.alt = zImg.alt;
      zoomLb.hidden = false;
    }
  });

  zoomLb.addEventListener("click", () => {
    zoomLb.hidden = true;
  });

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-modal]");
    if (!trigger) return;
    // Stickers inside #about-para drop onto the floorline first; their floor pill opens the modal
    if (trigger.classList.contains("ic")) return;
    e.preventDefault();
    openPortfolioModal(trigger.dataset.modal);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!zoomLb.hidden) {
        zoomLb.hidden = true;
      } else if (!pmodal.hidden) {
        closePortfolioModal();
      }
    }
  });

  /* ------------------------------------------------------------------------
     5. Responsive Viewport, .world Laptop Quad & Beam Canvas Sizing
     ------------------------------------------------------------------------ */
  let isPhone = false;
  let isNarrowPhone = false;
  let stageW = 1440;
  let stageH = 900;

  let lap = {
    x: 546,
    y: 549,
    w: 348,
    h: 217.5,
    s0: 0.241667,
    restX: 546,
    restY: 549,
    clipTop: 0,
    clipRight: 0,
    clipBottom: 0,
    clipLeft: 0,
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

    // Exact 16.4x viewportHeight virtual scroll track
    scrollTrack.style.height = `${Math.round(vh * 16.4)}px`;

    isPhone = vw < 768 || vw / vh < 0.72;
    isNarrowPhone = vw < 520;
    root.classList.toggle("phone", isPhone);
    root.classList.toggle("narrow-phone", isNarrowPhone);

    pillarLabels.forEach((lbl) => {
      lbl.textContent = isPhone ? lbl.dataset.cat : lbl.dataset.cat === "STORY" ? "FINALIST" : lbl.dataset.cat === "WRITING" ? "CAROUSEL" : "VIEWS";
    });

    // Lock laptop screen quad directly to the 3:4 .frames container holding hero-nicole.png & hero-laptop-fg.png
    const framesH = heroCharWrap.offsetHeight || vh;
    const framesW = framesH * 0.75;
    const framesLeft = (vw - framesW) * 0.5;
    const framesTop = heroCharWrap.offsetTop || 0;

    const x = framesLeft + framesW * SCREEN_NX;
    const y = framesTop + framesH * SCREEN_NY;
    const w = framesW * SCREEN_NW;
    const h = framesH * SCREEN_NH;

    let s0;
    let restX;
    let restY;
    let aboutFs;

    if (!isNarrowPhone) {
      // Cover the entire 16:10 transparent screen opening across any aspect ratio (16:9, 16:10, 4:3, split-pane)
      s0 = Math.max(w / vw, h / vh);
      restX = x + (w - vw * s0) * 0.5;
      restY = y + (h - vh * s0) * 0.5;
      const effW = Math.min(vw, vh * 1.6);
      aboutFs = Math.max(20, Math.min(57.5, effW * 0.0386));
    } else {
      s0 = w / vw;
      restX = x;
      aboutFs = Math.max(20.5, Math.min(26.2, vw * 0.066));
      const topPadInStage = 46;
      restY = y - topPadInStage * s0;
    }

    const clipTop = Math.max(0, (y - restY) / s0);
    const clipRight = Math.max(0, vw - (x + w - restX) / s0);
    const clipBottom = Math.max(0, vh - (y + h - restY) / s0);
    const clipLeft = Math.max(0, (x - restX) / s0);

    lap = { x, y, w, h, s0, restX, restY, clipTop, clipRight, clipBottom, clipLeft };

    root.style.setProperty("--stage-w", `${vw}px`);
    root.style.setProperty("--stage-h", `${vh}px`);
    root.style.setProperty("--lap-x", `${x.toFixed(2)}px`);
    root.style.setProperty("--lap-y", `${y.toFixed(2)}px`);
    root.style.setProperty("--lap-w", `${w.toFixed(2)}px`);
    root.style.setProperty("--lap-h", `${h.toFixed(2)}px`);
    root.style.setProperty("--about-fs", `${aboutFs.toFixed(2)}px`);

    aboutStage.style.transform = `translate3d(${restX.toFixed(2)}px, ${restY.toFixed(2)}px, 0) scale(${s0.toFixed(6)})`;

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
     6. Hero Character Parallax & Dance Interaction
     ------------------------------------------------------------------------ */
  let activeSectionIndex = 0;

  window.addEventListener("pointermove", (e) => {
    if (activeSectionIndex !== 0 || isPhone || smoothProgress > 0.012) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    heroUnit.style.setProperty("--head-x", `${(nx * 4.0).toFixed(2)}px`);
    heroUnit.style.setProperty("--head-y", `${(ny * 2.5).toFixed(2)}px`);
    heroUnit.style.setProperty("--head-rot", `${(nx * 0.85).toFixed(2)}deg`);
  });

  danceBtn.addEventListener("click", () => {
    if (smoothProgress > 0.02) return;
    Sound.danceChime();
    heroUnit.classList.remove("dancing");
    void heroUnit.offsetWidth;
    heroUnit.classList.add("dancing");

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

  heroUnit.addEventListener("animationend", () => {
    heroUnit.classList.remove("dancing");
  });

  /* ------------------------------------------------------------------------
     7. Section 02 · About Me — Interactive Click-to-Drop & Scroll Cascade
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

      let linksWrap = null;
      if (btn.dataset.links) {
        try {
          const links = JSON.parse(btn.dataset.links);
          if (Array.isArray(links) && links.length) {
            linksWrap = document.createElement("div");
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
          }
        } catch (_) {}
      }

      if (btn.dataset.modal) {
        if (!linksWrap) {
          linksWrap = document.createElement("div");
          linksWrap.className = "cap-links";
        }
        const mBtn = document.createElement("button");
        mBtn.type = "button";
        mBtn.className = "hit";
        mBtn.textContent = "view work \u2197";
        mBtn.addEventListener("click", () => openPortfolioModal(btn.dataset.modal));
        linksWrap.appendChild(mBtn);
      }

      if (linksWrap) item.appendChild(linksWrap);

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
     8. Section 03 · Social & Stories — Dynamic Overhead Spotlight & Timer Loop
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
     9. Section 04 · Featured Work — 3D Projector, Slide Gate & Canvas Beam
     ------------------------------------------------------------------------ */
  let currentSlideIdx = 0;
  let lastScrollSlideBand = 0;
  let beamIntensity = 0;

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
    projWallLink.href = `#${p.modal}`;
    projWallLink.dataset.modal = p.modal;
    projWallLink.setAttribute("aria-label", `Open projected work: ${p.title}`);

    projLinks.innerHTML = "";
    p.links.forEach((lnk) => {
      if (lnk.modal) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "proj-pill hit";
        b.dataset.modal = lnk.modal;
        b.textContent = lnk.label;
        projLinks.appendChild(b);
      } else {
        const a = document.createElement("a");
        a.className = "proj-pill hit";
        a.href = lnk.url;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = lnk.label;
        projLinks.appendChild(a);
      }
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

    const flicker = 0.96 + 0.04 * Math.sin(nowMs * 0.017) * Math.cos(nowMs * 0.029);
    const alpha = beamIntensity * flicker;

    beamCtx.save();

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

    const lensFlare = beamCtx.createRadialGradient(lx, ly, 1, lx, ly, lensR * 2.6);
    lensFlare.addColorStop(0, `rgba(255, 248, 252, ${(0.46 * alpha).toFixed(3)})`);
    lensFlare.addColorStop(1, "rgba(255, 240, 248, 0)");
    beamCtx.fillStyle = lensFlare;
    beamCtx.beginPath();
    beamCtx.arc(lx, ly, lensR * 2.6, 0, Math.PI * 2);
    beamCtx.fill();
    beamCtx.restore();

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

      const t = 0.04 + m.u * 0.72;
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
     10. Master Scroll Timeline & Exponential rAF Lerp (~750ms Settle)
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
    ipodWheel.setAttribute("aria-valuetext", `${sec.id} \u00b7 ${sec.name}`);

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
    let secIdx = 0;
    if (p < 0.075) {
      secIdx = 0; // 01 · home
    } else if (p < 0.385) {
      secIdx = 1; // 02 · about me
    } else if (p < 0.61) {
      secIdx = 2; // 03 · social & stories
    } else if (p < 0.895) {
      secIdx = 3; // 04 · featured work
    } else {
      secIdx = 4; // 05 · say hi
    }
    updateActiveSectionUI(secIdx);

    // Continuous #stage RGB background color curve across 0% -> 100%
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
    } else if (p < 0.932) {
      stage.style.backgroundColor = lerpColor(COL_DARK, COL_IVORY, easeInOutCubic(remap(p, 0.875, 0.932)));
    } else {
      stage.style.backgroundColor = "rgb(242, 236, 226)";
    }

    // Section 01 & 02 — Unified .world Camera Zoom + Word Illumination + Sticker Cascade
    const inHeroAbout = p < 0.388;
    layerHero.classList.toggle("on", inHeroAbout);
    layerHero.classList.toggle("live", p < 0.32);

    if (inHeroAbout) {
      const headAlpha = 1 - remap(p, 0.012, 0.038);
      heroHeadline.style.opacity = headAlpha.toFixed(3);
      heroHeadline.style.visibility = headAlpha <= 0.01 ? "hidden" : "visible";

      const z = easeInOutCubic(remap(p, 0.015, 0.095));
      const curScale = lap.s0 + (1 - lap.s0) * z;
      const ws = curScale / lap.s0;
      const tx = lap.restX * (1 - z - ws);
      const ty = lap.restY * (1 - z - ws);

      if (z <= 0.0001) {
        world.style.transform = "none";
      } else {
        if (heroUnit.classList.contains("dancing")) {
          heroUnit.classList.remove("dancing");
        }
        heroUnit.style.setProperty("--head-x", "0px");
        heroUnit.style.setProperty("--head-y", "0px");
        heroUnit.style.setProperty("--head-rot", "0deg");
        world.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${ws.toFixed(5)})`;
      }

      // Keep #about-stage strictly clipped inside all 4 sides of the 3D laptop screen bezel until zoom nears viewport edges
      const hasClip = lap.clipTop > 0.2 || lap.clipRight > 0.2 || lap.clipBottom > 0.2 || lap.clipLeft > 0.2;
      if (hasClip && z < 0.998) {
        const tOpen = easeInOutCubic(remap(z, 0.82, 1.0));
        const ct = (lap.clipTop * (1 - tOpen)).toFixed(2);
        const cr = (lap.clipRight * (1 - tOpen)).toFixed(2);
        const cb = (lap.clipBottom * (1 - tOpen)).toFixed(2);
        const cl = (lap.clipLeft * (1 - tOpen)).toFixed(2);
        const rad = ((1 - tOpen) * 5).toFixed(1);
        aboutStage.style.clipPath = `inset(${ct}px ${cr}px ${cb}px ${cl}px round ${rad}px)`;
      } else {
        aboutStage.style.clipPath = "none";
      }

      const hwAlpha = 1 - remap(p, 0.082, 0.102);
      const hwVis = hwAlpha <= 0.01 ? "hidden" : "visible";
      heroHardware.style.opacity = hwAlpha.toFixed(3);
      heroHardware.style.visibility = hwVis;
      heroLaptopFgWrap.style.opacity = hwAlpha.toFixed(3);
      heroLaptopFgWrap.style.visibility = hwVis;

      aboutStage.classList.toggle("interactive", z > 0.92 && p < 0.305);

      // Word-by-word bio illumination across 9.5% -> 28%
      const revealT = remap(p, 0.095, 0.28);
      const baseLit = 4; // "hi, i'm [avatar] nicole," lit inside laptop at rest
      const litCount = baseLit + Math.floor(revealT * (aboutTokens.length - baseLit + 1));
      for (let i = 0; i < aboutTokens.length; i++) {
        aboutTokens[i].classList.toggle("lit", i < litCount);
      }

      const exitParaAlpha = (1 - remap(p, 0.31, 0.352)) * (1 - remap(p, 0.352, 0.382));
      aboutContent.style.opacity = exitParaAlpha.toFixed(3);

      const roomFade = 1 - remap(p, 0.335, 0.382);
      aboutStage.style.opacity = roomFade.toFixed(3);
    }

    // FX Layer: Glowing Floorline & Gravity Sticker Cascade
    const floorIn = remap(p, 0.085, 0.11);
    const floorOut = 1 - remap(p, 0.362, 0.386);
    const floorAlpha = Math.min(floorIn, floorOut);
    const dockAlpha = Math.min(floorIn, 1 - remap(p, 0.305, 0.33));
    fxFloorline.style.opacity = floorAlpha.toFixed(3);
    floorDock.style.opacity = dockAlpha.toFixed(3);
    floorDock.classList.toggle("inactive", dockAlpha <= 0.02);

    const inCascade = p >= 0.298 && p <= 0.385;
    if (inCascade) {
      const floorY = stageH - (isPhone ? 158 : 66) - 26;
      const casGlobalT = remap(p, 0.3, 0.362);
      const casFadeOut = 1 - remap(p, 0.362, 0.384);

      cascadeBadges.forEach((b) => {
        b.btn.classList.add("cascading");
        const localT = clamp01((casGlobalT - b.delay) / (1 - b.delay));
        const grav = localT * localT;
        const startX = stageW * b.slotFrac;
        const startY = stageH * 0.36 + b.slotFrac * 110;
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

    // Section 03 · Social & Stories (38.5% -> 60.5%)
    const inVid = p >= 0.382 && p < 0.608;
    layerVid.classList.toggle("on", inVid);
    layerVid.classList.toggle("live", p >= 0.398 && p < 0.582);

    if (inVid) {
      const vidEnter = easeOutCubic(remap(p, 0.386, 0.425));
      const vidExit = 1 - remap(p, 0.578, 0.606);
      const vidAlpha = Math.min(vidEnter, vidExit);
      layerVid.style.opacity = vidAlpha.toFixed(3);

      const leftY = (1 - vidEnter) * 20 - (1 - vidExit) * 14;
      pvLeft.style.transform = `translate3d(0, ${leftY.toFixed(1)}px, 0)`;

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

      // Scroll-scrubbed verified 30-day Instagram view counter: 62,400 -> 87,100
      const countT = easeOutCubic(remap(p, 0.395, 0.46));
      const countVal = Math.round(62400 + (87100 - 62400) * countT);
      viewCounterEl.textContent = countVal.toLocaleString("en-US");
    }

    // Section 04 · Featured Work (60% -> 90.5%)
    const inProj = p >= 0.598 && p < 0.91;
    layerProj.classList.toggle("on", inProj);
    layerProj.classList.toggle("live", p >= 0.625 && p < 0.885);

    if (inProj) {
      layerProj.style.opacity = "1";

      const projIn = easeOutCubic(remap(p, 0.6, 0.632));
      const projOut = 1 - remap(p, 0.88, 0.908);
      const projVis = Math.min(projIn, projOut);
      const projY = (1 - projIn) * 14;
      projectorBtn.style.opacity = projVis.toFixed(3);
      projectorBtn.style.transform = `translate3d(0, ${projY.toFixed(1)}px, 0)`;
      projHint.style.opacity = (projVis * 0.72).toFixed(3);

      const wallIn = easeOutCubic(remap(p, 0.62, 0.652));
      const wallOut = easeInOutCubic(1 - remap(p, 0.865, 0.898));
      const wallAlpha = Math.min(wallIn, wallOut);
      const wallScale = 0.935 + 0.065 * wallAlpha;
      projWall.style.opacity = wallAlpha.toFixed(3);
      projWall.style.transform = `scale(${wallScale.toFixed(4)})`;

      beamIntensity = wallAlpha;

      const capAlpha = Math.min(easeOutCubic(remap(p, 0.635, 0.66)), 1 - remap(p, 0.86, 0.888));
      projCaption.style.opacity = capAlpha.toFixed(3);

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

    // Section 05 · Say Hi (91% -> 100% — timed after dark->ivory transition for crisp legibility)
    const inContact = p >= 0.908;
    layerContact.classList.toggle("on", inContact);
    layerContact.classList.toggle("live", p >= 0.918);
    if (inContact) {
      const contactAlpha = easeOutCubic(remap(p, 0.91, 0.952));
      layerContact.style.opacity = contactAlpha.toFixed(3);
    }
  }

  function rafLoop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastRafTime) / 1000));
    lastRafTime = now;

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
     11. Pearlescent iPod Navigation Widget (Menu + Circular Click Wheel)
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
     12. Custom Cursor & Fluffy Companion Sprite (Fine Pointer)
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
      const hit = e.target && e.target.closest && e.target.closest(".hit, a, button, [role='slider'], [data-zoom]");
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
     13. Boot & Dismiss Preloader
     ------------------------------------------------------------------------ */
  const GALLERY_PRELOAD = [
    "g-mix_team.jpg", "g-mix_sign.jpg", "g-c_mix.jpg",
    "g-knowit.jpg", "g-teach1.jpg", "g-teach2.jpg", "g-srikandi_card.jpg", "g-jss_card.jpg",
    "g-jsc1.jpg", "g-jsc2.jpg", "g-jsc3.jpg", "g-jsc4.jpg", "g-jsc5.jpg", "g-jsc6.jpg", "g-jsc7.jpg", "g-jsc8.jpg", "g-jsc9.jpg",
    "g-ris1.jpg", "g-ris2.jpg", "g-ris3.jpg", "g-ris4.jpg", "g-ris5.jpg", "g-ris6.jpg", "g-ris7.jpg", "g-ris8.jpg",
    "g-doc.jpg", "g-tracker.jpg",
    "g-mod_beauty.jpg", "g-mod_editorial.jpg", "g-mod_teddy.jpg", "g-mod_cafe.jpg", "g-mod_mirror.jpg", "g-mod_char.jpg",
    "g-ig_profile.jpg", "g-insights.jpg",
    ...CURATED_CERTS.map((c) => `g-${c.src}`),
  ];
  const warmedImages = [];

  function warmModalGallery() {
    const seen = new Set();
    GALLERY_PRELOAD.forEach((file) => {
      if (seen.has(file)) return;
      seen.add(file);
      const im = new Image();
      im.decoding = "async";
      im.src = `assets/nicole/${file}`;
      warmedImages.push(im);
    });
  }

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
      warmModalGallery();
    } else {
      window.addEventListener("load", () => {
        dismiss();
      }, { once: true });
      warmModalGallery();
      setTimeout(dismiss, 900);
    }
  }

  init();
})();
