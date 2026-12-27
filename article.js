/* =========================================================
   EMDADUL DYNAMICS — Standalone Article Reader Window
   ========================================================= */

const { escapeHtml, safeUrl, formatDate, renderMarkdown, articleUrl } = window.EDArticles;
const toastEl = document.getElementById("toast");

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { toastEl.hidden = true; }, 3200);
}

async function initArticlePage() {
  const params = new URLSearchParams(location.search);
  const slug = params.get("slug") || decodeURIComponent(location.hash.replace(/^#/, ""));

  const metaEl = document.getElementById("art-meta");
  const headingEl = document.getElementById("art-heading");
  const leadEl = document.getElementById("art-lead");
  const proseEl = document.getElementById("art-prose");
  const tagsEl = document.getElementById("art-tags");
  const coverWrap = document.getElementById("art-cover-wrap");
  const coverImg = document.getElementById("art-cover");
  const adjEl = document.getElementById("art-adjacent");
  const editLink = document.getElementById("edit-article-link");

  try {
    const res = await fetch(`./articles/articles.json?v=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const list = await res.json();
    const sorted = Array.isArray(list)
      ? [...list].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.date).localeCompare(String(a.date)))
      : [];

    const idx = slug ? sorted.findIndex((a) => a.slug === slug) : 0;
    const article = idx >= 0 ? sorted[idx] : null;

    if (!article) {
      headingEl.textContent = "Article not found";
      leadEl.textContent = "This article may have been moved or deleted.";
      metaEl.textContent = "404 // NOT FOUND";
      return;
    }

    document.title = `${article.title} — EMDADUL DYNAMICS`;
    metaEl.innerHTML = [
      article.code || "ART",
      (article.category || "Article").toUpperCase(),
      formatDate(article.date),
      article.readTime || "4 min read"
    ]
      .filter(Boolean)
      .map((s) => `<span>${escapeHtml(s)}</span>`)
      .join("");

    headingEl.textContent = article.title;
    leadEl.textContent = article.excerpt || "";
    document.getElementById("art-author").textContent = article.author || "Emdadul Islam Shawan";
    editLink.href = `./articles.html?edit=${encodeURIComponent(article.slug)}#studio`;

    const safeCover = safeUrl(article.cover);
    if (safeCover) {
      coverWrap.hidden = false;
      coverImg.src = safeCover;
      coverImg.alt = article.coverAlt || article.title;
    }

    const mdPath = article.file || `./articles/posts/${article.slug}.md`;
    const mdRes = await fetch(`${mdPath}?v=${Date.now()}`);
    if (!mdRes.ok) throw new Error(`Could not load article content (${mdRes.status})`);
    const md = await mdRes.text();
    proseEl.innerHTML = renderMarkdown(md);

    tagsEl.innerHTML = (article.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");

    // Adjacent articles navigation
    const prev = idx > 0 ? sorted[idx - 1] : null;
    const next = idx < sorted.length - 1 ? sorted[idx + 1] : null;
    const cards = [];
    if (prev) {
      cards.push(`
        <a class="adj-card" href="${articleUrl(prev.slug)}">
          <span class="mono">← PREVIOUS</span>
          <strong>${escapeHtml(prev.title)}</strong>
        </a>
      `);
    }
    if (next) {
      cards.push(`
        <a class="adj-card adj-next" href="${articleUrl(next.slug)}">
          <span class="mono">NEXT →</span>
          <strong>${escapeHtml(next.title)}</strong>
        </a>
      `);
    }
    adjEl.innerHTML = cards.join("");
  } catch (err) {
    headingEl.textContent = "Unable to load article";
    leadEl.textContent = err.message;
  }
}

document.getElementById("copy-share-btn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    showToast("Article link copied to clipboard!");
  } catch {
    showToast(location.href);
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

initArticlePage();
