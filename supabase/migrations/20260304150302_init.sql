-- ============================================
-- LinkVault — Supabase Database Schema
-- ============================================

CREATE SCHEMA IF NOT EXISTS linkvault;
GRANT USAGE ON SCHEMA linkvault TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA linkvault TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA linkvault GRANT ALL ON TABLES TO anon, authenticated, service_role;

-- ============================================
-- 1. TABLES
-- ============================================

-- Profiles (extends Supabase auth.users)
CREATE TABLE linkvault.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Collections
CREATE TABLE linkvault.collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES linkvault.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  slug TEXT UNIQUE,
  is_public BOOLEAN DEFAULT false NOT NULL,
  link_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Links
CREATE TABLE linkvault.links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES linkvault.profiles(id) ON DELETE CASCADE,
  collection_id UUID REFERENCES linkvault.collections(id) ON DELETE SET NULL,
  url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  og_image TEXT,
  favicon TEXT,
  domain TEXT,
  is_favorite BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Tags
CREATE TABLE linkvault.tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES linkvault.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(user_id, name)
);

-- Link-Tags junction (many-to-many)
CREATE TABLE linkvault.link_tags (
  link_id UUID NOT NULL REFERENCES linkvault.links(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES linkvault.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (link_id, tag_id)
);

-- ============================================
-- 2. INDEXES
-- ============================================

CREATE INDEX idx_links_user_id ON linkvault.links(user_id);
CREATE INDEX idx_links_collection_id ON linkvault.links(collection_id);
CREATE INDEX idx_links_created_at ON linkvault.links(created_at DESC);
CREATE INDEX idx_links_domain ON linkvault.links(domain);
CREATE INDEX idx_collections_user_id ON linkvault.collections(user_id);
CREATE INDEX idx_collections_slug ON linkvault.collections(slug);
CREATE INDEX idx_tags_user_id ON linkvault.tags(user_id);
CREATE INDEX idx_tags_name ON linkvault.tags(name);
CREATE INDEX idx_link_tags_tag_id ON linkvault.link_tags(tag_id);

-- Full-text search index on links
ALTER TABLE linkvault.links ADD COLUMN fts tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(domain, '')), 'C')
  ) STORED;

CREATE INDEX idx_links_fts ON linkvault.links USING gin(fts);

-- ============================================
-- 3. ROW LEVEL SECURITY
-- ============================================

-- Enable RLS on all tables
ALTER TABLE linkvault.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE linkvault.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE linkvault.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE linkvault.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE linkvault.link_tags ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users can view own profile"
  ON linkvault.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON linkvault.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON linkvault.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- COLLECTIONS
CREATE POLICY "Users can CRUD own collections"
  ON linkvault.collections FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view public collections"
  ON linkvault.collections FOR SELECT
  USING (is_public = true);

-- LINKS
CREATE POLICY "Users can CRUD own links"
  ON linkvault.links FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view links in public collections"
  ON linkvault.links FOR SELECT
  USING (
    collection_id IN (
      SELECT id FROM linkvault.collections WHERE is_public = true
    )
  );

-- TAGS
CREATE POLICY "Users can CRUD own tags"
  ON linkvault.tags FOR ALL
  USING (auth.uid() = user_id);

-- LINK_TAGS
CREATE POLICY "Users can CRUD own link_tags"
  ON linkvault.link_tags FOR ALL
  USING (
    link_id IN (
      SELECT id FROM linkvault.links WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view link_tags for public collection links"
  ON linkvault.link_tags FOR SELECT
  USING (
    link_id IN (
      SELECT l.id FROM linkvault.links l
      JOIN linkvault.collections c ON l.collection_id = c.id
      WHERE c.is_public = true
    )
  );

-- ============================================
-- 4. FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION linkvault.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO linkvault.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION linkvault.handle_new_user();

-- Auto-update collection link_count
CREATE OR REPLACE FUNCTION linkvault.update_collection_link_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.collection_id IS NOT NULL THEN
    UPDATE linkvault.collections SET link_count = link_count + 1 WHERE id = NEW.collection_id;
  ELSIF TG_OP = 'DELETE' AND OLD.collection_id IS NOT NULL THEN
    UPDATE linkvault.collections SET link_count = link_count - 1 WHERE id = OLD.collection_id;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.collection_id IS DISTINCT FROM NEW.collection_id THEN
      IF OLD.collection_id IS NOT NULL THEN
        UPDATE linkvault.collections SET link_count = link_count - 1 WHERE id = OLD.collection_id;
      END IF;
      IF NEW.collection_id IS NOT NULL THEN
        UPDATE linkvault.collections SET link_count = link_count + 1 WHERE id = NEW.collection_id;
      END IF;
    END IF;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_link_change
  AFTER INSERT OR UPDATE OR DELETE ON linkvault.links
  FOR EACH ROW EXECUTE FUNCTION linkvault.update_collection_link_count();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION linkvault.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON linkvault.profiles
  FOR EACH ROW EXECUTE FUNCTION linkvault.update_updated_at();

CREATE TRIGGER set_updated_at_collections
  BEFORE UPDATE ON linkvault.collections
  FOR EACH ROW EXECUTE FUNCTION linkvault.update_updated_at();

CREATE TRIGGER set_updated_at_links
  BEFORE UPDATE ON linkvault.links
  FOR EACH ROW EXECUTE FUNCTION linkvault.update_updated_at();

-- ============================================
-- 5. FULL-TEXT SEARCH FUNCTION
-- ============================================

-- Search links by query string
CREATE OR REPLACE FUNCTION linkvault.search_links(search_query TEXT, search_user_id UUID)
RETURNS SETOF linkvault.links AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM linkvault.links
  WHERE user_id = search_user_id
    AND fts @@ plainto_tsquery('english', search_query)
  ORDER BY ts_rank(fts, plainto_tsquery('english', search_query)) DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 6. GENERATE SLUG FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION linkvault.generate_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_public = true AND NEW.slug IS NULL THEN
    NEW.slug = encode(gen_random_bytes(6), 'hex');
  ELSIF NEW.is_public = false THEN
    NEW.slug = NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_collection_slug
  BEFORE INSERT OR UPDATE OF is_public ON linkvault.collections
  FOR EACH ROW EXECUTE FUNCTION linkvault.generate_slug();
