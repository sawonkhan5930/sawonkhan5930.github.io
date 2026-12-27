/* =========================================================
   EMDADUL DYNAMICS — Articles Poster Feed & Git-Backed Publish Studio
   ========================================================= */

const { escapeHtml, safeUrl, slugify, estimateReadTime, formatDate, renderMarkdown, articleUrl } =
  window.EDArticles;

const STORAGE_KEYS = {
  draft: "ed_article_draft_v1",
  ghToken: "ed_gh_token_v1",
  ghRepo: "ed_gh_repo_v1",
  ghBranch: "ed_gh_branch_v1"
};

let articles = [];
let editingSlug = null;
let pendingCoverUpload = null; // { ext, base64, dataUrl }

const containerEl = document.getElementById("articles-container");
const studioEl = document.getElementById("publish-studio");
const toastEl = document.getElementById("toast");

function showToast(msg, duration = 3600) {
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
   Load & Render Long Vertical Poster Cards (Cover + Title ONLY)
   ========================================================= */
async function loadArticles() {
  try {
    const res = await fetch(`./articles/articles.json?v=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    articles = Array.isArray(data)
      ? data.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.date).localeCompare(String(a.date)))
      : [];
    updateStats();
    renderPosterGrid();
    renderManageList();
    handleInitialRoute();
  } catch (err) {
    containerEl.innerHTML = `<div class="empty-state">Unable to load articles (${escapeHtml(err.message)}).</div>`;
  }
}

function updateStats() {
  document.getElementById("stat-count").textContent = articles.length;
  const cats = new Set(articles.map((a) => a.category).filter(Boolean));
  document.getElementById("stat-categories").textContent = cats.size;
  const latest = [...articles].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  document.getElementById("stat-updated").textContent = latest ? formatDate(latest.date) : "—";
}

function renderPosterGrid() {
  if (!articles.length) {
    containerEl.innerHTML = `<div class="empty-state">No Diary/Blog posts published yet. Click <strong>Write / Publish</strong> to add your first one.</div>`;
    return;
  }

  containerEl.innerHTML = articles
    .map((a) => {
      const coverSafe = safeUrl(a.cover);
      const media = coverSafe
        ? `<img src="${escapeHtml(coverSafe)}" alt="${escapeHtml(a.coverAlt || a.title)}" loading="lazy" />`
        : `<div class="row-placeholder">${escapeHtml(a.code || "POST")}</div>`;

      return `
        <a class="article-row-card" href="${articleUrl(a.slug)}" target="_blank" rel="noopener noreferrer" aria-label="Open post: ${escapeHtml(a.title)}">
          <div class="row-media">${media}</div>
          <div class="row-title">
            <h2>${escapeHtml(a.title)}</h2>
          </div>
          <span class="row-arrow" aria-hidden="true">↗</span>
        </a>
      `;
    })
    .join("");
}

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
    document.getElementById(`panel-${name}`).hidden = name !== tab;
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
    showToast("Cover photo must be under 4 MB.");
    fieldCoverFile.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result);
    const base64 = dataUrl.split(",")[1];
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    pendingCoverUpload = { ext: ext === "jpeg" ? "jpg" : ext, base64, dataUrl };
    draftStatusEl.textContent = `Cover ready: ${file.name}`;
  };
  reader.readAsDataURL(file);
});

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
      image: `![${sel || "Caption for photo"}](./articles/images/photo.jpg)`
    };
    fieldBody.setRangeText(templates[btn.dataset.md] || "", start, end, "end");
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
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(getDraftObject()));
    draftStatusEl.textContent = `Draft saved ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  } catch {
    // ignore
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
    // ignore
  }
}

function resetStudioDraft() {
  editingSlug = null;
  userEditedSlug = false;
  pendingCoverUpload = null;
  fieldTitle.value = "";
  fieldSlug.value = "";
  fieldCat.value = "AI & Automation";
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
  fieldCat.value = article.category || "AI & Automation";
  fieldDate.value = article.date || new Date().toISOString().slice(0, 10);
  fieldTags.value = (article.tags || []).join(", ");
  fieldExcerpt.value = article.excerpt || "";
  fieldCoverUrl.value = article.cover || "";
  fieldCoverFile.value = "";
  fieldFeatured.checked = Boolean(article.featured);
  document.getElementById("studio-heading").textContent = `Editing: ${article.code || slug}`;

  try {
    const path = article.file || `./articles/posts/${article.slug}.md`;
    const res = await fetch(`${path}?v=${Date.now()}`);
    fieldBody.value = res.ok ? await res.text() : "";
  } catch {
    fieldBody.value = "";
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
  if (!res.ok) throw new Error(data.message || `GitHub API error (HTTP ${res.status})`);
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
  const payload = { message, content: base64Content, branch };
  if (existingSha) payload.sha = existingSha;
  return ghRequest("PUT", `repos/${repo}/contents/${filePath}`, payload);
}

document.getElementById("gh-verify-btn").addEventListener("click", async () => {
  const repo = ghRepoInput.value.trim();
  if (!ghTokenInput.value.trim()) {
    ghStatusEl.textContent = "Paste your fine-grained GitHub token first.";
    return;
  }
  ghStatusEl.textContent = "Verifying connection...";
  try {
    const data = await ghRequest("GET", `repos/${repo}`);
    persistGhSettings();
    ghStatusEl.textContent = data.permissions?.push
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
  if (idx >= 0) list[idx] = entry;
  else list.unshift(entry);
  return { list, entry };
}

async function publishToGitHub() {
  const d = getDraftObject();
  if (!d.title || !d.slug || !d.excerpt || !d.body.trim()) {
    studioFeedbackEl.textContent = "Please complete title, slug, excerpt, and content.";
    switchStudioTab("write");
    return;
  }

  if (!ghTokenInput.value.trim()) {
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

    if (pendingCoverUpload) {
      studioFeedbackEl.textContent = "Uploading cover photo...";
      const imgRel = `articles/images/${d.slug}.${pendingCoverUpload.ext}`;
      await putRemoteFile(repo, branch, imgRel, pendingCoverUpload.base64, `article: upload cover for ${d.slug}`);
      coverPath = `./${imgRel}`;
    }

    studioFeedbackEl.textContent = "Publishing Markdown file...";
    await putRemoteFile(repo, branch, `articles/posts/${d.slug}.md`, utf8ToBase64(d.body), `article: publish ${d.title}`);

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

    articles = list;
    pendingCoverUpload = null;
    editingSlug = entry.slug;
    localStorage.removeItem(STORAGE_KEYS.draft);
    updateStats();
    renderPosterGrid();
    renderManageList();

    showToast(`Published "${entry.title}"! Live in ~30–60s at article.html?slug=${entry.slug}`, 5500);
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
          <span class="mono">${escapeHtml(a.code || "ART")} &middot; ${escapeHtml(a.date)}</span>
        </div>
        <div class="manage-item-actions">
          <a href="${articleUrl(a.slug)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Open ↗</a>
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
  if (!confirm(`Delete "${article.title}" from GitHub Pages?`)) return;

  if (!ghTokenInput.value.trim()) {
    ghStatusEl.textContent = "Connect your GitHub token above to delete published articles.";
    showToast("Add your GitHub token first to delete articles.");
    return;
  }

  const repo = ghRepoInput.value.trim() || "sawonkhan5930/sawonkhan5930.github.io";
  const branch = ghBranchInput.value.trim() || "main";

  try {
    const manifestData = await ghRequest("GET", `repos/${repo}/contents/articles/articles.json?ref=${encodeURIComponent(branch)}`);
    const remoteList = JSON.parse(base64ToUtf8(manifestData.content));
    const nextList = remoteList.filter((a) => a.slug !== slug);
    await ghRequest("PUT", `repos/${repo}/contents/articles/articles.json`, {
      message: `article: remove ${slug} from index`,
      content: utf8ToBase64(JSON.stringify(nextList, null, 2) + "\n"),
      sha: manifestData.sha,
      branch
    });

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
    renderPosterGrid();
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
});

document.getElementById("export-json-btn").addEventListener("click", () => {
  const d = getDraftObject();
  if (!d.title || !d.slug) return showToast("Enter a title first.");
  const { list } = buildUpdatedManifest(articles, d, d.cover || "");
  downloadText("articles.json", JSON.stringify(list, null, 2) + "\n", "application/json");
});

document.getElementById("copy-json-btn").addEventListener("click", async () => {
  const d = getDraftObject();
  if (!d.title || !d.slug) return showToast("Enter a title first.");
  const { entry } = buildUpdatedManifest(articles, d, d.cover || "");
  try {
    await navigator.clipboard.writeText(JSON.stringify(entry, null, 2));
    showToast("Copied articles.json entry!");
  } catch {
    showToast("Could not copy automatically.");
  }
});

/* =========================================================
   Routing & Mobile Menu
   ========================================================= */
function handleInitialRoute() {
  const params = new URLSearchParams(location.search);
  const editSlug = params.get("edit");
  if (editSlug) {
    loadArticleIntoStudio(editSlug);
    return;
  }
  const hash = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (hash === "studio") {
    openStudio("write");
  } else if (hash && articles.some((a) => a.slug === hash)) {
    location.replace(articleUrl(hash));
  }
}

window.addEventListener("hashchange", () => {
  if (location.hash === "#studio") openStudio("write");
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !studioEl.hidden) closeStudio();
});

const menuBtn = document.querySelector(".menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");
menuBtn.addEventListener("click", () => {
  const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
  menuBtn.setAttribute("aria-expanded", String(!isOpen));
  mobileMenu.hidden = isOpen;
});

restoreGhSettings();
restoreDraft();
setTodayIfEmpty();
loadArticles();
