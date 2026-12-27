/* =========================================================
   EMDADUL DYNAMICS — Articles Reader & Git-Backed Publish Studio
   ========================================================= */

const STORAGE_KEYS = {
  draft: "ed_article_draft_v1",
  ghToken: "ed_gh_token_v1",
  ghRepo: "ed_gh_repo_v1",
  ghBranch: "ed_gh_branch_v1"
};

let articles = [];
let activeCategory = "all";
let searchQuery = "";
let currentReaderSlug = null;
let editingSlug = null;
let pendingCoverUpload = null; // { ext, base64, dataUrl }

// DOM references
const containerEl = document.getElementById("articles-container");
const filtersEl = document.getElementById("category-filters");
const searchEl = document.getElementById("article-search");
const readerEl = document.getElementById("article-reader");
const studioEl = document.getElementById("publish-studio");
const toastEl = document.getElementById("toast");

/* =========================================================
   Utilities
   ========================================================= */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url) {
  const trimmed = String(url ?? "").trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("mailto:")
  ) {
    return trimmed;
  }
  return "";
}

function slugify(str) {
  return String(str ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function estimateReadTime(md) {
  const words = String(md ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function showToast(msg, duration = 3400) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.hidden = true;
  }, duration);
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const clean = b64.replace(/\s/g, "");
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function downloadText(filename, content, type = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* =========================================================
   Safe Zero-Dependency Markdown Renderer
   ========================================================= */
function renderInline(raw) {
  let s = escapeHtml(raw);
  // Inline code first via placeholders
  const codeSpans = [];
  s = s.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSpans.push(`<code>${code}</code>`) - 1;
    return `@@CODE_${idx}@@`;
  });
  // Images
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
    const safe = safeUrl(url.replace(/&amp;/g, "&"));
    return safe ? `<img src="${escapeHtml(safe)}" alt="${alt}" loading="lazy" />` : alt;
  });
  // Links
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) => {
    const safe = safeUrl(url.replace(/&amp;/g, "&"));
    if (!safe) return text;
    const ext = safe.startsWith("http") ? ` target="_blank" rel="noopener noreferrer"` : "";
    return `<a href="${escapeHtml(safe)}"${ext}>${text}</a>`;
  });
  // Bold + italic
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, "<strong><em>$1</em></strong>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[\s(])\*([^*]+)\*(?=[\s).,!?:;]|$)/g, "$1<em>$2</em>");
  // Restore code spans
  s = s.replace(/@@CODE_(\d+)@@/g, (_, idx) => codeSpans[Number(idx)] || "");
  return s;
}

function renderMarkdown(md) {
  const src = String(md ?? "").replace(/\r\n/g, "\n");
  const lines = src.split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code block
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        buf.push(escapeHtml(lines[i]));
        i++;
      }
      i++; // skip closing ```
      out.push(`<pre><code${lang ? ` class="lang-${escapeHtml(lang)}"` : ""}>${buf.join("\n")}</code></pre>`);
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      out.push("<hr />");
      i++;
      continue;
    }

    // Heading
    const hMatch = /^(#{1,4})\s+(.*)$/.exec(line);
    if (hMatch) {
      const lvl = hMatch[1].length;
      out.push(`<h${lvl}>${renderInline(hMatch[2])}</h${lvl}>`);
      i++;
      continue;
    }

    // Blockquote
    if (line.trim().startsWith(">")) {
      const q = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        q.push(renderInline(lines[i].trim().replace(/^>\s?/, "")));
        i++;
      }
      out.push(`<blockquote><p>${q.join("<br />")}</p></blockquote>`);
      continue;
    }

    // Table
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const parseRow = (r) =>
        r
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      out.push(
        `<table><thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join("")}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^\s*[-*+]\s+/, ""))}</li>`);
        i++;
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`);
        i++;
      }
      out.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph
    const p = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith(">") &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      p.push(renderInline(lines[i]));
      i++;
    }
    out.push(`<p>${p.join(" ")}</p>`);
  }

  return out.join("\n");
}

/* =========================================================
   Load, Filter & Render Articles Feed
   ========================================================= */
async function loadArticles(bustCache = false) {
  try {
    const url = bustCache ? `./articles/articles.json?v=${Date.now()}` : "./articles/articles.json";
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    articles = Array.isArray(data)
      ? data.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.date).localeCompare(String(a.date)))
      : [];
    updateStats();
    renderCategoryFilters();
    renderArticlesList();
    renderManageList();
    handleHashRoute();
  } catch (err) {
    containerEl.innerHTML = `<div class="empty-state">Unable to load articles right now (${escapeHtml(
      err.message
    )}). If you opened this file via <code>file://</code>, serve it over HTTP or view it live on <strong>emdadulislam.online</strong>.</div>`;
  }
}

function updateStats() {
  document.getElementById("stat-count").textContent = articles.length;
  const cats = new Set(articles.map((a) => a.category).filter(Boolean));
  document.getElementById("stat-categories").textContent = cats.size;
  const latest = [...articles].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  document.getElementById("stat-updated").textContent = latest ? formatDate(latest.date) : "—";
}

function renderCategoryFilters() {
  const counts = new Map();
  articles.forEach((a) => {
    const cat = a.category || "General";
    counts.set(cat, (counts.get(cat) || 0) + 1);
  });

  const pills = [{ key: "all", label: "All", count: articles.length }];
  counts.forEach((count, key) => pills.push({ key, label: key, count }));

  filtersEl.innerHTML = pills
    .map(
      (p) => `
      <button type="button" class="filter-btn${activeCategory === p.key ? " active" : ""}" data-cat="${escapeHtml(
        p.key
      )}" role="tab" aria-selected="${activeCategory === p.key}">
        ${escapeHtml(p.label)} <span class="count">${p.count}</span>
      </button>
    `
    )
    .join("");

  filtersEl.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      renderCategoryFilters();
      renderArticlesList();
    });
  });
}

function getFilteredArticles() {
  const q = searchQuery.trim().toLowerCase();
  return articles.filter((a) => {
    const catOk = activeCategory === "all" || a.category === activeCategory;
    if (!catOk) return false;
    if (!q) return true;
    const hay = [a.title, a.excerpt, a.category, ...(a.tags || [])].join(" ").toLowerCase();
    return hay.includes(q);
  });
}

function renderArticlesList() {
  const list = getFilteredArticles();
  if (!list.length) {
    containerEl.innerHTML = `<div class="empty-state">No articles match your filter. Clear the search or write a new article in the Studio.</div>`;
    return;
  }

  containerEl.innerHTML = list
    .map((a, idx) => {
      const isFeat = activeCategory === "all" && !searchQuery && a.featured && idx === 0;
      const coverSafe = safeUrl(a.cover);
      const media = coverSafe
        ? `<img src="${escapeHtml(coverSafe)}" alt="${escapeHtml(a.coverAlt || a.title)}" loading="lazy" />`
        : `<div class="article-card-placeholder">${escapeHtml(a.code || "ARTICLE")}</div>`;

      return `
        <button type="button" class="article-card${isFeat ? " is-featured" : ""}" data-slug="${escapeHtml(a.slug)}">
          <div class="article-card-media">
            ${media}
            <span class="project-badge">${escapeHtml(a.code || "ART")}</span>
            ${a.featured ? `<span class="project-flag">FEATURED</span>` : ""}
          </div>
          <div class="article-card-body">
            <div class="article-card-meta mono">
              <span>${escapeHtml(a.category || "Article")}</span>
              <span>&middot;</span>
              <span>${escapeHtml(formatDate(a.date))}</span>
            </div>
            <h3>${escapeHtml(a.title)}</h3>
            <p>${escapeHtml(a.excerpt || "")}</p>
            <div class="article-card-tags">
              ${(a.tags || []).slice(0, 4).map((t) => `<span>${escapeHtml(t)}</span>`).join("")}
            </div>
            <div class="article-card-foot mono">
              <span>${escapeHtml(a.readTime || "3 min read")}</span>
              <strong>Read Article →</strong>
            </div>
          </div>
        </button>
      `;
    })
    .join("");

  containerEl.querySelectorAll(".article-card").forEach((card) => {
    card.addEventListener("click", () => openArticle(card.dataset.slug));
  });
}

searchEl.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderArticlesList();
});

/* =========================================================
   Full Article Reader
   ========================================================= */
async function fetchArticleMarkdown(article, bustCache = false) {
  const path = article.file || `./articles/posts/${article.slug}.md`;
  const url = bustCache ? `${path}?v=${Date.now()}` : path;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load article file (${res.status})`);
  return await res.text();
}

async function openArticle(slug) {
  const idx = articles.findIndex((a) => a.slug === slug);
  if (idx === -1) return;
  const article = articles[idx];
  currentReaderSlug = slug;

  if (location.hash !== `#${slug}`) {
    history.replaceState(null, "", `#${slug}`);
  }

  document.getElementById("reader-code").textContent = article.code || "ART";
  document.getElementById("reader-category").textContent = (article.category || "Article").toUpperCase();
  document.getElementById("reader-date").textContent = formatDate(article.date);
  document.getElementById("reader-readtime").textContent = article.readTime || "3 min read";
  document.getElementById("reader-title").textContent = article.title;
  document.getElementById("reader-excerpt").textContent = article.excerpt || "";
  document.getElementById("reader-author-name").textContent = article.author || "Emdadul Islam Shawan";

  const coverWrap = document.getElementById("reader-cover-wrap");
  const coverImg = document.getElementById("reader-cover");
  const safeCover = safeUrl(article.cover);
  if (safeCover) {
    coverWrap.hidden = false;
    coverImg.src = safeCover;
    coverImg.alt = article.coverAlt || article.title;
  } else {
    coverWrap.hidden = true;
  }

  document.getElementById("reader-tags").innerHTML = (article.tags || [])
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("");

  const bodyEl = document.getElementById("reader-body");
  bodyEl.innerHTML = `<p class="mono" style="color:var(--ink-muted)">Loading article...</p>`;
  readerEl.hidden = false;
  document.body.style.overflow = "hidden";

  try {
    const md = await fetchArticleMarkdown(article, true);
    bodyEl.innerHTML = renderMarkdown(md);
  } catch (err) {
    bodyEl.innerHTML = `<p style="color:#b91c1c">${escapeHtml(err.message)}</p>`;
  }

  document.getElementById("reader-prev").disabled = idx <= 0;
  document.getElementById("reader-next").disabled = idx >= articles.length - 1;
}

function closeReader() {
  readerEl.hidden = true;
  currentReaderSlug = null;
  document.body.style.overflow = "";
  if (location.hash && location.hash !== "#studio") {
    history.replaceState(null, "", location.pathname + location.search);
  }
}

document.getElementById("reader-close").addEventListener("click", closeReader);
readerEl.addEventListener("click", (e) => {
  if (e.target === readerEl) closeReader();
});

document.getElementById("reader-prev").addEventListener("click", () => {
  const idx = articles.findIndex((a) => a.slug === currentReaderSlug);
  if (idx > 0) openArticle(articles[idx - 1].slug);
});

document.getElementById("reader-next").addEventListener("click", () => {
  const idx = articles.findIndex((a) => a.slug === currentReaderSlug);
  if (idx >= 0 && idx < articles.length - 1) openArticle(articles[idx + 1].slug);
});

document.getElementById("reader-copy-link").addEventListener("click", async () => {
  const shareUrl = `${location.origin}${location.pathname}#${currentReaderSlug}`;
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast("Share link copied to clipboard!");
  } catch {
    showToast(shareUrl, 5000);
  }
});

document.getElementById("reader-edit-btn").addEventListener("click", async () => {
  const slug = currentReaderSlug;
  if (!slug) return;
  closeReader();
  await loadArticleIntoStudio(slug);
});

/* =========================================================
   Publish Studio Modal & Tabs
   ========================================================= */
const fieldTitle = document.getElementById("art-title");
const fieldSlug = document.getElementById("art-slug");
const fieldCat = document.getElementById("art-category");
const fieldDate = document.getElementById("art-date");
const fieldTags = document.getElementById("art-tags");
const fieldExcerpt = document.getElementById("art-excerpt");
const fieldCoverUrl = document.getElementById("art-cover-url");
const fieldCoverFile = document.getElementById("art-cover-file");
const fieldFeatured = document.getElementById("art-featured");
const fieldBody = document.getElementById("art-body");
const draftStatusEl = document.getElementById("draft-status");
const studioFeedbackEl = document.getElementById("studio-feedback");

const ghRepoInput = document.getElementById("gh-repo");
const ghBranchInput = document.getElementById("gh-branch");
const ghTokenInput = document.getElementById("gh-token");
const ghRememberInput = document.getElementById("gh-remember");
const ghStatusEl = document.getElementById("gh-status");

function setTodayIfEmpty() {
  if (!fieldDate.value) {
    fieldDate.value = new Date().toISOString().slice(0, 10);
  }
}

function openStudio(tab = "write") {
  setTodayIfEmpty();
  studioEl.hidden = false;
  document.body.style.overflow = "hidden";
  switchStudioTab(tab);
  renderManageList();
}

function closeStudio() {
  studioEl.hidden = true;
  document.body.style.overflow = "";
}

function switchStudioTab(tab) {
  studioEl.querySelectorAll(".studio-tab").forEach((b) => {
    const active = b.dataset.tab === tab;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
  });
  ["write", "preview", "manage"].forEach((name) => {
    const panel = document.getElementById(`panel-${name}`);
    panel.hidden = name !== tab;
  });
  if (tab === "preview") renderLivePreview();
  if (tab === "manage") renderManageList();
}

document.getElementById("open-studio-btn").addEventListener("click", () => openStudio("write"));
document.getElementById("mobile-open-studio").addEventListener("click", () => {
  document.getElementById("mobile-menu").hidden = true;
  document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
  openStudio("write");
});
document.getElementById("studio-close").addEventListener("click", closeStudio);
document.getElementById("studio-preview-btn").addEventListener("click", () => switchStudioTab("preview"));
studioEl.addEventListener("click", (e) => {
  if (e.target === studioEl) closeStudio();
});
studioEl.querySelectorAll(".studio-tab").forEach((btn) => {
  btn.addEventListener("click", () => switchStudioTab(btn.dataset.tab));
});

// Auto-slug from title (only when creating a new post and slug matches auto pattern)
let userEditedSlug = false;
fieldSlug.addEventListener("input", () => {
  userEditedSlug = true;
  saveDraft();
});
fieldTitle.addEventListener("input", () => {
  if (!editingSlug && !userEditedSlug) {
    fieldSlug.value = slugify(fieldTitle.value);
  }
  saveDraft();
});

[fieldCat, fieldDate, fieldTags, fieldExcerpt, fieldCoverUrl, fieldFeatured, fieldBody].forEach((el) => {
  el.addEventListener("input", saveDraft);
  el.addEventListener("change", saveDraft);
});

fieldCoverFile.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) {
    pendingCoverUpload = null;
    return;
  }
  if (file.size > 4 * 1024 * 1024) {
    showToast("Cover image must be under 4 MB.");
    fieldCoverFile.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result);
    const base64 = dataUrl.split(",")[1];
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    pendingCoverUpload = { ext: ext === "jpeg" ? "jpg" : ext, base64, dataUrl };
    draftStatusEl.textContent = `Cover ready to upload: ${file.name}`;
  };
  reader.readAsDataURL(file);
});

// Markdown formatting toolbar
document.querySelectorAll(".md-toolbar button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const start = fieldBody.selectionStart;
    const end = fieldBody.selectionEnd;
    const sel = fieldBody.value.slice(start, end);
    const templates = {
      h2: `\n## ${sel || "Section Heading"}\n`,
      h3: `\n### ${sel || "Subsection"}\n`,
      bold: `**${sel || "bold text"}**`,
      italic: `*${sel || "italic text"}*`,
      quote: `\n> ${sel || "Key insight or quote"}\n`,
      list: `\n- ${sel || "First item"}\n- Second item\n`,
      code: `\n\`\`\`\n${sel || "// code snippet"}\n\`\`\`\n`,
      link: `[${sel || "Link text"}](https://example.com)`,
      image: `![${sel || "Image description"}](https://example.com/image.png)`
    };
    const insert = templates[btn.dataset.md] || "";
    fieldBody.setRangeText(insert, start, end, "end");
    fieldBody.focus();
    saveDraft();
  });
});

function getDraftObject() {
  const title = fieldTitle.value.trim();
  const slug = slugify(fieldSlug.value || title);
  const tags = fieldTags.value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const body = fieldBody.value;
  return {
    title,
    slug,
    category: fieldCat.value,
    date: fieldDate.value || new Date().toISOString().slice(0, 10),
    tags,
    excerpt: fieldExcerpt.value.trim(),
    cover: fieldCoverUrl.value.trim(),
    featured: fieldFeatured.checked,
    body,
    readTime: estimateReadTime(body)
  };
}

function saveDraft() {
  try {
    const draft = getDraftObject();
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
    draftStatusEl.textContent = `Draft saved ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  } catch {
    // ignore storage errors
  }
}

function restoreDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.draft);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.title) fieldTitle.value = d.title;
    if (d.slug) fieldSlug.value = d.slug;
    if (d.category) fieldCat.value = d.category;
    if (d.date) fieldDate.value = d.date;
    if (Array.isArray(d.tags)) fieldTags.value = d.tags.join(", ");
    if (d.excerpt) fieldExcerpt.value = d.excerpt;
    if (d.cover) fieldCoverUrl.value = d.cover;
    if (typeof d.featured === "boolean") fieldFeatured.checked = d.featured;
    if (d.body) fieldBody.value = d.body;
  } catch {
    // ignore corrupt draft
  }
}

function resetStudioDraft() {
  editingSlug = null;
  userEditedSlug = false;
  pendingCoverUpload = null;
  fieldTitle.value = "";
  fieldSlug.value = "";
  fieldCat.value = "Mechanical & CAD";
  fieldDate.value = new Date().toISOString().slice(0, 10);
  fieldTags.value = "";
  fieldExcerpt.value = "";
  fieldCoverUrl.value = "";
  fieldCoverFile.value = "";
  fieldFeatured.checked = false;
  fieldBody.value = "";
  studioFeedbackEl.textContent = "";
  document.getElementById("studio-heading").textContent = "Write & Publish an Article";
  localStorage.removeItem(STORAGE_KEYS.draft);
  draftStatusEl.textContent = "Blank draft ready";
}

document.getElementById("studio-reset-btn").addEventListener("click", resetStudioDraft);

async function loadArticleIntoStudio(slug) {
  const article = articles.find((a) => a.slug === slug);
  if (!article) return;
  editingSlug = slug;
  userEditedSlug = true;
  pendingCoverUpload = null;
  fieldTitle.value = article.title || "";
  fieldSlug.value = article.slug || "";
  fieldCat.value = article.category || "Mechanical & CAD";
  fieldDate.value = article.date || new Date().toISOString().slice(0, 10);
  fieldTags.value = (article.tags || []).join(", ");
  fieldExcerpt.value = article.excerpt || "";
  fieldCoverUrl.value = article.cover || "";
  fieldCoverFile.value = "";
  fieldFeatured.checked = Boolean(article.featured);
  document.getElementById("studio-heading").textContent = `Editing: ${article.code || slug}`;

  try {
    fieldBody.value = await fetchArticleMarkdown(article, true);
  } catch {
    fieldBody.value = "";
    showToast("Could not load existing Markdown file.");
  }
  openStudio("write");
}

function renderLivePreview() {
  const d = getDraftObject();
  document.getElementById("preview-meta").textContent = `${d.category.toUpperCase()} · ${formatDate(d.date)} · ${d.readTime}`;
  document.getElementById("preview-title").textContent = d.title || "Untitled Article";
  document.getElementById("preview-excerpt").textContent = d.excerpt || "";

  const wrap = document.getElementById("preview-cover-wrap");
  const img = document.getElementById("preview-cover");
  const coverSrc = pendingCoverUpload ? pendingCoverUpload.dataUrl : safeUrl(d.cover);
  if (coverSrc) {
    wrap.hidden = false;
    img.src = coverSrc;
    img.alt = d.title || "Cover preview";
  } else {
    wrap.hidden = true;
  }

  document.getElementById("preview-body").innerHTML = renderMarkdown(d.body || "*Start writing to preview your article.*");
}

/* =========================================================
   GitHub Credentials & REST Publishing
   ========================================================= */
function restoreGhSettings() {
  try {
    const savedRepo = localStorage.getItem(STORAGE_KEYS.ghRepo);
    const savedBranch = localStorage.getItem(STORAGE_KEYS.ghBranch);
    const savedToken = localStorage.getItem(STORAGE_KEYS.ghToken);
    if (savedRepo) ghRepoInput.value = savedRepo;
    if (savedBranch) ghBranchInput.value = savedBranch;
    if (savedToken) {
      ghTokenInput.value = savedToken;
      ghRememberInput.checked = true;
      ghStatusEl.textContent = "Saved token loaded from this browser.";
    }
  } catch {
    // ignore
  }
}

function persistGhSettings() {
  try {
    localStorage.setItem(STORAGE_KEYS.ghRepo, ghRepoInput.value.trim());
    localStorage.setItem(STORAGE_KEYS.ghBranch, ghBranchInput.value.trim());
    if (ghRememberInput.checked && ghTokenInput.value.trim()) {
      localStorage.setItem(STORAGE_KEYS.ghToken, ghTokenInput.value.trim());
    } else {
      localStorage.removeItem(STORAGE_KEYS.ghToken);
    }
  } catch {
    // ignore
  }
}

async function ghRequest(method, path, body = null) {
  const token = ghTokenInput.value.trim();
  const res = await fetch(`https://api.github.com/${path}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : null
  });
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `GitHub API error (HTTP ${res.status})`);
  }
  return data;
}

async function getRemoteFileSha(repo, branch, filePath) {
  try {
    const data = await ghRequest("GET", `repos/${repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`);
    return data.sha || null;
  } catch (err) {
    if (String(err.message).includes("404") || /not found/i.test(err.message)) return null;
    throw err;
  }
}

async function putRemoteFile(repo, branch, filePath, base64Content, message) {
  const existingSha = await getRemoteFileSha(repo, branch, filePath);
  const payload = {
    message,
    content: base64Content,
    branch
  };
  if (existingSha) payload.sha = existingSha;
  return ghRequest("PUT", `repos/${repo}/contents/${filePath}`, payload);
}

document.getElementById("gh-verify-btn").addEventListener("click", async () => {
  const repo = ghRepoInput.value.trim();
  const token = ghTokenInput.value.trim();
  if (!token) {
    ghStatusEl.textContent = "Paste your fine-grained GitHub token first.";
    return;
  }
  ghStatusEl.textContent = "Verifying connection...";
  try {
    const data = await ghRequest("GET", `repos/${repo}`);
    persistGhSettings();
    const canPush = data.permissions?.push;
    ghStatusEl.textContent = canPush
      ? `Connected to ${data.full_name} (write access confirmed).`
      : `Connected to ${data.full_name}, but token lacks Contents write access.`;
  } catch (err) {
    ghStatusEl.textContent = `Verification failed: ${err.message}`;
  }
});

document.getElementById("gh-clear-btn").addEventListener("click", () => {
  ghTokenInput.value = "";
  ghRememberInput.checked = false;
  localStorage.removeItem(STORAGE_KEYS.ghToken);
  ghStatusEl.textContent = "Token cleared from this browser.";
});

ghRememberInput.addEventListener("change", persistGhSettings);

function nextArticleCode(existing) {
  let maxNum = 0;
  existing.forEach((a) => {
    const m = /^ART-(\d+)$/i.exec(a.code || "");
    if (m) maxNum = Math.max(maxNum, Number(m[1]));
  });
  return `ART-${String(maxNum + 1).padStart(2, "0")}`;
}

function buildUpdatedManifest(existingList, draft, coverPath) {
  const list = existingList.map((item) => ({ ...item }));
  const targetSlug = draft.slug;
  const idx = list.findIndex((a) => a.slug === (editingSlug || targetSlug));
  const entry = {
    code: idx >= 0 ? list[idx].code : nextArticleCode(list),
    slug: targetSlug,
    title: draft.title,
    category: draft.category,
    date: draft.date,
    author: "Emdadul Islam Shawan",
    readTime: draft.readTime,
    featured: draft.featured,
    cover: coverPath,
    coverAlt: draft.title,
    excerpt: draft.excerpt,
    tags: draft.tags,
    file: `./articles/posts/${targetSlug}.md`
  };
  if (idx >= 0) {
    list[idx] = entry;
  } else {
    list.unshift(entry);
  }
  return { list, entry };
}

async function publishToGitHub() {
  const d = getDraftObject();
  if (!d.title || !d.slug || !d.excerpt || !d.body.trim()) {
    studioFeedbackEl.textContent = "Please complete title, slug, excerpt, and content.";
    switchStudioTab("write");
    return;
  }

  const token = ghTokenInput.value.trim();
  if (!token) {
    studioFeedbackEl.textContent = "Connect your GitHub token in GitHub & Manage to publish live.";
    switchStudioTab("manage");
    return;
  }

  const repo = ghRepoInput.value.trim() || "sawonkhan5930/sawonkhan5930.github.io";
  const branch = ghBranchInput.value.trim() || "main";
  const publishBtn = document.getElementById("studio-publish-btn");
  publishBtn.disabled = true;

  try {
    persistGhSettings();
    let coverPath = d.cover;

    // 1. Optional cover image upload
    if (pendingCoverUpload) {
      studioFeedbackEl.textContent = "Uploading cover image...";
      const imgRel = `articles/images/${d.slug}.${pendingCoverUpload.ext}`;
      await putRemoteFile(repo, branch, imgRel, pendingCoverUpload.base64, `article: upload cover for ${d.slug}`);
      coverPath = `./${imgRel}`;
    }

    // 2. Upload Markdown article file
    studioFeedbackEl.textContent = "Publishing article Markdown...";
    const mdRel = `articles/posts/${d.slug}.md`;
    await putRemoteFile(repo, branch, mdRel, utf8ToBase64(d.body), `article: publish ${d.title}`);

    // 3. Fetch latest articles.json from GitHub and update it cleanly
    studioFeedbackEl.textContent = "Updating articles index...";
    const manifestData = await ghRequest("GET", `repos/${repo}/contents/articles/articles.json?ref=${encodeURIComponent(branch)}`);
    const remoteList = JSON.parse(base64ToUtf8(manifestData.content));
    const { list, entry } = buildUpdatedManifest(remoteList, d, coverPath);
    await ghRequest("PUT", `repos/${repo}/contents/articles/articles.json`, {
      message: `article: update index for ${d.slug}`,
      content: utf8ToBase64(JSON.stringify(list, null, 2) + "\n"),
      sha: manifestData.sha,
      branch
    });

    // Update local state immediately so user sees it right away
    articles = list;
    pendingCoverUpload = null;
    editingSlug = entry.slug;
    localStorage.removeItem(STORAGE_KEYS.draft);
    updateStats();
    renderCategoryFilters();
    renderArticlesList();
    renderManageList();

    studioFeedbackEl.textContent = "Published! GitHub Pages updates in ~30–60 seconds.";
    showToast(`Published "${entry.title}"! Live shortly at #${entry.slug}`, 5500);
    closeStudio();
  } catch (err) {
    studioFeedbackEl.textContent = `Publish failed: ${err.message}`;
    showToast(`Publish error: ${err.message}`, 5000);
  } finally {
    publishBtn.disabled = false;
  }
}

document.getElementById("studio-publish-btn").addEventListener("click", publishToGitHub);

/* =========================================================
   Manage Published Articles + Manual Export
   ========================================================= */
function renderManageList() {
  const el = document.getElementById("manage-list");
  if (!el) return;
  if (!articles.length) {
    el.innerHTML = `<p class="muted-text">No published articles yet.</p>`;
    return;
  }
  el.innerHTML = articles
    .map(
      (a) => `
      <div class="manage-item">
        <div>
          <strong>${escapeHtml(a.title)}</strong>
          <span class="mono">${escapeHtml(a.code || "ART")} &middot; ${escapeHtml(a.category)} &middot; ${escapeHtml(a.date)}</span>
        </div>
        <div class="manage-item-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-edit="${escapeHtml(a.slug)}">Edit</button>
          <button type="button" class="btn btn-secondary btn-sm btn-danger" data-delete="${escapeHtml(a.slug)}">Delete</button>
        </div>
      </div>
    `
    )
    .join("");

  el.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => loadArticleIntoStudio(btn.dataset.edit));
  });
  el.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => deleteArticleFromGitHub(btn.dataset.delete));
  });
}

async function deleteArticleFromGitHub(slug) {
  const article = articles.find((a) => a.slug === slug);
  if (!article) return;
  if (!confirm(`Delete "${article.title}" from GitHub Pages? This commits the removal to main.`)) return;

  const token = ghTokenInput.value.trim();
  if (!token) {
    ghStatusEl.textContent = "Connect your GitHub token above to delete published articles.";
    showToast("Add your GitHub token first to delete articles.");
    return;
  }

  const repo = ghRepoInput.value.trim() || "sawonkhan5930/sawonkhan5930.github.io";
  const branch = ghBranchInput.value.trim() || "main";

  try {
    // Remove entry from articles.json
    const manifestData = await ghRequest("GET", `repos/${repo}/contents/articles/articles.json?ref=${encodeURIComponent(branch)}`);
    const remoteList = JSON.parse(base64ToUtf8(manifestData.content));
    const nextList = remoteList.filter((a) => a.slug !== slug);
    await ghRequest("PUT", `repos/${repo}/contents/articles/articles.json`, {
      message: `article: remove ${slug} from index`,
      content: utf8ToBase64(JSON.stringify(nextList, null, 2) + "\n"),
      sha: manifestData.sha,
      branch
    });

    // Remove .md file if present
    const mdPath = `articles/posts/${slug}.md`;
    const mdSha = await getRemoteFileSha(repo, branch, mdPath);
    if (mdSha) {
      await ghRequest("DELETE", `repos/${repo}/contents/${mdPath}`, {
        message: `article: delete ${slug}.md`,
        sha: mdSha,
        branch
      });
    }

    articles = nextList;
    updateStats();
    renderCategoryFilters();
    renderArticlesList();
    renderManageList();
    showToast(`Deleted "${article.title}". Site will rebuild shortly.`);
  } catch (err) {
    showToast(`Delete failed: ${err.message}`, 5000);
  }
}

document.getElementById("export-md-btn").addEventListener("click", () => {
  const d = getDraftObject();
  if (!d.slug) return showToast("Enter a title or slug first.");
  downloadText(`${d.slug}.md`, d.body || "", "text/markdown;charset=utf-8");
  showToast(`Downloaded ${d.slug}.md`);
});

document.getElementById("export-json-btn").addEventListener("click", () => {
  const d = getDraftObject();
  if (!d.title || !d.slug) return showToast("Enter a title first.");
  const { list } = buildUpdatedManifest(articles, d, d.cover || "");
  downloadText("articles.json", JSON.stringify(list, null, 2) + "\n", "application/json");
  showToast("Downloaded updated articles.json");
});

document.getElementById("copy-json-btn").addEventListener("click", async () => {
  const d = getDraftObject();
  if (!d.title || !d.slug) return showToast("Enter a title first.");
  const { entry } = buildUpdatedManifest(articles, d, d.cover || "");
  const json = JSON.stringify(entry, null, 2);
  try {
    await navigator.clipboard.writeText(json);
    showToast("Copied articles.json entry!");
  } catch {
    showToast("Could not copy automatically.");
  }
});

/* =========================================================
   Navigation, Hash Routing & Keyboard Shortcuts
   ========================================================= */
function handleHashRoute() {
  const hash = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (!hash) return;
  if (hash === "studio") {
    openStudio("write");
    return;
  }
  if (articles.some((a) => a.slug === hash)) {
    openArticle(hash);
  }
}

window.addEventListener("hashchange", handleHashRoute);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!studioEl.hidden) closeStudio();
    else if (!readerEl.hidden) closeReader();
  }
});

// Mobile menu toggle
const menuBtn = document.querySelector(".menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");
menuBtn.addEventListener("click", () => {
  const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
  menuBtn.setAttribute("aria-expanded", String(!isOpen));
  mobileMenu.hidden = isOpen;
});

// Init
restoreGhSettings();
restoreDraft();
setTodayIfEmpty();
loadArticles();
