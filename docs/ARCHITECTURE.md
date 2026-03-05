LinkVault — Architecture & Setup Guide

# Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                   User Browser                   │
│                                                   │
│  React SPA (Vite + Tailwind v4 + React Router)   │
│       ↕ Supabase JS Client (@supabase/supabase-js)│
└──────────────────┬──────────────────────────────┘
                   │ HTTPS
                   ▼
┌─────────────────────────────────────────────────┐
│              Supabase Platform                   │
│                                                   │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────┐ │
│  │  Auth        │  │  Postgres DB │  │  Edge   │ │
│  │  (GoTrue)    │  │  + RLS       │  │  Funcs  │ │
│  │             │  │  + FTS       │  │  (Deno) │ │
│  │  - Email    │  │             │  │         │ │
│  │  - Google   │  │  profiles    │  │  fetch- │ │
│  │    OAuth    │  │  links      │  │  meta-  │ │
│  │             │  │  tags       │  │  data   │ │
│  │             │  │  collections│  │         │ │
│  │             │  │  link_tags  │  │         │ │
│  └─────────────┘  └──────────────┘  └─────────┘ │
└─────────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│         Vercel (Static Hosting)                   │
│         Serves built React SPA                    │
│         Env vars: VITE_SUPABASE_URL,             │
│                   VITE_SUPABASE_ANON_KEY          │
└─────────────────────────────────────────────────┘
```

# Data Flow Diagrams

## Saving a Link
```
User pastes URL
  → AddLinkModal.tsx calls useLinks.saveLink(url)
    → Calls Supabase Edge Function "fetch-metadata" with { url }
      → Edge Function fetches the URL
      → Parses HTML for: <title>, <meta og:image>, <meta description>, <link rel="icon">
      → Extracts domain from URL
      → Suggests tags based on domain + keywords
      → Returns { title, description, og_image, favicon, domain, suggested_tags }
    → User confirms/edits metadata in modal
    → INSERT into links table
    → INSERT/link tags into link_tags junction
    → Optimistic UI update → toast "Link saved!"
```

## Search
```
User types in SearchBar
  → 300ms debounce
    → useSearch calls Supabase RPC "search_links" (full-text search)
    → Results sorted by relevance (ts_rank)
    → Also filters by selected tag/collection if active
    → Updates link list in real-time
```

## Public Collection
```
Visitor hits /share/:slug
  → PublicCollection.tsx loads (no auth required)
    → Queries collections table WHERE slug = :slug AND is_public = true
    → RLS policy allows SELECT on public collections + their links
    → Renders read-only masonry grid
    → Minimal layout: no sidebar, just collection name + links
```

# Auth Flow

1. User lands on `/` → redirect to `/auth` if not logged in
2. `/auth` shows login/signup form + Google OAuth button
3. On success → redirect to `/dashboard`
4. AuthContext wraps the app, exposes `user`, `signIn`, `signUp`, `signOut`
5. ProtectedRoute component wraps all authenticated routes

# Dark/Light Mode

- ThemeContext stores preference in localStorage
- Toggle in header
- Tailwind dark mode via class strategy
- Respect system preference on first visit

# Error Handling

- All Supabase calls wrapped in try/catch
- Toast for user-facing errors
- Console.error for debugging
- Empty states for no links, no collections, no search results

# Performance

- Lazy load pages with React.lazy + Suspense
- Optimistic UI updates for link saving/deleting
- Debounced search
- Skeleton loaders instead of spinners
- Image lazy loading on LinkCard OG images

# Setup Instructions

## Prerequisites
- Node.js 18+
- pnpm
- Supabase account (free tier)
- Google Cloud Console account (for OAuth — optional)
- Vercel account (for deployment)
- Supabase CLI (for edge functions)

## Step 1: Create Supabase Project
1. Go to https://supabase.com → "Start your project"
2. Create new organization → Create new project
3. Choose a name, database password, region (pick closest to you)
4. Wait for project to spin up (~2 minutes)
5. Note your **Project URL** and **anon/public key** from Settings → API

## Step 2: Run Database Schema
1. Go to SQL Editor in Supabase Dashboard
2. Click "New Query"
3. Paste the entire contents of `schema.sql`
4. Click "Run" — all tables, indexes, RLS policies, and functions will be created

## Step 3: Set Up Google OAuth (Optional)
1. Go to https://console.cloud.google.com
2. Create a new project or select existing
3. Go to APIs & Services → Credentials
4. Create OAuth 2.0 Client ID (Web application)
5. Add authorized redirect URL: `https://<your-supabase-project>.supabase.co/auth/v1/callback`
6. Copy Client ID and Client Secret
7. In Supabase Dashboard → Authentication → Providers → Google
8. Enable Google, paste Client ID and Client Secret

## Step 4: Deploy Edge Function
```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref <your-project-ref>

# Deploy the edge function
supabase functions deploy fetch-metadata
```

## Step 5: Set Up Local Development
```bash
# Clone the repo
git clone <your-repo-url>
cd linkvault

# Install dependencies
pnpm install

# Create .env file
cp .env.example .env
# Edit .env with your Supabase URL and anon key

# Start dev server
pnpm dev
```

## Step 6: Deploy to Vercel
1. Push code to GitHub
2. Go to https://vercel.com → "Add New Project"
3. Import your GitHub repo
4. Add environment variables:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
5. Deploy — Vercel auto-detects Vite and builds correctly

## Environment Variables
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
```

# Edge Function: fetch-metadata

**Location:** `supabase/functions/fetch-metadata/index.ts`

**Purpose:** Given a URL, fetches the page and extracts metadata.

**Input:**
```json
{ "url": "https://example.com/article" }
```

**Output:**
```json
{
  "title": "Article Title",
  "description": "A short description of the page",
  "og_image": "https://example.com/og-image.jpg",
  "favicon": "https://example.com/favicon.ico",
  "domain": "example.com",
  "suggested_tags": ["tech", "news"]
}
```

**Implementation Notes:**
- Uses Deno's built-in `fetch` to get the HTML
- Parses HTML with regex (lightweight, no DOM parser needed in Deno)
- Extracts `<title>`, `<meta property="og:image">`, `<meta name="description">`, `<link rel="icon">`
- Derives domain from URL using `new URL(url).hostname`
- Suggests tags based on domain keywords and common patterns
- Returns JSON response with CORS headers
- Handles errors gracefully (returns partial data if some fields fail)

# Chrome Extension

**Location:** `extension/`

Separate Vite project that builds to `extension/dist/` for Chrome "Load unpacked". Manifest V3, popup-only (no background script/service worker).

## Flow
1. Click extension icon → popup opens
2. If not signed in → show email/password form
3. If signed in → auto-fill current tab URL + title, show collection dropdown, save button
4. Save → insert into `linkvault.links` via Supabase JS client
5. Success → popup closes after 800ms

## Auth
- Uses its own Supabase client with default session handling
- Currently requires separate sign-in from the web app (different origins = separate sessions)
- Shared session via content script injection or cookie sharing planned to eliminate double login

## Build
```bash
cd extension
pnpm install
pnpm build        # one-time build to dist/
pnpm dev          # watch mode
```

Load `extension/dist/` in `chrome://extensions` (Developer mode).

# Known Issues

1. **Link save blocks on metadata fetch** — edge function fetches URL + inserts in one synchronous call. Slow sites block the UI, unreachable sites lose the save. Fix: optimistic insert with async metadata enrichment.
2. **No metadata refresh for existing links** — links saved before full metadata extraction have partial data. No mechanism to re-fetch.
3. **Shared auth between web app and extension** — separate sign-in required due to different origins.
4. **Tag features need extension parity** — tag auto-suggest and editing must work in both web app and extension.
5. **Broken og_image URLs stored in DB** — some sites have og:image meta tags pointing to 404 URLs. Currently shows a placeholder background. Could validate server-side with HEAD request before storing.
6. **Live image/favicon links** — storing URLs not images. If the source removes them later, they break. Would need a CDN proxy or local storage to fully fix.
7. **Mixed card heights in grid** — cards with og_image are taller than those without. Standard CSS grid stretches shorter cards. Masonry layout would fix this.

# Design System Notes

## Color Palette (Tailwind v4)
- Primary: Indigo (links, buttons, active states)
- Neutral: Slate (text, backgrounds, borders)
- Success: Emerald (toasts, confirmations)
- Danger: Rose (delete actions, errors)
- Dark mode: Slate-900 bg, Slate-100 text

## Typography
- Headings: font-semibold, tracking-tight
- Body: font-normal, text-slate-600 (light) / text-slate-300 (dark)
- Mono: for URLs and domains

## Component Patterns
- Cards: rounded-xl, shadow-sm, hover:shadow-md transition
- Buttons: rounded-lg, font-medium, focus:ring-2
- Modals: backdrop blur, slide-in animation
- Inputs: rounded-lg, border-slate-200, focus:border-indigo-500
- Tags: rounded-full, px-3, py-1, text-sm, bg-indigo-50
