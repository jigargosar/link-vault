CLAUDE.md — LinkVault Project Instructions

# Priority

Finishing the project is the top priority. Stay focused on building functionality — avoid tangential discussions.

# Project Overview

LinkVault is a smart bookmark manager web app. Users save URLs, metadata is auto-fetched, links are organized into collections with tags, and collections can be shared publicly.

# Tech Stack

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS v4 + React Router v6
- **Backend:** Supabase (Postgres, Auth, Edge Functions, RLS)
- **Charts:** Recharts
- **Deployment:** Vercel (static SPA)

# Project Structure

```
linkvault/
├── CLAUDE.md
├── README.md
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── .env.example
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── lib/
│   │   └── supabase.ts              # Supabase client init
│   ├── context/
│   │   ├── AuthContext.tsx           # Auth state provider
│   │   └── ThemeContext.tsx          # Dark/light mode provider
│   ├── hooks/
│   │   ├── useAuth.ts               # Auth helpers
│   │   ├── useLinks.ts              # CRUD for links
│   │   ├── useCollections.ts         # CRUD for collections
│   │   ├── useTags.ts               # Tag management
│   │   └── useSearch.ts             # Full-text search logic
│   ├── pages/
│   │   ├── Auth.tsx                  # Login / Sign up page
│   │   ├── Dashboard.tsx             # Stats, recent links, charts
│   │   ├── Links.tsx                 # All links view (grid/list)
│   │   ├── Collection.tsx            # Single collection view
│   │   ├── PublicCollection.tsx      # Public shared view (no auth)
│   │   └── Settings.tsx              # Profile, preferences
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx         # Sidebar + main content wrapper
│   │   │   ├── Sidebar.tsx           # Navigation sidebar
│   │   │   └── Header.tsx            # Top bar with search + user menu
│   │   ├── links/
│   │   │   ├── LinkCard.tsx          # Card with OG image, title, tags
│   │   │   ├── LinkList.tsx          # List view row
│   │   │   ├── LinkGrid.tsx          # Masonry grid container
│   │   │   ├── AddLinkModal.tsx      # Modal to paste URL + pick collection/tags
│   │   │   └── LinkDetail.tsx        # Expanded link view
│   │   ├── collections/
│   │   │   ├── CollectionCard.tsx    # Collection preview card
│   │   │   ├── CollectionList.tsx    # Sidebar collection list
│   │   │   └── CreateCollectionModal.tsx
│   │   ├── tags/
│   │   │   ├── TagChip.tsx           # Individual tag pill
│   │   │   ├── TagInput.tsx          # Tag autocomplete input
│   │   │   └── TagCloud.tsx          # Tag overview component
│   │   ├── dashboard/
│   │   │   ├── StatsCards.tsx        # Total links, collections, tags
│   │   │   ├── RecentLinks.tsx       # Latest saved links
│   │   │   └── TagChart.tsx          # Top tags bar chart (Recharts)
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       ├── Toast.tsx
│   │       ├── Skeleton.tsx          # Loading skeleton
│   │       ├── SearchBar.tsx
│   │       ├── Toggle.tsx            # Grid/List toggle + dark mode
│   │       └── EmptyState.tsx
│   └── utils/
│       ├── constants.ts              # App constants, default values
│       └── helpers.ts                # Date formatting, slug generation, etc.
├── extension/
│   ├── package.json
│   ├── manifest.json
│   ├── popup.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── src/
│       ├── popup.ts                  # Extension popup logic + Supabase client
│       └── popup.css                 # Popup styles
└── supabase/
    └── functions/
        └── fetch-metadata/
            └── index.ts              # Deno edge function for URL metadata
```

# Key Commands

```bash
pnpm install                                              # Install deps
pnpm dev                                                  # Dev server
pnpm build                                                # Production build
pnpm exec supabase start                                  # Start local Supabase (requires Docker)
pnpm exec supabase db reset                               # Reset DB and re-run migrations
pnpm exec supabase stop                                   # Stop local Supabase
```

# Database

- Schema: `linkvault` (not `public`) — isolates from other projects on same Supabase instance
- Migration: `supabase/migrations/20260304150302_init.sql`
- Local Supabase uses port 54322 (conflicts with other projects — stop them first)
- After `db reset`, test accounts are wiped — re-signup needed
- Studio: http://127.0.0.1:54323

# Conventions

- Functional components only, no classes
- Custom hooks for all Supabase interactions (no direct queries in components)
- All Supabase tables use Row Level Security — no exceptions
- Use `useContext` for auth and theme, prop drilling for everything else
- Tailwind v4 for all styling — no CSS modules, no styled-components, no inline styles
- Consistent component pattern: named export + default export
- Error boundaries on route level
- Toast notifications for all user actions (save, delete, error)
- Skeleton loaders for all async data
