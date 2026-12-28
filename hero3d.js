/* =========================================================
   EMDADUL DYNAMICS — Interactive 3D Circular Hero Stage (v7)
   1. TRUE geometric circular/elliptical rolling animation (NO auto-rotate!)
   2. Generous spacing around portrait pedestal
   3. Tiny-pixel decode/materialize animation on full-view project text
   4. Softly dimmed inactive small cards for clean focus
   5. Left-side vertical rolling discipline drum (wheel scroll + click, centered active)
   6. Right-side Diary/Blog notice board auto-scrolling down→top, speeds up on scroll
   ========================================================= */

(function () {
  const arena = document.getElementById("carousel-arena");
  if (!arena) return;

  const cardsLayer = document.getElementById("drag-cards-layer");
  const orbitSvg = document.getElementById("orbit-svg");
  const avatarStack = document.querySelector(".avatar-stack");
  const particleCanvas = document.getElementById("orbit-particles");
  const pCtx = particleCanvas ? particleCanvas.getContext("2d") : null;
  const spotlightKicker = document.getElementById("spotlight-kicker");
  const spotlightTitle = document.getElementById("spotlight-title");
  const spotlightBullets = document.getElementById("spotlight-bullets");
  const spotlightSkills = document.getElementById("spotlight-skills");
  const spotlightAction = document.getElementById("spotlight-action");
  const spotlightTry = document.getElementById("spotlight-try");

  const DISCIPLINE_ORDER = ["content", "ai", "mechanical", "architecture", "interior"];

  const STAGE_ITEMS = {
    mechanical: [
      {
        code: "PRJ-01",
        kicker: "MECHANICAL & MECHATRONICS",
        title: "FM Bot — Field-Marking Robot",
        bullets: [
          "Autonomous playground-marking robot with mobile app control.",
          "SolidWorks chassis, steering linkages & Arduino motor control."
        ],
        skills: ["SolidWorks", "Arduino", "IR Sensors", "Bluetooth"],
        image: "./assets/projects/fm-bot-main.jpg",
        short: "FM Bot",
        projectId: "fm-bot"
      },
      {
        code: "PRJ-02",
        kicker: "TOOL & DIE DESIGN",
        title: "L-Bending Die-Punch Setup",
        bullets: [
          "Precision sheet-metal L-bending die, punch & press setup.",
          "Clearance calculation & interactive stroke validation."
        ],
        skills: ["Die Design", "Sheet Metal", "Press Tooling"],
        image: "./assets/projects/l-bending-die.png",
        short: "Die Setup",
        projectId: "l-bending-die"
      },
      {
        code: "PRJ-03",
        kicker: "SUSTAINABLE PRODUCT CAD",
        title: "3D Printer Filament Machine",
        bullets: [
          "Complete mechanical assembly recycling waste plastic bottles.",
          "Extrusion block, drive motor pulley & winding spool."
        ],
        skills: ["SolidWorks", "Full Assembly", "DFM"],
        image: "./assets/projects/filament-machine.jpg",
        short: "Filament",
        projectId: "filament-machine"
      },
      {
        code: "PRJ-04",
        kicker: "AUTOMATION & ROBOTICS",
        title: "Street Cone Management Robot",
        bullets: [
          "Automated gantry-arm mechanism to pick and place road cones.",
          "Screw actuator mast, servo housings & custom cone hook."
        ],
        skills: ["Automation", "SolidWorks", "Actuators"],
        image: "./assets/projects/street-cone-robot.png",
        short: "Cone Bot",
        projectId: "street-cone-robot"
      },
      {
        code: "PRJ-05",
        kicker: "ROBOTICS KINEMATICS",
        title: "Industrial Robotic Arm",
        bullets: [
          "Multi-axis articulated manipulator with parallel gripper.",
          "Reinforced pedestal base & geared rotary joints."
        ],
        skills: ["Robotics", "SolidWorks", "Kinematics"],
        image: "./assets/projects/robotic-arm.png",
        short: "Robot Arm",
        projectId: "industrial-robotic-arm"
      }
    ],
    ai: [
      {
        code: "PRJ-11",
        kicker: "AI & SYSTEMS TOOL",
        title: "PDF & Photo Size-Limit Compressor",
        bullets: [
          "Live browser app, desktop GUI & CLI for PDFs and photos (KB/MB limits).",
          "Adaptive binary search maximizes sharpness while staying under target."
        ],
        skills: ["Python", "PyMuPDF", "PDF & Photo", "Web App"],
        image: "./assets/projects/pdf-compressor.png",
        short: "PDF Tool",
        projectId: "pdf-size-limit-compressor",
        tryUrl: "./tools/pdf-compressor/"
      },
      {
        code: "ART-03",
        kicker: "AI & ENGINEERING",
        title: "Impact of AI in Mechanical Engineering",
        bullets: [
          "How generative design, FEA surrogates & vision QA change CAD.",
          "Practical guide connecting physics with AI automation."
        ],
        skills: ["Generative Design", "FEA", "Smart Factory"],
        image: "./articles/images/ai-mech-cover.jpg",
        short: "AI in ME",
        href: "./article.html?slug=impact-of-ai-in-mechanical-engineering"
      },
      {
        code: "PRJ-10",
        kicker: "AI & SYSTEMS",
        title: "Custom Workspace for Content Creator",
        bullets: [
          "Modular Notion operating system managing 4+ social channels.",
          "Centralized ideation, publishing calendar & workflows."
        ],
        skills: ["Notion", "n8n", "AI Workflows"],
        image: "./articles/images/ai-mech-cad-sim.jpg",
        short: "Creator OS",
        projectId: "notion-creator-workspace"
      },
      {
        code: "ART-01",
        kicker: "PHYSICAL AI & MECHATRONICS",
        title: "Inside FM Bot: SolidWorks & Arduino",
        bullets: [
          "From CAD validation to IR sensing and Bluetooth phone control.",
          "Field lessons from leading a full mechatronics build."
        ],
        skills: ["Mechatronics", "Sensors", "Embedded AI"],
        image: "./articles/images/ai-mech-smart-factory.jpg",
        short: "FM Bot Log",
        href: "./article.html?slug=inside-fm-bot-autonomous-field-marking-robot"
      }
    ],
    content: [
      {
        code: "PRJ-10",
        kicker: "CONTENT & SYSTEMS",
        title: "Custom Workspace for Content Creator",
        bullets: [
          "End-to-end Notion system for multi-channel production.",
          "Templates, documentation & revision-ready workflows."
        ],
        skills: ["Notion", "Content Pipeline", "Operations"],
        image: "./articles/images/ai-mech-cad-sim.jpg",
        short: "Workspace",
        projectId: "notion-creator-workspace"
      },
      {
        code: "ART-03",
        kicker: "DIARY / BLOG",
        title: "Impact of AI in Mechanical Engineering",
        bullets: [
          "Illustrated technical essay with custom CAD & factory visuals.",
          "Opens full standalone reading view in a new window."
        ],
        skills: ["Writing", "AI Strategy", "Editorial"],
        image: "./articles/images/ai-mech-cover.jpg",
        short: "AI Essay",
        href: "./article.html?slug=impact-of-ai-in-mechanical-engineering"
      },
      {
        code: "ART-02",
        kicker: "QUALITY ENGINEERING",
        title: "PFMEA, Control Plans & Kaizen Notes",
        bullets: [
          "Practical shop-floor insights from Rama Steel Forge.",
          "Ishikawa root cause analysis & dimensional inspection."
        ],
        skills: ["PFMEA", "Kaizen", "Ishikawa"],
        image: "./assets/projects/l-bending-die.png",
        short: "PFMEA Note",
        href: "./article.html?slug=pfmea-control-plans-kaizen-steel-forge"
      }
    ],
    architecture: [
      {
        code: "PRJ-09",
        kicker: "ARCHITECTURAL CAD",
        title: "Architectural CAD Projects Collection",
        bullets: [
          "50+ production-ready 2D floor plans & CAD layouts delivered.",
          "AutoCAD precision drafting for international clients."
        ],
        skills: ["AutoCAD", "Floor Plans", "2D Drafting"],
        image: "./assets/projects/architect-cad.png",
        short: "Floor Plans",
        projectId: "architect-cad"
      },
      {
        code: "SVC-03",
        kicker: "PLANNING & LAYOUT",
        title: "Workable CAD Floor Plan Service",
        bullets: [
          "Optimized residential & commercial space planning roadmaps.",
          "Aligned to client requirements, starting from $50."
        ],
        skills: ["Space Planning", "CAD Layout", "Blueprints"],
        image: "./assets/projects/architect-cad.png",
        short: "CAD Service",
        href: "#services"
      },
      {
        code: "PRJ-08",
        kicker: "SURFACE & FORM CAD",
        title: "Speed Boat Hull & Deck Model",
        bullets: [
          "Complex lofted geometry & aerodynamic fairing in SolidWorks.",
          "Showcasing sculpted exterior form & detailing."
        ],
        skills: ["Surface CAD", "Lofting", "3D Modeling"],
        image: "./assets/projects/speed-boat.png",
        short: "Form CAD",
        projectId: "speed-boat"
      }
    ],
    interior: [
      {
        code: "SVC-04",
        kicker: "INTERIOR & EXTERIOR 3D",
        title: "3D Visualisation & Interiors",
        bullets: [
          "Realistic interior & exterior renders with trending materials.",
          "Walkthrough views from multiple camera angles."
        ],
        skills: ["3D Visualisation", "Lighting", "Materials"],
        image: "./assets/projects/architect-cad.png",
        short: "3D Visuals",
        href: "#services"
      },
      {
        code: "PRJ-06",
        kicker: "CONSUMER OBJECT DESIGN",
        title: "Automatic Pocket Trash Concept",
        bullets: [
          "Sleek compact bin featuring a geared iris-lid mechanism.",
          "Blending aesthetic interior form with clever actuation."
        ],
        skills: ["Product Design", "Iris Gear", "Concept CAD"],
        image: "./assets/projects/pocket-trash.png",
        short: "Pocket Bin",
        projectId: "pocket-trash"
      },
      {
        code: "PRJ-09",
        kicker: "SPATIAL LAYOUTS",
        title: "All CAD Projects (Architectural)",
        bullets: [
          "Full-service floor planning bridging interior flow & structure.",
          "Delivered across Fiverr, LinkedIn, Meta & local agencies."
        ],
        skills: ["AutoCAD", "Interior Flow", "Layouts"],
        image: "./assets/projects/architect-cad.png",
        short: "Layouts",
        projectId: "architect-cad"
      }
    ]
  };

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  /* =========================================================
     1. LEFT-SIDE VERTICAL ROLLING DISCIPLINE DRUM
        Main card always centered; scroll wheel rolls up/down;
        others smoothly dim & tilt in 3D.
     ========================================================= */
  const discRail = document.getElementById("discipline-rail");
  const discBtns = Array.from(document.querySelectorAll(".disc-btn"));
  let discIdx = DISCIPLINE_ORDER.indexOf("mechanical");
  if (discIdx < 0) discIdx = 2;

  function layoutDisciplineDrum() {
    const isMobile = window.innerWidth <= 960;
    const total = discBtns.length;
    if (isMobile) {
      discBtns.forEach((btn, i) => {
        btn.classList.toggle("active", i === discIdx);
        btn.style.transform = "";
        btn.style.opacity = "";
        btn.style.zIndex = "";
      });
      return;
    }

    discBtns.forEach((btn, i) => {
      let d = i - discIdx;
      d = mod(d + total / 2, total) - total / 2;
      const dist = Math.abs(d);
      const y = d * 62;
      const scale = Math.max(0.72, 1 - dist * 0.14);
      const rotX = -d * 18;
      const opacity = d === 0 ? 1 : dist === 1 ? 0.42 : 0.18;
      const z = Math.round(30 - dist * 10);

      btn.classList.toggle("active", d === 0);
      btn.style.transform = `translateY(calc(-50% + ${y}px)) rotateX(${rotX}deg) scale(${scale})`;
      btn.style.opacity = String(opacity);
      btn.style.zIndex = String(z);
    });
  }

  function setDisciplineByIndex(nextIdx) {
    const total = DISCIPLINE_ORDER.length;
    discIdx = mod(nextIdx, total);
    activeDiscipline = DISCIPLINE_ORDER[discIdx];
    layoutDisciplineDrum();
    buildCards();
  }

  discBtns.forEach((btn, i) => {
    btn.addEventListener("click", () => setDisciplineByIndex(i));
  });

  // Mouse wheel scrolling on left discipline drum rolls it up & down
  let wheelLock = 0;
  discRail?.addEventListener(
    "wheel",
    (e) => {
      if (window.innerWidth <= 960) return;
      e.preventDefault();
      const now = Date.now();
      if (now - wheelLock < 190) return;
      wheelLock = now;
      const delta = e.deltaY > 0 ? 1 : -1;
      setDisciplineByIndex(discIdx + delta);
    },
    { passive: false }
  );

  /* =========================================================
     2. TRUE CIRCULAR DRAG-TO-VIEW 3D PROJECT CAROUSEL
     ========================================================= */
  let activeDiscipline = DISCIPLINE_ORDER[discIdx];
  let items = STAGE_ITEMS[activeDiscipline];
  let cardEls = [];
  let pos = 0;
  let targetPos = 0;
  let activeRoundedIdx = -1;
  let snapRaf = null;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartPos = 0;
  let dragMoved = false;

  let lastOrbit = { ox: 500, oy: 216, rx: 315, ry: 182, w: 880, h: 545 };
  let dragVel = 0;
  let lastPosForVel = 0;

  // Draw the crisp matching geometric SVG circle behind the cards
  function drawOrbitSvg(ox, oy, rx, ry, w, h) {
    lastOrbit = { ox, oy, rx, ry, w, h };
    if (!orbitSvg) return;
    orbitSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    orbitSvg.innerHTML = `
      <ellipse cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"
        fill="none" stroke="rgba(17,19,21,0.2)" stroke-width="1.35" stroke-dasharray="6 9" />
      <ellipse cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" rx="${(rx * 0.72).toFixed(1)}" ry="${(ry * 0.72).toFixed(1)}"
        fill="none" stroke="rgba(126,31,47,0.12)" stroke-width="1" stroke-dasharray="3 9" />
    `;
  }

  /* =========================================================
     130+ TINY MECHANICAL & PIXEL PARTICLES ALONG ORBITAL PATH
     Drifts softly like snow; bursts kinetically during dragging!
     ========================================================= */
  const PARTICLE_COUNT = 135;
  const PARTICLE_COLORS = [
    "rgba(17, 19, 21, 0.55)",
    "rgba(126, 31, 47, 0.58)",
    "rgba(29, 78, 216, 0.48)",
    "rgba(96, 104, 118, 0.50)"
  ];
  // shape: 0=pixel, 1=gear, 2=hex nut, 3=crosshair, 4=washer ring
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    angle: Math.random() * Math.PI * 2,
    radialOffset: (Math.random() - 0.5) * 68, // tight ribbon hugging the orbital arc
    yJitter: (Math.random() - 0.5) * 26,
    speed: 0.0005 + Math.random() * 0.0014,
    size: 1.6 + Math.random() * 3.1,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: (Math.random() - 0.5) * 0.03,
    shape: i % 5,
    color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
    alphaBase: 0.16 + Math.random() * 0.34,
    phase: Math.random() * Math.PI * 2
  }));

  function resizeParticleCanvas() {
    if (!particleCanvas || !pCtx) return;
    const rect = arena.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    particleCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    particleCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawParticleShape(ctx, p, size) {
    ctx.rotate(p.spin);
    if (p.shape === 0) {
      // Tiny pixel square
      ctx.fillRect(-size / 2, -size / 2, size, size);
    } else if (p.shape === 1) {
      // Micro 6-tooth mechanical gear
      const rOuter = size * 0.92;
      const rInner = size * 0.6;
      ctx.beginPath();
      for (let t = 0; t < 12; t++) {
        const a = (t * Math.PI) / 6;
        const r = t % 2 === 0 ? rOuter : rInner;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (p.shape === 2) {
      // Micro hex nut
      const r = size * 0.78;
      ctx.beginPath();
      for (let t = 0; t < 6; t++) {
        const a = (t * Math.PI) / 3;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (p.shape === 3) {
      // Precision crosshair (+)
      const r = size * 0.75;
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      ctx.stroke();
    } else {
      // Tiny washer ring
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function animateParticles() {
    if (particleCanvas && pCtx && window.innerWidth > 960) {
      const { ox, oy, rx, ry, w, h } = lastOrbit;
      pCtx.clearRect(0, 0, w, h);

      // Compute velocity from pos change so BOTH dragging and snapping energize the cloud + gently sway portrait!
      const rawVel = pos - lastPosForVel;
      lastPosForVel = pos;
      dragVel = dragVel * 0.86 + rawVel * 0.45;
      const energy = Math.min(1, Math.abs(dragVel) * 18);

      // Subtle living portrait sway while dragging projects
      if (avatarStack) {
        const shiftX = Math.max(-18, Math.min(18, dragVel * 140));
        const shiftY = Math.max(-8, Math.min(8, Math.abs(dragVel) * -55));
        const tilt = Math.max(-3.2, Math.min(3.2, dragVel * 26));
        avatarStack.style.transform = `translate(calc(-50% + ${shiftX.toFixed(2)}px), calc(-50% + ${shiftY.toFixed(2)}px)) rotate(${tilt.toFixed(2)}deg)`;
      }

      const tNow = performance.now() * 0.001;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Tiny ambient drift + strong kinetic flow along the orbit when dragging
        p.angle += p.speed * 0.35 + dragVel * (0.28 + (i % 7) * 0.06);
        p.spin += p.spinSpeed * (1 + energy * 4.5);

        const spread = 1 + energy * 0.65;
        const prx = rx + p.radialOffset * spread;
        const pry = ry + p.radialOffset * 0.62 * spread;
        const snowBob = Math.sin(tNow * 1.4 + p.phase) * (2.5 + energy * 7);
        const x = ox + Math.cos(p.angle) * prx;
        const y = oy + Math.sin(p.angle) * pry + p.yJitter * 0.35 + snowBob;

        const alpha = Math.min(0.92, p.alphaBase * (0.55 + energy * 1.55));
        const size = p.size * (0.9 + energy * 0.38);

        pCtx.save();
        pCtx.translate(x, y);
        pCtx.globalAlpha = alpha;
        pCtx.fillStyle = p.color;
        pCtx.strokeStyle = p.color;
        pCtx.lineWidth = 0.9;
        drawParticleShape(pCtx, p, size);
        pCtx.restore();
      }
    }
    requestAnimationFrame(animateParticles);
  }

  function layoutCards() {
    const n = cardEls.length;
    if (!n) return;
    const isMobile = window.innerWidth <= 960;
    const box = isMobile ? cardsLayer.getBoundingClientRect() : arena.getBoundingClientRect();
    const w = box.width || 880;
    const h = box.height || 545;
    const cardW = cardEls[0].offsetWidth || 340;
    const cardH = cardEls[0].offsetHeight || 214;

    const nearest = mod(Math.round(pos), n);

    if (isMobile) {
      cardEls.forEach((el, idx) => {
        let d = idx - pos;
        d = mod(d + n / 2, n) - n / 2;
        const dist = Math.abs(d);
        const cx = w * 0.5 + d * w * 0.62;
        const cy = h * 0.5;
        const scale = Math.max(0.55, 1 - dist * 0.34);
        const op = d === 0 || dist < 0.4 ? 1 : Math.max(0.22, 0.55 - dist * 0.25);
        el.style.transform = `translate3d(${(cx - cardW / 2).toFixed(1)}px, ${(cy - cardH / 2).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = op.toFixed(2);
        el.style.filter = dist < 0.35 ? "none" : "saturate(0.55)";
        el.style.zIndex = String(Math.round(30 - dist * 10));
        el.classList.toggle("is-active", idx === nearest && dist < 0.42);
      });
    } else {
      // Generous TRUE circular/elliptical orbit centered cleanly around the portrait with wider gap from full left card
      const rx = Math.min(332, w * 0.365);
      const ry = Math.min(190, h * 0.348);
      const ox = Math.max(rx + 18, Math.min(w - rx - 22, w * 0.69));
      const oy = 212;

      drawOrbitSvg(ox, oy, rx, ry, w, h);

      cardEls.forEach((el, idx) => {
        // Signed circular angular distance d in [-n/2, +n/2)
        let d = idx - pos;
        d = mod(d + n / 2, n) - n / 2;
        const absD = Math.abs(d);

        // TRUE circular angle: d = 0 sits at θ = π (9 o'clock — exact LEFT spotlight!)
        // Dragging right→left rolls smoothly clockwise/counter-clockwise around the FULL circle!
        const theta = Math.PI + (d / n) * Math.PI * 2;
        const cx = ox + Math.cos(theta) * rx;
        const cy = oy + Math.sin(theta) * ry;

        // Smooth bell-shaped focus peak only at d = 0 so cards grow ONLY as they approach the left spotlight
        const focus = Math.max(0, Math.cos(Math.min(Math.PI, absD * Math.PI * 0.92)) * 0.5 + 0.5);
        const scale = 0.25 + Math.pow(focus, 1.85) * 0.75; // small 0.25 → full 1.0!
        const rotY = Math.cos(theta) * -9; // subtle 3D facing angle around circle
        // Inactive small cards kept gently less visible (0.28..0.44) so main card pops!
        const op = focus > 0.75 ? 0.55 + focus * 0.45 : 0.24 + focus * 0.34;
        const isActive = idx === nearest && absD < 0.42;

        const tx = cx - cardW / 2;
        const ty = cy - cardH / 2;

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = isActive ? "1" : op.toFixed(2);
        el.style.filter = isActive ? "none" : "saturate(0.45) contrast(0.95)";
        el.style.zIndex = String(isActive ? 35 : Math.round(10 + focus * 14));
        el.classList.toggle("is-active", isActive);
      });
    }

    if (nearest !== activeRoundedIdx) {
      activeRoundedIdx = nearest;
      renderDetailsWithPixelEffect(items[nearest]);
    }
  }

  /* =========================================================
     3. TINY-PIXEL MATERIALIZE & MICRO-DECODE REVEAL ON TEXT
     ========================================================= */
  let decodeTimer = null;
  function pixelDecodeText(el, finalText) {
    clearInterval(decodeTimer);
    const glyphs = "▪▫░▒▓01#*+";
    let frame = 0;
    const totalFrames = 9;
    decodeTimer = setInterval(() => {
      frame++;
      if (frame >= totalFrames) {
        clearInterval(decodeTimer);
        el.textContent = finalText;
        return;
      }
      const revealCount = Math.floor((frame / totalFrames) * finalText.length);
      let out = "";
      for (let i = 0; i < finalText.length; i++) {
        if (i < revealCount || finalText[i] === " ") out += finalText[i];
        else out += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
    }, 28);
  }

  function restartAnim(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth; // trigger reflow for replay
    el.classList.add(cls);
  }

  function renderDetailsWithPixelEffect(item) {
    if (!item) return;
    pixelDecodeText(spotlightKicker, item.kicker);

    spotlightTitle.textContent = item.title;
    restartAnim(spotlightTitle, "pixel-reveal");

    spotlightBullets.innerHTML = item.bullets.map((b) => `<li>${b}</li>`).join("");
    restartAnim(spotlightBullets, "pixel-reveal-delay");

    spotlightSkills.innerHTML = item.skills
      .map((s, i) => `<span class="skill-orb pixel-pop" style="animation-delay:${(i * 0.055 + 0.08).toFixed(3)}s">${s}</span>`)
      .join("");

    if (spotlightTry) {
      if (item.tryUrl) {
        spotlightTry.href = item.tryUrl;
        spotlightTry.hidden = false;
      } else {
        spotlightTry.hidden = true;
      }
    }

    if (item.href) {
      const isPage = item.href.includes("article.html");
      spotlightAction.href = item.href;
      spotlightAction.target = isPage ? "_blank" : "";
      spotlightAction.rel = isPage ? "noopener noreferrer" : "";
      spotlightAction.dataset.projectId = "";
      spotlightAction.textContent = isPage ? "Read Post ↗" : "Explore ↗";
    } else {
      spotlightAction.href = "#projects";
      spotlightAction.target = "";
      spotlightAction.rel = "";
      spotlightAction.dataset.projectId = item.projectId || "";
      spotlightAction.textContent = "Inspect Project ↗";
    }
  }

  function openItem(item) {
    if (!item) return;
    if (spotlightTry) {
      if (item.tryUrl) {
        spotlightTry.href = item.tryUrl;
        spotlightTry.hidden = false;
      } else {
        spotlightTry.hidden = true;
      }
    }

    if (item.href) {
      if (item.href.startsWith("#")) {
        document.querySelector(item.href)?.scrollIntoView({ behavior: "smooth" });
      } else {
        window.open(item.href, "_blank", "noopener,noreferrer");
      }
      return;
    }
    if (item.projectId && typeof window.openModal === "function") {
      window.openModal(item.projectId);
    } else if (item.projectId) {
      document.querySelector(`.project-card[data-id="${item.projectId}"]`)?.click();
    }
  }

  function animateToTarget() {
    cancelAnimationFrame(snapRaf);
    function tick() {
      const diff = targetPos - pos;
      if (Math.abs(diff) < 0.002) {
        pos = targetPos;
        layoutCards();
        snapRaf = null;
        return;
      }
      pos += diff * 0.14;
      layoutCards();
      snapRaf = requestAnimationFrame(tick);
    }
    snapRaf = requestAnimationFrame(tick);
  }

  function stepBy(delta) {
    targetPos = Math.round(targetPos) + delta;
    animateToTarget();
  }

  function buildCards() {
    items = STAGE_ITEMS[activeDiscipline] || STAGE_ITEMS.mechanical;
    cardsLayer.innerHTML = "";
    pos = 0;
    targetPos = 0;
    activeRoundedIdx = -1;

    cardEls = items.map((item, idx) => {
      const el = document.createElement("div");
      el.className = "drag-card";
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-label", item.title);
      el.innerHTML = `
        <div class="drag-card-media">
          <img src="${item.image}" alt="${item.title}" draggable="false" />
          <span class="drag-card-chip">${item.code}</span>
          <span class="drag-card-label">${item.short}</span>
        </div>
      `;

      el.addEventListener("click", () => {
        if (dragMoved) return;
        const n = items.length;
        const nearest = mod(Math.round(pos), n);
        if (idx === nearest) {
          openItem(item);
        } else {
          let d = idx - Math.round(pos);
          d = mod(d + n / 2, n) - n / 2;
          targetPos = Math.round(pos) + d;
          animateToTarget();
        }
      });

      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openItem(item);
        }
      });

      cardsLayer.appendChild(el);
      return el;
    });

    layoutCards();
  }

  // Pointer drag handling (mouse + touch) — ZERO auto-rotation
  const DRAG_SENSITIVITY = 260;

  arena.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartPos = pos;
    cancelAnimationFrame(snapRaf);
    arena.classList.add("is-dragging");
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 6) dragMoved = true;
    // Natural drag direction fixed: dragging right (+) rolls ring right, dragging left (-) rolls left!
    pos = dragStartPos + dx / DRAG_SENSITIVITY;
    layoutCards();
  });

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    arena.classList.remove("is-dragging");
    targetPos = Math.round(pos);
    animateToTarget();
    setTimeout(() => { dragMoved = false; }, 40);
  }

  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  document.getElementById("step-prev")?.addEventListener("click", () => stepBy(-1));
  document.getElementById("step-next")?.addEventListener("click", () => stepBy(1));

  // Mouse-wheel scroll feature on the full-view project card & spotlight details
  let projectWheelLock = 0;
  function handleProjectWheel(e) {
    if (Math.abs(e.deltaY) < 4 && Math.abs(e.deltaX) < 4) return;
    e.preventDefault();
    const now = Date.now();
    if (now - projectWheelLock < 260) return;
    projectWheelLock = now;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    stepBy(delta > 0 ? 1 : -1);
  }

  arena.addEventListener(
    "wheel",
    (e) => {
      if (e.target.closest(".drag-card.is-active, .spotlight-details")) {
        handleProjectWheel(e);
      }
    },
    { passive: false }
  );

  spotlightAction.addEventListener("click", (e) => {
    const pid = spotlightAction.dataset.projectId;
    if (pid) {
      e.preventDefault();
      openItem(items[mod(Math.round(pos), items.length)]);
    }
  });

  /* =========================================================
     4. RIGHT-SIDE DIARY/BLOG AUTO-SCROLLING NOTICE BOARD
        Continuously moves slowly DOWN → TOP;
        Accelerates smoothly whenever scrolling!
     ========================================================= */
  const noticeBoard = document.getElementById("notice-board");
  const noticeTrack = document.getElementById("notice-track");
  let tickerY = 0;
  let scrollBoost = 0;
  let baseSpeed = 0.22; // calm slow gallery drift; accelerates on scroll
  let loopHeight = 0;
  let hoverPause = false;

  function renderNoticeCard(art) {
    const coverHtml = art.cover
      ? `<img src="${art.cover}" alt="${art.coverAlt || art.title}" loading="lazy" />`
      : "";
    return `
      <a class="notice-card" href="./article.html?slug=${encodeURIComponent(art.slug)}" target="_blank" rel="noopener noreferrer">
        <div class="notice-cover">
          ${coverHtml}
        </div>
        <div class="notice-title">
          <span class="notice-badge">${art.code || "POST"}</span>
          <strong>${art.title}</strong>
        </div>
      </a>
    `;
  }

  function startNoticeTicker(list) {
    if (!noticeTrack || !list.length) return;
    // Duplicate cards enough times so compact horizontal rows seamlessly fill the loop
    const copies = list.length < 4 ? 4 : 2;
    const html = list.map(renderNoticeCard).join("");
    noticeTrack.innerHTML = html.repeat(copies);

    requestAnimationFrame(() => {
      loopHeight = noticeTrack.scrollHeight / 2;
    });

    function tick() {
      if (loopHeight > 0 && !hoverPause) {
        const speed = baseSpeed + scrollBoost;
        tickerY += speed;
        if (tickerY >= loopHeight) tickerY -= loopHeight;
        if (tickerY < 0) tickerY += loopHeight;
        noticeTrack.style.transform = `translate3d(0, ${(-tickerY).toFixed(2)}px, 0)`;
      }
      // Smooth exponential decay back to calm cruise speed
      scrollBoost *= 0.92;
      if (Math.abs(scrollBoost) < 0.05) scrollBoost = 0;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  noticeBoard?.addEventListener("mouseenter", () => { hoverPause = true; });
  noticeBoard?.addEventListener("mouseleave", () => { hoverPause = false; });

  // Accelerate upward notice-board speed when user scrolls the page OR over the board!
  let lastPageScrollY = window.scrollY;
  window.addEventListener("scroll", () => {
    const dy = Math.abs(window.scrollY - lastPageScrollY);
    lastPageScrollY = window.scrollY;
    scrollBoost = Math.min(11, scrollBoost + dy * 0.12);
  }, { passive: true });

  noticeBoard?.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      hoverPause = false;
      const dir = e.deltaY >= 0 ? 1 : -1;
      scrollBoost = Math.max(-9, Math.min(12, scrollBoost + dir * 2.8));
    },
    { passive: false }
  );

  fetch(`./articles/articles.json?v=${Date.now()}`)
    .then((r) => (r.ok ? r.json() : []))
    .then((list) => {
      if (Array.isArray(list) && list.length) {
        startNoticeTicker(list);
      }
    })
    .catch(() => {
      // leave fallback markup visible
    });

  window.addEventListener("resize", () => {
    layoutDisciplineDrum();
    layoutCards();
    resizeParticleCanvas();
    if (noticeTrack) loopHeight = noticeTrack.scrollHeight / 2;
  });

  // Boot!
  layoutDisciplineDrum();
  buildCards();
  resizeParticleCanvas();
  animateParticles();
})();
