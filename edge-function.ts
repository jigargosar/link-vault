// @ts-nocheck
// supabase/functions/fetch-metadata/index.ts
// LinkVault — Edge Function for URL Metadata Extraction
//
// DEPLOY: supabase functions deploy fetch-metadata
// TEST:   supabase functions serve fetch-metadata
//
// This is a Deno-based Supabase Edge Function.
// It fetches a URL and extracts: title, description, og:image, favicon, domain, suggested tags.

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    if (!url) {
      return new Response(
        JSON.stringify({ error: "URL is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch the page
    const response = await fetch(url, {
      headers: {
        "User-Agent": "LinkVault Bot/1.0 (metadata fetcher)",
      },
      redirect: "follow",
    });

    const html = await response.text();
    const parsedUrl = new URL(url);
    const domain = parsedUrl.hostname.replace("www.", "");

    // Extract metadata using regex
    const title = extractMeta(html, /<title[^>]*>(.*?)<\/title>/is) || domain;
    const description =
      extractMeta(html, /<meta[^>]*name=["']description["'][^>]*content=["'](.*?)["']/is) ||
      extractMeta(html, /<meta[^>]*property=["']og:description["'][^>]*content=["'](.*?)["']/is) ||
      "";
    const ogImage =
      extractMeta(html, /<meta[^>]*property=["']og:image["'][^>]*content=["'](.*?)["']/is) ||
      "";
    const favicon = extractFavicon(html, parsedUrl.origin);

    // Suggest tags based on domain and content
    const suggestedTags = suggestTags(domain, title, description);

    return new Response(
      JSON.stringify({
        title: title.trim().substring(0, 200),
        description: description.trim().substring(0, 500),
        og_image: ogImage,
        favicon,
        domain,
        suggested_tags: suggestedTags,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Failed to fetch metadata", details: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function extractMeta(html: string, regex: RegExp): string | null {
  const match = html.match(regex);
  return match ? match[1] : null;
}

function extractFavicon(html: string, origin: string): string {
  // Try to find favicon in HTML
  const faviconMatch = html.match(
    /<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*href=["'](.*?)["']/is
  );
  if (faviconMatch) {
    const href = faviconMatch[1];
    if (href.startsWith("http")) return href;
    if (href.startsWith("//")) return "https:" + href;
    return origin + (href.startsWith("/") ? href : "/" + href);
  }
  // Fallback to /favicon.ico
  return origin + "/favicon.ico";
}

function suggestTags(domain: string, title: string, description: string): string[] {
  const tags: Set<string> = new Set();
  const text = `${domain} ${title} ${description}`.toLowerCase();

  // Domain-based tags
  const domainTags: Record<string, string> = {
    "github.com": "dev",
    "stackoverflow.com": "dev",
    "medium.com": "article",
    "dev.to": "dev",
    "youtube.com": "video",
    "twitter.com": "social",
    "x.com": "social",
    "reddit.com": "social",
    "arxiv.org": "research",
    "news.ycombinator.com": "tech",
    "figma.com": "design",
    "dribbble.com": "design",
    "npmjs.com": "dev",
    "docs.google.com": "docs",
    "notion.so": "docs",
  };

  if (domainTags[domain]) {
    tags.add(domainTags[domain]);
  }

  // Keyword-based tags
  const keywordTags: Record<string, string[]> = {
    "javascript": ["javascript"],
    "typescript": ["typescript"],
    "react": ["react"],
    "python": ["python"],
    "api": ["api"],
    "tutorial": ["tutorial"],
    "guide": ["guide"],
    "machine learning": ["ml"],
    "artificial intelligence": ["ai"],
    "design": ["design"],
    "css": ["css"],
    "database": ["database"],
    "startup": ["startup"],
    "product": ["product"],
    "security": ["security"],
    "devops": ["devops"],
    "docker": ["devops"],
    "kubernetes": ["devops"],
    "cloud": ["cloud"],
  };

  for (const [keyword, keyTags] of Object.entries(keywordTags)) {
    if (text.includes(keyword)) {
      keyTags.forEach((t) => tags.add(t));
    }
  }

  return Array.from(tags).slice(0, 3);
}
