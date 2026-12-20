# Aman Kumar · portfolio site

A one-page static portfolio: plain HTML, CSS and a little vanilla JavaScript. There's no build step, no framework and no external requests (no web fonts, analytics or CDNs). All paths are relative, so it works at a user site (`https://<username>.github.io/`), at a project site (`https://<username>.github.io/<repo>/`), or opened straight from disk.

## What's in the folder

```
portfolio/
├── index.html                  the whole site
├── .nojekyll                   tells GitHub Pages to serve files as-is (no Jekyll)
├── README.md                   this file
└── assets/
    ├── css/styles.css          all styles (light + dark themes)
    ├── js/main.js              theme toggle, mobile menu, scroll reveal, copy-email, build-graph animation
    ├── favicon.svg             tab icon
    ├── apple-touch-icon.png    home-screen icon (180×180)
    ├── og-image.png            link preview image for LinkedIn, Slack, WhatsApp, etc. (1200×630)
    ├── Aman_Kumar_Backend_SDE2_Resume.pdf
    └── Aman_Kumar_DevOps_Resume.pdf
```

## Preview it locally

Double-click `index.html`, or serve the folder so it behaves exactly like GitHub Pages:

```powershell
cd E:\Resume\switch\portfolio
python -m http.server 8000
```

Then open http://localhost:8000 and press Ctrl+C in the terminal to stop the server.

## Before you publish

1. **Phone number.** The page doesn't show your phone number, but **both resume PDFs do** (`+91 …` in the header). Once the site is public, anyone can download them. If you'd rather not publish it, recompile both PDFs in Overleaf without the phone line and replace the two files in `assets/` (keep the same file names).
2. **Your site address.** `index.html` assumes the site will live at `https://001ak.github.io/` (from the GitHub link on your Backend resume). That address appears in the `<head>` for the canonical link, the Open Graph / Twitter tags and the JSON-LD block. If you use a different username or a project repo, search `index.html` for `001ak.github.io` and replace each hit with your real address, for example `https://<username>.github.io/portfolio/`. Link previews need these to be absolute URLs, so don't make them relative.

## Deploy on GitHub Pages

GitHub Pages is free for public repositories. Pick one of the two options below.

### Option A: user site at `https://<username>.github.io/` (recommended)

1. Sign in to GitHub and create a **new public repository** named exactly `<username>.github.io` (for example `001ak.github.io`). Don't add a README or licence, so the repo starts empty.
2. Upload the **contents** of this `portfolio` folder (not the folder itself) to the root of the repo:
   - **In the browser:** on the empty repo page click *uploading an existing file*, drag in `index.html`, `.nojekyll`, `README.md` and the `assets` folder, then click *Commit changes*. Windows Explorer hides files that start with a dot, so if `.nojekyll` doesn't come across, add it afterwards with *Add file → Create new file*, name it `.nojekyll`, leave it empty and commit.
   - **With git:**

     ```powershell
     cd E:\Resume\switch\portfolio
     git init -b main
     git add .
     git commit -m "Portfolio site"
     git remote add origin https://github.com/<username>/<username>.github.io.git
     git push -u origin main
     ```

3. In the repo, open **Settings → Pages**. Under *Build and deployment* set *Source* to **Deploy from a branch**, choose **main** and **/ (root)**, then *Save*.
4. Wait a minute or two. The *Actions* tab shows the "pages build and deployment" run; when it's green the site is live at `https://<username>.github.io/`.

### Option B: project site at `https://<username>.github.io/<repo>/`

Use this if you already have a user site or want a different repo name.

1. Create a public repository, for example `portfolio`.
2. Push or upload the contents of this folder to its `main` branch, as in Option A step 2 (use your repo's URL in `git remote add`).
3. **Settings → Pages → Deploy from a branch → main → / (root) → Save.**
4. The site appears at `https://<username>.github.io/portfolio/`. Update the absolute URLs in `index.html` as described in *Before you publish*.

### Custom domain (optional)

**Settings → Pages → Custom domain**, enter the domain, then add the DNS records GitHub shows you at your domain registrar. Tick **Enforce HTTPS** once the certificate is issued. Update the absolute URLs in `index.html` to the new domain.

## Updating the site later

- **New resume version:** overwrite the PDF in `assets/` with the same file name and push. The buttons don't need any change.
- **Text changes:** everything is in `index.html`; each section is marked with a comment like `<!-- ── Experience ── -->`.
- **Colours:** the tokens at the top of `assets/css/styles.css` (`--accent`, `--bg`, …) control both themes.
- **Social preview image:** `assets/og-image.png`. LinkedIn caches previews; after changing it, paste your URL into https://www.linkedin.com/post-inspector/ to refresh.

## Notes

- Theme: follows the visitor's system setting by default; the toggle in the header overrides it and is remembered in `localStorage`.
- Accessibility: semantic landmarks, a skip link, visible keyboard focus, labelled controls, and `prefers-reduced-motion` turns off every animation (the build graph then shows its finished state).
- The build-graph illustration in the hero is a small demo of how the build manager works (dependency order, downstream builds skipped after a failure). The repo names in it are placeholders.
