# WorkPrince Portfolio & Cloud CMS (Supabase + GitHub Pages)

Interactive editorial portfolio for **Prince** — copywriter, marketer, and artist — built with React 19, TypeScript, Vite 6, GSAP ScrollTrigger, Three.js, and a cloud-backed Admin CMS powered by **Supabase** (Postgres + Auth + Storage + Row-Level Security).

## Tech Stack

- **Frontend & Visual Editor:** React 19, React Router DOM 7, TypeScript 5.7, Vite 6
- **Animations & 3D:** GSAP + ScrollTrigger, Three.js WebGL interactive envelope
- **Cloud CMS Backend:** Supabase (`@supabase/supabase-js`) — Auth, Postgres with RLS, Public CDN Storage (`cms-media`)
- **Hosting:** GitHub Pages with automated CI/CD via GitHub Actions

## Supabase Setup

1. Create a free Supabase project at [supabase.com](https://supabase.com/dashboard).
2. Open the **SQL Editor** in your Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) to create tables (`admin_users`, `site_published`, `site_draft`, `media_assets`, `revisions`, `contact_messages`), Row-Level Security policies, and the `cms-media` Storage bucket.
3. In **Authentication -> Users**, create your admin user (e.g., `prince@workprince.com`) and register their `user_id` in `public.admin_users`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to:
   - Your local `.env` file (copied from `.env.example`) for local dev.
   - Your GitHub repository (**Settings -> Secrets and variables -> Actions -> Variables**) so GitHub Actions builds connect the live site and `/admin` dashboard directly to Supabase.

## Local Development

```bash
npm install
npm run dev
```

- Live Website: `http://localhost:5173/`
- Cloud Admin CMS: `http://localhost:5173/admin`

## Updating Your Live Website

- **Via Cloud Admin CMS:** Visit `https://princecraftt.github.io/workprince/admin` from any device, sign in, edit copy/projects/images, and click **Publish Live**. Changes immediately reflect on `https://princecraftt.github.io/workprince/` with no rebuild or local server needed.
- **Via Code Push:** Push to `main` (`git add . && git commit -m "..." && git push origin main`) and GitHub Actions automatically redeploys GitHub Pages.
