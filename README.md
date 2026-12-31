# Ahmad Azizul Amin — Portfolio

Personal portfolio website with an admin panel for managing projects, education, achievements, and the hero profile. Content is stored in **Supabase** (database + storage), not in static files.

## Tech Stack

- **React 19 + TypeScript + Vite**
- **Framer Motion** — animations & section transitions
- **Three.js / React Three Fiber** — 3D lanyard card components
- **Supabase** — `projects` & `achievements` tables, `portfolio-images` storage bucket
- **Lucide React** & **Font Awesome** — icons

## Project Structure

```
src/
├─ main.tsx                    # React entry point
├─ App.tsx                     # intro, section switching, admin panel
├─ index.css                   # global theme (colors, fonts, reset)
├─ components/
│  ├─ Navbar/                  # bottom navigation
│  ├─ Hero/                    # Home section
│  ├─ Tools/                   # Tools section (data in TOOLS_DATA)
│  ├─ Education/               # Education section (from Supabase)
│  ├─ Projects/                # project grid
│  ├─ ProjectModal/            # project detail popup
│  ├─ Reels/                   # video carousel (projects with youtubeUrl)
│  ├─ Contact/                 # contact form (mailto)
│  ├─ Admin/                   # admin panel
│  ├─ About/                   # About section (not mounted in App.tsx yet)
│  └─ Lanyard/ + LanyardCard/  # 3D card (not mounted in App.tsx yet)
├─ context/
│  ├─ ProjectContext.tsx       # project CRUD + image upload
│  └─ AchievementContext.tsx   # hero profile, education, achievements
├─ data/
│  ├─ projects.ts              # project & reel data (also used for seeding)
│  └─ achievements.ts          # hero profile, academic path, certificates (static mode)
└─ lib/supabase.ts             # Supabase connection + isSupabaseConfigured flag
```

`public/` holds static assets: `foto-azizul.jpeg`, `cv.pdf` (replace with your CV), favicons, and `assets/`.  

## Getting Started

```bash
npm install
cp .env.example .env   # then fill in your credentials
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Static Mode (No Database)

If `.env` is missing or `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are empty, the site automatically runs in **static mode** — no Supabase project is needed:

| Content | Where to edit |
|---|---|
| Projects & Reels | `src/data/projects.ts` (`AZIZUL_PROJECTS`) |
| Hero profile, academic path, certificates | `src/data/achievements.ts` (`AZIZUL_ACHIEVEMENTS`) |
| CV file | Replace `public/cv.pdf` (linked as `/cv.pdf`) |
| Images | Put files in `public/` and reference them as `/filename.jpg` |

- **Reels**: any project with a valid `youtubeUrl` (YouTube watch / youtu.be / shorts link) automatically appears in the Reels carousel and is hidden from the Projects grid. Projects without `youtubeUrl` appear in the Projects grid.
- **Academic path & certificates**: add items to `AZIZUL_ACHIEVEMENTS` with `text: JSON.stringify({ type: "academic", title, institution, period, grade? })` (or `type: "certificate", title`) and an optional top-level `image` / `logo`.
- **CV**: `cvUrl` in the `hero_profile` entry points to `/cv.pdf`. The included `public/cv.pdf` is only a placeholder.
- **Admin Panel** edits are disabled in static mode (a notice is shown) — edit the files above instead.
- As soon as `.env` is filled with valid Supabase credentials, the app switches to database mode automatically.

## Environment Variables

Create a `.env` file (not committed) with:

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | yes | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | yes | Supabase anon/public key |
| `VITE_TELEGRAM_BOT_TOKEN` | no | Telegram bot token for visitor notifications |
| `VITE_TELEGRAM_CHAT_ID` | no | Chat ID that receives the notifications |

## Supabase Setup

1. Create a project on [supabase.com](https://supabase.com).
2. Run the following SQL in the **SQL Editor** (adjust if the tables already exist):

```sql
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  "desc" text,
  color text,
  mockup text,
  "numberColor" text,
  category text,
  image text,
  thumbnail text,
  "youtubeUrl" text,
  description text,
  features jsonb default '[]'::jsonb,
  "developedBy" jsonb default '[]'::jsonb,
  links jsonb default '[]'::jsonb,
  partners jsonb default '[]'::jsonb,
  "sortOrder" int default 0,
  created_at timestamptz default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  image text,
  logo text,
  "sortOrder" int default 0,
  created_at timestamptz default now()
);
```

3. Create a **Storage bucket** named `portfolio-images` and set it to **Public**.
4. Enable RLS. Because the admin panel uses the anon key (without Supabase Auth), add the following policies so the admin can write:

```sql
alter table public.projects enable row level security;
alter table public.achievements enable row level security;

create policy "public read projects" on public.projects for select using (true);
create policy "public write projects" on public.projects for all using (true) with check (true);

create policy "public read achievements" on public.achievements for select using (true);
create policy "public write achievements" on public.achievements for all using (true) with check (true);
```

> **Security note:** `for all using (true)` lets anyone with the anon key write to these tables. For production, prefer Supabase Auth with user-based policies, or move write operations to an Edge Function.

## Admin Panel

- Open it by clicking the photo on the **Hero section 5 times**.
- Default password: `konfirmasi17` — change it in `src/components/Admin/Admin.tsx` (`ADMIN_PASS` constant).
- Available tabs: **Hero**, **Projects**, **Achievements** (Certificates & Academic Path).
- The **Seed Projects** button inserts the sample projects from `src/data/projects.ts` into Supabase.

## Customization

| Section | Location |
|---|---|
| Tab title & meta description | `index.html` |
| Name, roles, bio, photo (fallback) | `src/components/Hero/Hero.tsx` |
| Profile (overrides fallback) | Admin Panel → Hero (stored in `achievements`) |
| Contact email & location | `src/components/Contact/Contact.tsx` (`CONTACT_EMAIL`, `CONTACT_LOCATION`) |
| Tools list | `src/components/Tools/Tools.tsx` (`TOOLS_DATA`) |
| Sample projects | `src/data/projects.ts` |
| Education & achievements | Admin Panel → Achievements |
| Colors & fonts | `src/index.css` → `:root` (`--color-brand`, etc.) |
| Profile photo | `public/foto-azizul.jpeg` |

## GitHub Action: Keep Supabase Alive

The workflow `.github/workflows/keep-supabase-alive.yml` pings Supabase every 3 days so free-tier projects are not paused. Add these repository secrets:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

If the secrets are not set, the workflow exits gracefully without failing.

## Notes

- The `About` and `Lanyard`/`LanyardCard` components are already updated but **not mounted** in `App.tsx`. Import and render them if you want to enable them.
- `src/components/Admin/Admin.tsx` still uses a client-side password. Do not use it for sensitive data.
