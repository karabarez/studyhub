# AS Biology 9700 Study Hub

A standalone study website for Cambridge International AS Biology 9700, focused on syllabus Topics 1–11.

## Contents
- `index.html` — the complete offline-capable study hub.
- `.github/workflows/pages.yml` — deploys the website to GitHub Pages whenever changes are pushed to `main`.
- `publish.ps1` — optional Windows PowerShell helper to create the GitHub repository, push the website and attempt to enable Pages using GitHub CLI.

## Fastest publish option (Windows)
1. Install Git: https://git-scm.com/downloads
2. Install GitHub CLI: https://cli.github.com/
3. Extract this ZIP to a normal folder.
4. Open PowerShell in the extracted `biology-9700-study-hub` folder.
5. Run `gh auth login` and finish the sign-in flow.
6. Run `Set-ExecutionPolicy -Scope Process Bypass`, then `./publish.ps1`.

The script creates a **public** repository named `biology-9700-study-hub`, commits and pushes the website files, and attempts to set GitHub Pages to use GitHub Actions. It never asks for or stores a personal access token. If Pages cannot be enabled through the API, open the repository's **Settings → Pages** and select **GitHub Actions** as the source.

Expected site URL after the deployment workflow succeeds:
`https://YOUR-GITHUB-USERNAME.github.io/biology-9700-study-hub/`

## Manual publish option
1. Create a public repository named `biology-9700-study-hub` on GitHub.
2. Upload the contents of this folder to the repository root; make sure `index.html` and `.github/` are at the root, not nested inside another directory.
3. Open **Settings → Pages** and select **GitHub Actions** as the build and deployment source, if it is not already selected.
4. Open **Actions** and wait for `Deploy to GitHub Pages` to complete successfully.

The paper tracker saves scores and checklists in the current browser on the current device; it does not sync across devices.

## Test offline use locally

Service workers only run in secure contexts, so test offline behavior over `localhost` rather than opening `index.html` as a `file://` page:

1. From the repository root, start a local server:

   ```sh
   python -m http.server 8000
   ```

2. Open http://localhost:8000/ and reload once while online, so the service worker can install and cache the site.
3. In Chrome DevTools, open **Application → Service Workers** and confirm the worker is **activated and running**. Then tick **Offline** in that panel (or use **Network → Throttling → Offline**) and reload — the study hub should still load from the cache.
4. To check updates are picked up: change a file, reload while online so the new worker installs, then repeat step 3. If you see stale content, use **Application → Service Workers → Update on reload** (or **Unregister** plus **Clear storage**) and reload again.
