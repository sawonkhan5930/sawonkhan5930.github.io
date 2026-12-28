/* =========================================================
   EMDADUL DYNAMICS — Interactive Portfolio Script
   ========================================================= */

const PROJECTS = [
  {
    id: "fm-bot",
    code: "PRJ-01",
    title: "FM Bot — Autonomous Field-Marking Robot",
    category: "robotics",
    categoryLabel: "Robotics & Mechatronics",
    featured: true,
    wide: true,
    summary: "Completed mechatronics project that marks playgrounds automatically and smartly via mobile phone control.",
    details:
      "Led the design and development of an autonomous field-marking robot integrating mechanical design, embedded electronics, sensors, and Bluetooth mobile app control. Modeled the full chassis, steering linkage, wheel mounts, and motor mounts in SolidWorks, paired with Arduino-based motor control and IR sensors.",
    images: [
      "./assets/projects/fm-bot-main.jpg"
    ],
    alt: "SolidWorks 3D assembly of the FM Bot autonomous field-marking robot",
    tags: ["SolidWorks", "Arduino", "IR Sensors", "Bluetooth", "Project Lead"],
    links: [
      { label: "Google Drive Project Files", url: "https://drive.google.com/drive/folders/18AtTVGAB6brmMd4zZr8ejfVn98gW2z17?usp=drive_link" },
      { label: "Notion — FM Bot Program", url: "https://emdaduldynamics.notion.site/Program-28bfc786a7ea81abba6cd25f0adb0601?pvs=25" },
      { label: "Notion — 3D Models", url: "https://emdaduldynamics.notion.site/3D-Models-28bfc786a7ea811cb04df5d522a90f4a?pvs=25" }
    ]
  },
  {
    id: "l-bending-die",
    code: "PRJ-02",
    title: "L-Bending Die-Punch Setup",
    category: "cad",
    categoryLabel: "CAD & Tooling",
    featured: true,
    summary: "Precision sheet-metal L-bending die, punch, and interactive press stroke setup.",
    details:
      "Engineered an L-bending sheet-metal die-punch tooling setup complete with upper/lower frame, punch geometry, die cavity, workpiece alignment, and press speed visualization controls.",
    images: ["./assets/projects/l-bending-die.png"],
    alt: "3D visualization of an L-bending sheet-metal die-punch tooling setup",
    tags: ["Die & Punch Design", "Sheet Metal", "Press Tooling", "Motion Check"],
    links: [
      { label: "View on Notion", url: "https://emdaduldynamics.notion.site/L-Bending-Die-Punch-Setup-438fc786a7ea8084bd17f76ed82e69f4?pvs=25" }
    ]
  },
  {
    id: "filament-machine",
    code: "PRJ-03",
    title: "3D Printer Filament Machine from Waste Plastic",
    category: "cad",
    categoryLabel: "CAD & Tooling",
    featured: true,
    summary: "Sustainable mechanical assembly converting discarded plastic bottles into usable 3D printer filament.",
    details:
      "Full 3D assembly titled 'Design and Development of 3D Printer Filament from Waste Plastic: A Sustainable Approach.' Integrates bottle-strip feed holder, heated extrusion block, drive motor pulley system, control switchgear, and winding mechanism on a unified baseplate.",
    images: ["./assets/projects/filament-machine.jpg"],
    alt: "Full 3D CAD assembly of a waste-plastic 3D printer filament recycling machine",
    tags: ["SolidWorks", "Sustainability", "Full Assembly", "Product Design"],
    links: [
      { label: "View on Notion", url: "https://emdaduldynamics.notion.site/3d-Printer-Filament-making-machine-from-Waste-Plastic-438fc786a7ea804482b4f5b3925417b3?pvs=25" }
    ]
  },
  {
    id: "street-cone-robot",
    code: "PRJ-04",
    title: "Street Cone Management Robot",
    category: "robotics",
    categoryLabel: "Robotics & Mechatronics",
    featured: false,
    summary: "Automated gantry-arm mechanism designed to pick, lift, and position traffic safety cones.",
    details:
      "Multi-part SolidWorks assembly featuring servo housings, vertical screw actuator mast, horizontal gantry arm, screw runner, and custom cone mount hook engineered for automated roadside cone deployment and retrieval.",
    images: ["./assets/projects/street-cone-robot.png"],
    alt: "SolidWorks assembly of a street cone management robot picking up a traffic cone",
    tags: ["SolidWorks", "Automation", "Actuators", "Assembly"],
    links: [
      { label: "View on Notion", url: "https://emdaduldynamics.notion.site/Street-Cone-Management-Robot-438fc786a7ea808c94c1c1f643e3261c?pvs=25" }
    ]
  },
  {
    id: "industrial-robotic-arm",
    code: "PRJ-05",
    title: "Industrial Robotic Arm",
    category: "robotics",
    categoryLabel: "Robotics & Mechatronics",
    featured: false,
    summary: "Articulated multi-axis robotic manipulator with reinforced base and mechanical gripper.",
    details:
      "3D CAD model of an articulated industrial robotic arm incorporating a bolted pedestal base, geared rotary joint housings, upper/lower structural arms, wrist actuator assembly, and dual-jaw parallel gripper.",
    images: ["./assets/projects/robotic-arm.png"],
    alt: "3D CAD render of an articulated green industrial robotic arm with blue gripper",
    tags: ["Robotics", "Kinematics", "SolidWorks", "Gripper Design"],
    links: [
      { label: "View on Notion", url: "https://emdaduldynamics.notion.site/Industrial-Robotic-Arm-438fc786a7ea80eda1fad4c0dcb7ba63?pvs=25" }
    ]
  },
  {
    id: "pocket-trash",
    code: "PRJ-06",
    title: "Fashionable Automatic Pocket Trash Design",
    category: "cad",
    categoryLabel: "CAD & Tooling",
    featured: false,
    summary: "Compact proximity-triggered bin concept featuring a geared mechanical iris lid.",
    details:
      "Before-and-after isometric concept study showing a compact personal waste container whose multi-blade iris shutter opens automatically through a spur-gear actuator when a hand enters the sensor detection zone.",
    images: ["./assets/projects/pocket-trash.png"],
    alt: "Before and after isometric renders of an automatic pocket trash container with geared iris lid",
    tags: ["Consumer Product", "Iris Mechanism", "Gear Drive", "Concept CAD"],
    links: [
      { label: "View on Notion", url: "https://emdaduldynamics.notion.site/Fashionable-Automatic-Pocket-Trash-Design-438fc786a7ea801e9cf8f16ed4b9f246?pvs=25" }
    ]
  },
  {
    id: "scissor-jack-rod",
    code: "PRJ-07",
    title: "Scissor Jack Screw Rod (1.5 Ton)",
    category: "cad",
    categoryLabel: "CAD & Tooling",
    featured: false,
    summary: "Heavy-duty plain carbon steel threaded power screw modeled for 1.5-ton lifting jacks.",
    details:
      "Precision part model created in SolidWorks featuring full helical thread profiling, forged eye-end mounting lug, stress-relieved fillets, and chamfered shoulders sized for 1.5-ton heavy scissor jack assemblies.",
    images: ["./assets/projects/scissor-jack.png"],
    alt: "SolidWorks 3D model of a 1.5-ton plain carbon steel scissor jack screw rod",
    tags: ["SolidWorks", "Power Screw", "Carbon Steel", "Part Modeling"],
    links: [
      { label: "View on Notion", url: "https://emdaduldynamics.notion.site/Scissor-Jack-Screw-Rod-438fc786a7ea807cac9fc56857de92be?pvs=25" }
    ]
  },
  {
    id: "speed-boat",
    code: "PRJ-08",
    title: "Speed Boat Hull & Deck Model",
    category: "cad",
    categoryLabel: "CAD & Tooling",
    featured: false,
    summary: "Surface-modeled sport speedboat featuring contoured hull, cockpit seating, and stern exhausts.",
    details:
      "Complex SolidWorks surface and loft modeling exercise incorporating aerodynamic hull geometry, curved windshield fairing, helm steering console, dual bucket seats, and patterned twin triple-outlet stern exhaust ports.",
    images: ["./assets/projects/speed-boat.png"],
    alt: "SolidWorks surface model of a red and silver speedboat",
    tags: ["Surface Modeling", "Lofting", "SolidWorks", "Marine CAD"],
    links: [
      { label: "View on Notion", url: "https://emdaduldynamics.notion.site/Speed-Boat-438fc786a7ea80d589a9dbb4339ec73e?pvs=25" }
    ]
  },
  {
    id: "architect-cad",
    code: "PRJ-09",
    title: "Architectural CAD Projects Collection",
    category: "architecture",
    categoryLabel: "Architectural",
    featured: false,
    wide: true,
    summary: "50+ production-ready 2D floor plans, architectural layouts, and 3D visualisation studies delivered for global clients.",
    details:
      "A collection of residential and commercial architectural drafting deliverables produced with AutoCAD and 3D visualization tools for international clients via Fiverr, LinkedIn, Meta, and local agencies.",
    images: ["./assets/projects/architect-cad.png"],
    alt: "Architectural design split sketch transitioning into a modern photorealistic glass residence",
    tags: ["AutoCAD", "Floor Plans", "3D Visualisation", "50+ Delivered"],
    links: [
      { label: "View on Notion", url: "https://emdaduldynamics.notion.site/ALL-CAD-PROJECTS-ARCHITECT-28bfc786a7ea807282d5fe9be939b1ac?pvs=25" }
    ]
  },
  {
    id: "notion-creator-workspace",
    code: "PRJ-10",
    title: "Custom Workspace for Content Creator",
    category: "systems",
    categoryLabel: "AI & Systems",
    featured: false,
    summary: "Custom Notion workspace built to manage multiple social media channels, content calendars, and projects.",
    details:
      "Designed a modular Notion operating system tailored for a multi-channel creator—centralizing ideation, production tracking, publishing schedules, project databases, and documentation in one clean dashboard.",
    images: [],
    customPreview: true,
    tags: ["Notion", "Custom Workspace", "Operations", "Content Pipeline"],
    links: [
      { label: "View on Notion", url: "https://emdaduldynamics.notion.site/Custom-Workspace-for-Content-Creator-28bfc786a7ea8146a5bffb9a2b75b64d?pvs=25" }
    ]
  },
  {
    id: "pdf-size-limit-compressor",
    code: "PRJ-11",
    title: "PDF & Photo Size-Limit Compressor",
    category: "systems",
    categoryLabel: "AI & Systems",
    featured: true,
    tryUrl: "./tools/pdf-compressor/",
    summary: "Adaptive PDF and photo compressor with a live browser app, desktop GUI, and CLI that targets a strict file size limit (KB/MB).",
    details:
      "Built a 3-stage adaptive PDF and photo compression tool in Python (PyMuPDF + Pillow) plus a 100% client-side browser edition (pdf.js + pdf-lib + Canvas). Automatically hits user-defined KB/MB size limits while maximizing visual quality—performing lossless cleanup, binary-searching quality/scale settings, and letting visitors compress PDFs or photos (JPG, PNG, WebP) directly in their browser.",
    images: ["./assets/projects/pdf-compressor.png"],
    alt: "Browser web interface of the PDF and Photo Size-Limit Compressor showing drag-and-drop upload, size limit presets, and compression controls",
    tags: ["Python", "PyMuPDF", "PDF & Photo", "Web App", "CLI & GUI"],
    links: [
      { label: "Try Live App", url: "./tools/pdf-compressor/", primary: true },
      { label: "GitHub Repository", url: "https://github.com/sawonkhan5930/pdf-size-limit-compressor" }
    ]
  }
];

function buildWorkspaceMarkup() {
  return `
    <div class="workspace-mock" aria-label="Custom Notion workspace dashboard preview">
      <div class="wm-sidebar">
        <div class="wm-dot-row"><i></i><i></i><i></i></div>
        <div class="wm-nav-line active">Dashboard</div>
        <div class="wm-nav-line">Content Hub</div>
        <div class="wm-nav-line">Channels (4)</div>
        <div class="wm-nav-line">Calendar</div>
        <div class="wm-nav-line">Brand Deals</div>
      </div>
      <div class="wm-main">
        <div class="wm-header">Creator Command OS // Notion</div>
        <div class="wm-cols">
          <div class="wm-col">
            <span class="wm-col-title">BACKLOG</span>
            <div class="wm-pill"></div>
            <div class="wm-pill"></div>
            <div class="wm-pill blue"></div>
          </div>
          <div class="wm-col">
            <span class="wm-col-title">IN PROD</span>
            <div class="wm-pill accent"></div>
            <div class="wm-pill"></div>
          </div>
          <div class="wm-col">
            <span class="wm-col-title">SHIPPED</span>
            <div class="wm-pill blue"></div>
            <div class="wm-pill accent"></div>
            <div class="wm-pill"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Render project cards
const grid = document.getElementById("projects-grid");
let activeFilter = "all";
let currentProjectIndex = 0;

function renderProjects(filter) {
  activeFilter = filter;
  const items = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  grid.innerHTML = items
    .map((p) => {
      const wideClass = filter === "all" && p.wide ? " span-wide" : "";
      const mediaHtml = p.customPreview
        ? buildWorkspaceMarkup()
        : `<img src="${p.images[0]}" alt="${p.alt}" loading="lazy" />`;

      return `
        <article class="project-card${wideClass}" role="button" tabindex="0" data-id="${p.id}" aria-label="Inspect project: ${p.title}">
          <div class="project-media">
            ${mediaHtml}
            <span class="project-badge">${p.code}</span>
            ${p.featured ? `<span class="project-flag">FEATURED</span>` : ""}
          </div>
          <div class="project-info">
            <span class="project-cat mono">${p.categoryLabel}</span>
            <h3>${p.title}</h3>
            <p>${p.summary}</p>
            <div class="project-foot mono">
              <span>${p.tags.slice(0, 2).join(" &middot; ")}</span>
              <span class="project-foot-actions">
                ${p.tryUrl ? `<a class="project-try-btn" href="${p.tryUrl}" target="_blank" rel="noopener noreferrer">Try ↗</a>` : ""}
                <span>Inspect ↗</span>
              </span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll(".project-try-btn").forEach((link) => {
    link.addEventListener("click", (e) => e.stopPropagation());
  });

  grid.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("click", () => openModal(card.dataset.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(card.dataset.id);
      }
    });
  });
}

// Filter buttons
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    renderProjects(btn.dataset.filter);
  });
});

// Modal logic
const modal = document.getElementById("project-modal");
const modalImg = document.getElementById("modal-img");
const modalCustom = document.getElementById("modal-custom-preview");
const modalThumbs = document.getElementById("modal-thumbs");
const modalCode = document.getElementById("modal-code");
const modalCategory = document.getElementById("modal-category");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-desc");
const modalTags = document.getElementById("modal-tags");
const modalLinks = document.getElementById("modal-links");

function populateModal(project) {
  currentProjectIndex = PROJECTS.findIndex((p) => p.id === project.id);
  modalCode.textContent = project.code;
  modalCategory.textContent = project.categoryLabel.toUpperCase();
  modalTitle.textContent = project.title;
  modalDesc.textContent = project.details;

  if (project.customPreview) {
    modalImg.hidden = true;
    modalThumbs.hidden = true;
    modalCustom.hidden = false;
    modalCustom.innerHTML = buildWorkspaceMarkup();
  } else {
    modalCustom.hidden = true;
    modalImg.hidden = false;
    modalImg.src = project.images[0];
    modalImg.alt = project.alt;

    if (project.images.length > 1) {
      modalThumbs.hidden = false;
      modalThumbs.innerHTML = project.images
        .map(
          (src, idx) => `
          <button type="button" class="modal-thumb${idx === 0 ? " active" : ""}" data-src="${src}" aria-label="View render ${idx + 1}">
            <img src="${src}" alt="" />
          </button>
        `
        )
        .join("");

      modalThumbs.querySelectorAll(".modal-thumb").forEach((thumb) => {
        thumb.addEventListener("click", () => {
          modalThumbs.querySelectorAll(".modal-thumb").forEach((t) => t.classList.remove("active"));
          thumb.classList.add("active");
          modalImg.src = thumb.dataset.src;
        });
      });
    } else {
      modalThumbs.hidden = true;
    }
  }

  modalTags.innerHTML = project.tags.map((t) => `<span class="tag">${t}</span>`).join("");
  modalLinks.innerHTML = (project.links || [])
    .map(
      (l) =>
        `<a class="${l.primary ? "modal-link-primary" : ""}" href="${l.url}" target="_blank" rel="noopener noreferrer"><span>${l.label}</span><span>↗</span></a>`
    )
    .join("");
}

function openModal(id) {
  const project = PROJECTS.find((p) => p.id === id);
  if (!project) return;
  populateModal(project);
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
}

document.getElementById("modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

document.getElementById("modal-prev").addEventListener("click", () => {
  const prev = (currentProjectIndex - 1 + PROJECTS.length) % PROJECTS.length;
  populateModal(PROJECTS[prev]);
});

document.getElementById("modal-next").addEventListener("click", () => {
  const next = (currentProjectIndex + 1) % PROJECTS.length;
  populateModal(PROJECTS[next]);
});

document.addEventListener("keydown", (e) => {
  if (modal.hidden) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowLeft") {
    populateModal(PROJECTS[(currentProjectIndex - 1 + PROJECTS.length) % PROJECTS.length]);
  }
  if (e.key === "ArrowRight") {
    populateModal(PROJECTS[(currentProjectIndex + 1) % PROJECTS.length]);
  }
});

// Mobile Menu Toggle
const menuBtn = document.querySelector(".menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");

menuBtn.addEventListener("click", () => {
  const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
  menuBtn.setAttribute("aria-expanded", String(!isOpen));
  mobileMenu.hidden = isOpen;
});

mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuBtn.setAttribute("aria-expanded", "false");
    mobileMenu.hidden = true;
  });
});

// Service CTA pre-fills Contact Service dropdown
document.querySelectorAll(".service-cta").forEach((cta) => {
  cta.addEventListener("click", () => {
    const target = cta.dataset.service;
    const select = document.getElementById("service-select");
    if (select && target) {
      for (const opt of select.options) {
        if (opt.value === target) {
          select.value = target;
          break;
        }
      }
    }
  });
});

// Client-side Contact Inquiry Composer (Email + WhatsApp)
const form = document.getElementById("inquiry-form");
const statusEl = document.getElementById("form-status");

function getFormValues() {
  return {
    name: document.getElementById("sender-name").value.trim(),
    email: document.getElementById("sender-email").value.trim(),
    service: document.getElementById("service-select").value,
    message: document.getElementById("message").value.trim()
  };
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const { name, email, service, message } = getFormValues();
  if (!name || !email || !message) {
    statusEl.textContent = "Please fill in your name, email, and project details.";
    return;
  }
  const subject = encodeURIComponent(`[EMDADUL DYNAMICS] ${service} — from ${name}`);
  const body = encodeURIComponent(`Hi Emdadul,\n\nService: ${service}\nFrom: ${name} (${email})\n\n${message}\n`);
  statusEl.textContent = "Opening your email client with the pre-filled inquiry...";
  window.location.href = `mailto:sawon3064ggi@gmail.com?subject=${subject}&body=${body}`;
});

document.getElementById("whatsapp-submit").addEventListener("click", () => {
  const { name, email, service, message } = getFormValues();
  if (!name || !message) {
    statusEl.textContent = "Please enter your name and project details for WhatsApp.";
    return;
  }
  const text = encodeURIComponent(
    `Hi Emdadul! My name is ${name}${email ? ` (${email})` : ""}.\nService: ${service}\n\n${message}`
  );
  statusEl.textContent = "Opening WhatsApp chat...";
  window.open(`https://wa.me/8801890534875?text=${text}`, "_blank", "noopener,noreferrer");
});

// Scroll Reveal Observer
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in-view"));
}

// Initial render
renderProjects("all");
