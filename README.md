# WorkPrince Portfolio & CMS

Interactive editorial portfolio for **Prince** — copywriter, marketer, and artist — built with React 19, TypeScript, Vite 6, GSAP ScrollTrigger, Three.js, and an optional local Node + SQLite Admin CMS (`/admin`).

## Tech Stack

- **Frontend:** React 19, React Router DOM 7, TypeScript 5.7, Vite 6
- **Animations & 3D:** GSAP + ScrollTrigger, Three.js WebGL interactive envelope
- **Local CMS Backend (optional for self-hosted editing):** Node.js built-in HTTP server + `node:sqlite` (`server/`)

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local `.env` file from `.env.example` (never commit `.env` or `server/cms.db` to Git):

   ```bash
   cp .env.example .env
   ```

3. Start the frontend and local CMS backend:

   ```bash
   # Terminal 1 — SQLite CMS backend (port 3001)
   npm run server

   # Terminal 2 — Vite dev server (port 5173)
   npm run dev
   ```

4. Visit:
   - Portfolio: `http://localhost:5173/`
   - Admin Dashboard: `http://localhost:5173/admin`

## GitHub Pages Deployment (Automatic via GitHub Actions)

This repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which automatically builds and deploys `dist/` to GitHub Pages whenever changes are pushed to `main`.

- **Base path auto-detection:** Uses `actions/configure-pages@v5` so assets and React Router routes work seamlessly on both project URLs (`https://<user>.github.io/<repo>/`) and user site URLs (`https://<user>.github.io/`).
- **SPA deep-link support:** Automatically generates `dist/404.html` and `dist/.nojekyll` during `npm run build` so direct reloads on `/work`, `/about`, `/playground`, `/b-roll`, and case study routes render properly.
- **Static hosting note:** GitHub Pages hosts static files only. The public portfolio displays all copy, galleries, animations, and projects from `src/data/defaultSiteContent.ts`. The `/admin` CMS editor requires running the Node/SQLite backend locally (`npm run server`) or hosting `server/` on a Node host.

## Updating Your Live Website

After editing code locally:

```bash
git add .
git commit -m "Update portfolio content"
git push origin main
```

GitHub Actions will automatically build and publish your updated site to GitHub Pages within ~1 minute.
