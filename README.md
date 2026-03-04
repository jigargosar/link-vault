# LinkVault — Smart Bookmark Manager

A full-stack bookmark manager with auto-metadata fetching, smart tagging, collections, full-text search, and public sharing. Built with React, Tailwind CSS v4, and Supabase.

## Live Demo
[Add your Vercel URL here]

## Features
- **Save any URL** — auto-fetches title, description, OG image, and favicon
- **Smart auto-tagging** — suggests tags based on domain and content analysis
- **Collections** — organize links into groups with optional public sharing
- **Full-text search** — search across titles, descriptions, and domains with ranked results
- **Public sharing** — share collections via unique URLs, viewable without login
- **Responsive UI** — masonry grid + list view toggle, dark/light mode
- **Real-time stats** — dashboard with link counts, top tags, and activity charts

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, React Router v6, Recharts
- **Backend:** Supabase (PostgreSQL, Auth, Edge Functions, Row Level Security)
- **Deployment:** Vercel

## Architecture Highlights
- Custom hooks for all data operations (useLinks, useCollections, useTags, useSearch)
- Supabase Edge Function (Deno) for serverless URL metadata extraction
- PostgreSQL full-text search with weighted tsvector columns
- Row Level Security policies for multi-tenant data isolation
- Optimistic UI updates with error rollback
- Code-split routes with React.lazy + Suspense

## Resume Bullet Points
- Built a full-stack bookmark manager with React, Supabase, and Tailwind CSS featuring auth, CRUD, real-time search, and public sharing
- Implemented Supabase Edge Functions (Deno) for serverless URL metadata extraction with auto-tagging
- Designed PostgreSQL schema with full-text search (tsvector), Row Level Security, and database triggers
- Created responsive UI with masonry grid layout, dark/light theming, skeleton loading, and optimistic updates

## Getting Started

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env
# Add your Supabase URL and anon key to .env

# Run database schema
# Paste schema.sql into Supabase SQL Editor and run

# Deploy edge function
supabase functions deploy fetch-metadata

# Start dev server
pnpm dev
```

## Environment Variables
```
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## License
MIT
