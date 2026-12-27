/* =========================================================
   EMDADUL DYNAMICS — Interactive 3D Hero Stage Controller
   - Discipline rail (Content / AI / Mechanical & Mechatronics / Architecture / Interior)
   - Elliptical 3D orbiting project ring synced with Spotlight 3D screen
   - Mouse-driven 3D stage parallax
   - Stacked 3D Diary/Blog deck ("Article - 01") loaded from articles.json
   ========================================================= */

(function () {
  const stage = document.getElementById("stage-scene");
  if (!stage) return;

  const orbitLayer = document.getElementById("orbit-layer");
  const spotlightScreen = document.getElementById("spotlight-screen");
  const spotlightImg = document.getElementById("spotlight-img");
  const spotlightChip = document.getElementById("spotlight-chip");
  const spotlightDetails = document.getElementById("spotlight-details");
  const spotlightKicker = document.getElementById("spotlight-kicker");
  const spotlightTitle = document.getElementById("spotlight-title");
  const spotlightBullets = document.getElementById("spotlight-bullets");
  const spotlightSkills = document.getElementById("spotlight-skills");
  const spotlightAction = document.getElementById("spotlight-action");

  // Curated real portfolio items mapped to the 5 disciplines from the sketch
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

  let activeDiscipline = "mechanical";
  let activeIndex = 0;
  let orbitAngle = -0.3;
  let isHoveringOrbit = false;
  let orbitNodes = [];
  let currentItem = null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderSpotlight(item) {
    currentItem = item;
    spotlightDetails.classList.add("is-swapping");

    setTimeout(() => {
      spotlightImg.src = item.image;
      spotlightImg.alt = item.title;
      spotlightChip.textContent = item.code;
      spotlightKicker.textContent = item.kicker;
      spotlightTitle.textContent = item.title;
      spotlightBullets.innerHTML = item.bullets.map((b) => `<li>${b}</li>`).join("");
      spotlightSkills.innerHTML = item.skills.map((s) => `<span class="skill-orb">${s}</span>`).join("");

      if (item.href) {
        const isExternalPage = item.href.includes("article.html");
        spotlightAction.href = item.href;
        spotlightAction.target = isExternalPage ? "_blank" : "";
        spotlightAction.rel = isExternalPage ? "noopener noreferrer" : "";
        spotlightAction.dataset.projectId = "";
        spotlightAction.textContent = isExternalPage ? "Read Post ↗" : "Explore ↗";
      } else {
        spotlightAction.href = "#projects";
        spotlightAction.target = "";
        spotlightAction.rel = "";
        spotlightAction.dataset.projectId = item.projectId || "";
        spotlightAction.textContent = "Inspect Project ↗";
      }
      spotlightDetails.classList.remove("is-swapping");
    }, 110);
  }

  function activateItem(item) {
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
      const card = document.querySelector(`.project-card[data-id="${item.projectId}"]`);
      if (card) card.click();
      else document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  spotlightScreen.addEventListener("click", () => activateItem(currentItem));
  spotlightScreen.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activateItem(currentItem);
    }
  });
  spotlightAction.addEventListener("click", (e) => {
    const pid = spotlightAction.dataset.projectId;
    if (pid) {
      e.preventDefault();
      activateItem(currentItem);
    }
  });

  function buildOrbitNodes() {
    const items = STAGE_ITEMS[activeDiscipline] || STAGE_ITEMS.mechanical;
    orbitLayer.innerHTML = "";
    orbitNodes = items.map((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `orbit-node${idx === activeIndex ? " active" : ""}`;
      btn.innerHTML = `
        <img src="${item.image}" alt="" class="orbit-thumb" />
        <span class="orbit-label">${item.short}</span>
      `;
      btn.setAttribute("aria-label", `Focus ${item.title}`);
      btn.addEventListener("click", () => {
        activeIndex = idx;
        orbitNodes.forEach((n, i) => n.classList.toggle("active", i === idx));
        renderSpotlight(item);
      });
      btn.addEventListener("mouseenter", () => { isHoveringOrbit = true; });
      btn.addEventListener("mouseleave", () => { isHoveringOrbit = false; });
      orbitLayer.appendChild(btn);
      return btn;
    });
    renderSpotlight(items[activeIndex] || items[0]);
    positionOrbitNodes();
  }

  function positionOrbitNodes() {
    const total = orbitNodes.length;
    if (!total) return;
    const isNarrow = window.innerWidth <= 900;
    const rx = isNarrow ? 142 : 184;
    const ry = isNarrow ? 148 : 162;

    orbitNodes.forEach((node, idx) => {
      const theta = orbitAngle + (idx * Math.PI * 2) / total;
      const x = Math.cos(theta) * rx;
      const y = Math.sin(theta) * ry - 18;
      const depth = (Math.sin(theta) + 1) / 2; // 0 = far back, 1 = front
      const scale = 0.82 + depth * 0.28;
      const opacity = 0.68 + depth * 0.32;
      const zIndex = Math.round(depth * 20) + 1;

      node.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) scale(${scale.toFixed(3)})`;
      node.style.opacity = opacity.toFixed(2);
      // Keep nodes behind portrait when on the top-rear arc, in front when lower-front
      node.style.zIndex = depth > 0.56 ? String(20 + zIndex) : "5";
    });
  }

  function animateOrbit() {
    if (!isHoveringOrbit && !reducedMotion) {
      orbitAngle += 0.0042;
      positionOrbitNodes();
    }
    requestAnimationFrame(animateOrbit);
  }

  // Discipline buttons
  document.querySelectorAll(".disc-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const disc = btn.dataset.disc;
      if (!STAGE_ITEMS[disc]) return;
      document.querySelectorAll(".disc-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeDiscipline = disc;
      activeIndex = 0;
      buildOrbitNodes();
    });
  });

  // Mouse 3D parallax on desktop
  const heroStage = document.querySelector(".hero-3d-stage");
  if (heroStage && !reducedMotion) {
    heroStage.addEventListener("mousemove", (e) => {
      if (window.innerWidth <= 900) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      stage.style.transform = `rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 3.5).toFixed(2)}deg)`;
    });
    heroStage.addEventListener("mouseleave", () => {
      stage.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  window.addEventListener("resize", positionOrbitNodes);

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

  // Boot 3D hero stage
  buildOrbitNodes();
  animateOrbit();
})();
