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
  const spotlightKicker = document.getElementById("spotlight-kicker");
  const spotlightTitle = document.getElementById("spotlight-title");
  const spotlightBullets = document.getElementById("spotlight-bullets");
  const spotlightSkills = document.getElementById("spotlight-skills");
  const spotlightAction = document.getElementById("spotlight-action");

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

  // Draw the crisp matching geometric SVG circle behind the cards
  function drawOrbitSvg(ox, oy, rx, ry, w, h) {
    if (!orbitSvg) return;
    orbitSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    orbitSvg.innerHTML = `
      <ellipse cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"
        fill="none" stroke="rgba(17,19,21,0.2)" stroke-width="1.35" stroke-dasharray="6 9" />
      <ellipse cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" rx="${(rx * 0.72).toFixed(1)}" ry="${(ry * 0.72).toFixed(1)}"
        fill="none" stroke="rgba(126,31,47,0.12)" stroke-width="1" stroke-dasharray="3 9" />
    `;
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
      // Generous TRUE circular/elliptical orbit centered around portrait pedestal
      const rx = Math.min(315, w * 0.345);
      const ry = Math.min(182, h * 0.335);
      const ox = Math.max(rx + 28, Math.min(w - rx - 52, w * 0.575));
      const oy = 216;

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
    pos = dragStartPos - dx / DRAG_SENSITIVITY;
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
  let baseSpeed = 0.42; // px/frame calm steady cruise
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
          <span class="notice-badge">${art.code || "POST"}</span>
        </div>
        <div class="notice-title">
          <strong>${art.title}</strong>
        </div>
      </a>
    `;
  }

  function startNoticeTicker(list) {
    if (!noticeTrack || !list.length) return;
    // Duplicate cards twice so the continuous upward loop is seamless
    const html = list.map(renderNoticeCard).join("");
    noticeTrack.innerHTML = html + html;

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
    if (noticeTrack) loopHeight = noticeTrack.scrollHeight / 2;
  });

  // Boot!
  layoutDisciplineDrum();
  buildCards();
})();
