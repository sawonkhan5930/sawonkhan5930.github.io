# How to Publish Articles on EMDADUL DYNAMICS

Your site (`https://emdadulislam.online/articles.html`) supports publishing new articles **whenever you want** directly from your browser — with no backend server or database required.

## Method 1: Publish Directly from the Website (Recommended)

1. Open **https://emdadulislam.online/articles.html** and click **Write / Publish**.
2. Go to the **GitHub Setup** section inside **Manage & Export** (or the top bar of the Studio).
3. Create a **fine-grained GitHub Personal Access Token** at:
   `https://github.com/settings/personal-access-tokens/new`
   - **Repository access:** *Only select repositories* → `sawonkhan5930/sawonkhan5930.github.io`
   - **Repository permissions:** **Contents → Read and write** (nothing else needed!)
4. Paste the token into the Publish Studio (**never** commit or share this token publicly). Optionally check *Remember on this device* if you're on your personal computer.
5. Write your article using Markdown, preview it live, optionally upload a cover image, and click **Publish Live to GitHub**.
6. GitHub Pages automatically rebuilds within **~30–60 seconds**, and your new article goes live with its own shareable link:
   `https://emdadulislam.online/articles.html#<your-slug>`

## Method 2: Manual Upload on GitHub.com (No Token Needed)

1. Write your post inside the Publish Studio.
2. Open **Manage & Export** and download both `<slug>.md` and the updated `articles.json`.
3. Upload `<slug>.md` to `articles/posts/` and replace `articles/articles.json` directly on GitHub.

## Folder Structure

- `articles/articles.json` — Index of all published articles (order, metadata, tags, cover, file path).
- `articles/posts/*.md` — Markdown source files for each article.
- `articles/images/*` — Uploaded cover images for articles.
