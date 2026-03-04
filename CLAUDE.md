# CLAUDE.md — LinkVault Project Instructions

## Project Overview
LinkVault is a smart bookmark manager web app. Users save URLs, metadata is auto-fetched, links are organized into collections with tags, and collections can be shared publicly.

## Tech Stack
- **Frontend:** React 18 + Vite + Tailwind CSS v4 + React Router v6
- **Backend:** Supabase (Postgres, Auth, Edge Functions, RLS)
- **Charts:** Recharts
- **Deployment:** Vercel (static SPA)
- **Language:** TypeScript

## Project Structure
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
└── supabase/
    └── functions/
        └── fetch-metadata/
            └── index.ts              # Deno edge function for URL metadata
```

## Key Commands
```bash
pnpm install                                              # Install deps
pnpm add @supabase/supabase-js react-router-dom recharts  # Core deps
pnpm dev                                                  # Dev server
pnpm build                                                # Production build
```

## Conventions
- Functional components only, no classes
- Custom hooks for all Supabase interactions (no direct queries in components)
- All Supabase tables use Row Level Security — no exceptions
- Use `useContext` for auth and theme, prop drilling for everything else
- Tailwind v4 for all styling — no CSS modules, no styled-components, no inline styles
- Consistent component pattern: named export + default export
- Error boundaries on route level
- Toast notifications for all user actions (save, delete, error)
- Skeleton loaders for all async data

## Auth Flow
1. User lands on `/` → redirect to `/auth` if not logged in
2. `/auth` shows login/signup form + Google OAuth button
3. On success → redirect to `/dashboard`
4. AuthContext wraps the app, exposes `user`, `signIn`, `signUp`, `signOut`
5. ProtectedRoute component wraps all authenticated routes

## Link Saving Flow
1. User clicks "Add Link" → modal opens
2. User pastes URL → calls Supabase Edge Function `fetch-metadata`
3. Edge function fetches the URL, extracts: title, description, og:image, favicon
4. Edge function also suggests 1-3 tags based on URL content/domain
5. User confirms/edits metadata and tags, selects collection
6. Link saved to `links` table, tags to `link_tags` junction

## Public Collection Sharing Flow
1. User toggles collection to "public" → generates a unique slug
2. Public URL: `/share/:slug`
3. `PublicCollection.jsx` renders without auth — queries with a special RLS policy
4. Read-only masonry grid of links in that collection
5. Clean minimal layout, no sidebar, includes collection name + description

## Search Implementation
- Use Supabase full-text search on `links.title`, `links.description`
- Also filter by tag name and collection
- Debounced search input (300ms)
- Results update in real-time as user types

## Dark/Light Mode
- ThemeContext stores preference in localStorage
- Toggle in header
- Tailwind dark mode via class strategy
- Respect system preference on first visit

## Error Handling
- All Supabase calls wrapped in try/catch
- Toast for user-facing errors
- Console.error for debugging
- Empty states for no links, no collections, no search results

## Performance Considerations
- Lazy load pages with React.lazy + Suspense
- Optimistic UI updates for link saving/deleting
- Debounced search
- Skeleton loaders instead of spinners
- Image lazy loading on LinkCard OG images
