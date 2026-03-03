# Smart Referral MVP

A prototype that routes a patient to one best-fit doctor using expertise-first matching.

## What this demo includes
- Patient flow: intake by insurance, location, age, condition, diagnosis/treatment intent, and care path.
- Doctor/admin flow: edit provider profiles (including condition matrix, governance labels, and exclusions).
- Matching engine: prioritizes expertise and care-path fit over small geography/availability differences.
- Persistence: provider edits are stored in browser `localStorage` and change patient matching immediately.

## Local development
1. Install dependencies:
```bash
npm install
```
2. Start the app:
```bash
npm run dev
```
3. Run quality checks:
```bash
npm run lint
npm run test
npm run build
```

## GitHub Pages readiness
This repo is configured for GitHub Pages project-site hosting:
- Uses `HashRouter` for static hosting-safe routing.
- Uses Vite `base: './'` so repo name does not need to be hardcoded.
- Includes GitHub Actions workflows for CI and Pages deployment.

## Create a new GitHub repo and publish
Run these commands from this project directory after creating an empty repo on GitHub:

```bash
git init
git add .
git commit -m "feat: smart referral MVP"
git branch -M main
git remote add origin https://github.com/<your-org-or-user>/<your-repo>.git
git push -u origin main
```

## GitHub repo settings (required)
1. Open your repo on GitHub.
2. Go to `Settings` -> `Pages`.
3. Under `Build and deployment`, set `Source` to `GitHub Actions`.
4. Ensure `Actions` are enabled for the repo (`Settings` -> `Actions` -> `General`).
5. Push to `main` (or run workflow manually from `Actions` tab) to trigger deployment.

After deploy completes, GitHub will provide the Pages URL in the `Deploy to GitHub Pages` workflow run.

## Workflows included
- `.github/workflows/ci.yml`: lint, test, and build on push/PR.
- `.github/workflows/deploy-pages.yml`: build and deploy `dist/` to GitHub Pages on push to `main`.

## Notes
- `localStorage` persistence is per browser and per site origin.
- If your repo is private, GitHub Pages availability depends on your GitHub plan/org policy.
