/* =========================================================
   EMDADUL DYNAMICS — Drag-to-View 3D Scaling Carousel Hero
   - NO automatic rotation!
   - Smooth pointer/touch drag scrubs a continuous orbital curve:
       * Drag RIGHT → LEFT: small card waiting on the side glides
         smoothly into the left spotlight & grows to full size (1.0),
         while the active card shrinks smoothly up to the top perch.
       * Drag LEFT → RIGHT: small card at the top glides smoothly
         down into the left spotlight & grows to full size (1.0).
   - Snap-to-nearest spring easing on release
   - Clicking any card either focuses it (if small) or opens details (if active)
   ========================================================= */

(function () {
  const arena = document.getElementById("carousel-arena");
  if (!arena) return;

  const cardsLayer = document.getElementById("drag-cards-layer");
  const spotlightDetails = document.getElementById("spotlight-details");
  const spotlightKicker = document.getElementById("spotlight-kicker");
  const spotlightTitle = document.getElementById("spotlight-title");
  const spotlightBullets = document.getElementById("spotlight-bullets");
  const spotlightSkills = document.getElementById("spotlight-skills");
  const spotlightAction = document.getElementById("spotlight-action");

  const STAGE_ITEMS = {
    mechanical: [
      {
        code: "PRJ-01",
        kicker: "MECHANICAL & MECHATRONICS",
        title: "FM Bot — Field-Marking Robot",
        bullets: [
          "Autonomous playground-marking robot built with mobile app control.",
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
        short: "Filament Machine",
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
        short: "Cone Robot",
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
        short: "Robotic Arm",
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

  let activeDiscipline = "mechanical";
  let items = STAGE_ITEMS[activeDiscipline];
  let cardEls = [];

  // Continuous carousel position (NO auto-rotation — moves ONLY by drag/controls!)
  let pos = 0;
  let targetPos = 0;
  let activeRoundedIdx = -1;
  let snapRaf = null;

  // Drag state
  let isDragging = false;
  let dragStartX = 0;
  let dragStartPos = 0;
  let dragMoved = false;

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /*
   * Desktop orbital curve waypoints keyed by signed offset `d` from the active card:
   *   d =  0 : FULL spotlight position on the LEFT (scale 1.0)
   *   d = -1 : Small card at the TOP above the portrait -> drag LEFT->RIGHT pulls it down & GROWS it to 1.0!
   *   d = +1 : Small card approaching from the RIGHT-SIDE / MID arc -> drag RIGHT->LEFT pulls it left & GROWS it to 1.0!
   *   d = +2 : Small card on lower-right orbit
   *   d = -2 : Small card tucked along upper-right rear arc
   */
  function sampleDesktopWaypoint(d, w, h) {
    // Card base box is 390 x 248 (center-origin transform).
    // Matching endpoints at d = -2.5 and +2.5 prevent any jump when wrapping behind the portrait.
    const anchors = [
      { d: -2.5, cx: w * 0.91, cy: h * 0.30, scale: 0.22, rotY: -20, op: 0.42, z: 3 },
      { d: -2.0, cx: w * 0.85, cy: h * 0.16, scale: 0.25, rotY: -14, op: 0.65, z: 6 },
      { d: -1.0, cx: w * 0.68, cy: h * 0.12, scale: 0.34, rotY: -4,  op: 0.96, z: 18 },
      { d:  0.0, cx: 212,      cy: 158,      scale: 1.00, rotY: 8,   op: 1.00, z: 32 },
      { d:  1.0, cx: w * 0.89, cy: h * 0.46, scale: 0.34, rotY: -12, op: 0.96, z: 18 },
      { d:  2.0, cx: w * 0.88, cy: h * 0.76, scale: 0.27, rotY: -16, op: 0.80, z: 10 },
      { d:  2.5, cx: w * 0.91, cy: h * 0.30, scale: 0.22, rotY: -20, op: 0.42, z: 3 }
    ];

    const clamped = Math.max(-2.5, Math.min(2.5, d));
    let a = anchors[0];
    let b = anchors[anchors.length - 1];
    for (let i = 0; i < anchors.length - 1; i++) {
      if (clamped >= anchors[i].d && clamped <= anchors[i + 1].d) {
        a = anchors[i];
        b = anchors[i + 1];
        break;
      }
    }
    const span = b.d - a.d || 1;
    const t = (clamped - a.d) / span;
    // Slight smooth curve on scale so growth feels dramatic and physical
    return {
      cx: lerp(a.cx, b.cx, t),
      cy: lerp(a.cy, b.cy, t),
      scale: lerp(a.scale, b.scale, t),
      rotY: lerp(a.rotY, b.rotY, t),
      op: lerp(a.op, b.op, t),
      z: Math.round(lerp(a.z, b.z, t))
    };
  }

  function sampleMobileWaypoint(d, w, h) {
    const cx = w * 0.5 + d * w * 0.54;
    const dist = Math.abs(d);
    return {
      cx,
      cy: h * 0.5,
      scale: Math.max(0.58, 1 - dist * 0.32),
      rotY: -d * 18,
      op: Math.max(0.25, 1 - dist * 0.52),
      z: Math.round(30 - dist * 10)
    };
  }

  function layoutCards() {
    const n = cardEls.length;
    if (!n) return;
    const isMobile = window.innerWidth <= 960;
    const box = isMobile ? cardsLayer.getBoundingClientRect() : arena.getBoundingClientRect();
    const w = box.width || 800;
    const h = box.height || 520;
    const cardW = cardEls[0].offsetWidth || 390;
    const cardH = cardEls[0].offsetHeight || 248;

    const nearest = mod(Math.round(pos), n);

    cardEls.forEach((el, idx) => {
      // Shortest signed wrapped offset d in [-n/2, +n/2)
      let d = idx - pos;
      d = mod(d + n / 2, n) - n / 2;

      const wp = isMobile ? sampleMobileWaypoint(d, w, h) : sampleDesktopWaypoint(d, w, h);
      const tx = wp.cx - cardW / 2;
      const ty = wp.cy - cardH / 2;

      el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateY(${wp.rotY.toFixed(1)}deg) scale(${wp.scale.toFixed(3)})`;
      el.style.opacity = wp.op.toFixed(2);
      el.style.zIndex = String(wp.z);
      el.classList.toggle("is-active", idx === nearest && Math.abs(d) < 0.45);
    });

    if (nearest !== activeRoundedIdx) {
      activeRoundedIdx = nearest;
      renderDetails(items[nearest]);
    }
  }

  function renderDetails(item) {
    if (!item) return;
    spotlightDetails.classList.add("is-swapping");
    setTimeout(() => {
      spotlightKicker.textContent = item.kicker;
      spotlightTitle.textContent = item.title;
      spotlightBullets.innerHTML = item.bullets.map((b) => `<li>${b}</li>`).join("");
      spotlightSkills.innerHTML = item.skills.map((s) => `<span class="skill-orb">${s}</span>`).join("");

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
      spotlightDetails.classList.remove("is-swapping");
    }, 90);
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
      pos += diff * 0.16;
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

  // Pointer drag handling (mouse + touch) — NO auto-rotate!
  const DRAG_SENSITIVITY = 270; // px per full project step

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
    // Right->Left (dx < 0) increases pos: pulls next small card INTO left spotlight!
    // Left->Right (dx > 0) decreases pos: pulls top small card DOWN INTO left spotlight!
    pos = dragStartPos - dx / DRAG_SENSITIVITY;
    layoutCards();
  });

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    arena.classList.remove("is-dragging");
    targetPos = Math.round(pos);
    animateToTarget();
    // Reset dragMoved shortly after click event fires
    setTimeout(() => { dragMoved = false; }, 40);
  }

  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  // Prev / Next step buttons
  document.getElementById("step-prev")?.addEventListener("click", () => stepBy(-1));
  document.getElementById("step-next")?.addEventListener("click", () => stepBy(1));

  // Action button
  spotlightAction.addEventListener("click", (e) => {
    const pid = spotlightAction.dataset.projectId;
    if (pid) {
      e.preventDefault();
      openItem(items[mod(Math.round(pos), items.length)]);
    }
  });

  // Discipline rail switcher
  document.querySelectorAll(".disc-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const disc = btn.dataset.disc;
      if (!STAGE_ITEMS[disc]) return;
      document.querySelectorAll(".disc-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeDiscipline = disc;
      buildCards();
    });
  });

  window.addEventListener("resize", layoutCards);

  // Stacked 3D Diary/Blog Deck ("Article - 01") loaded live from articles.json
  const deckFront = document.getElementById("deck-front");
  const deckImg = document.getElementById("deck-img");
  const deckBadge = document.getElementById("deck-badge");
  const deckTitle = document.getElementById("deck-title");
  let deckArticles = [];
  let deckIdx = 0;

  function renderDeck() {
    if (!deckArticles.length) return;
    const art = deckArticles[deckIdx];
    deckFront.href = `./article.html?slug=${encodeURIComponent(art.slug)}`;
    deckBadge.textContent = art.code || `ARTICLE ${String(deckIdx + 1).padStart(2, "0")}`;
    deckTitle.textContent = art.title;
    if (art.cover) {
      deckImg.src = art.cover;
      deckImg.alt = art.coverAlt || art.title;
    }
  }

  document.getElementById("deck-prev")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!deckArticles.length) return;
    deckIdx = (deckIdx - 1 + deckArticles.length) % deckArticles.length;
    renderDeck();
  });

  document.getElementById("deck-next")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!deckArticles.length) return;
    deckIdx = (deckIdx + 1) % deckArticles.length;
    renderDeck();
  });

  fetch(`./articles/articles.json?v=${Date.now()}`)
    .then((r) => (r.ok ? r.json() : []))
    .then((list) => {
      if (Array.isArray(list) && list.length) {
        deckArticles = list;
        renderDeck();
      }
    })
    .catch(() => {
      deckTitle.textContent = "Open Diary/Blog";
    });

  // Boot stationary drag-to-view 3D stage
  buildCards();
})();
