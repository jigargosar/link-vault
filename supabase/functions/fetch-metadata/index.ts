import { createClient } from "npm:@supabase/supabase-js@2"
import { DOMParser } from "https://deno.land/x/deno_dom@v0.1.43/deno-dom-wasm.ts"

Deno.serve(async (req) => {
    try {
        const { url, collection_id } = await req.json()

        if (!url) {
            return new Response(
                JSON.stringify({ error: "URL is required" }),
                { status: 400, headers: { "Content-Type": "application/json" } },
            )
        }

        // Auth context from caller
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_ANON_KEY")!,
            { global: { headers: { Authorization: req.headers.get("Authorization")! } }, db: { schema: "linkvault" } },
        )

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return new Response(
                JSON.stringify({ error: "Not authenticated" }),
                { status: 401, headers: { "Content-Type": "application/json" } },
            )
        }

        // Fetch page and parse DOM
        const response = await fetch(url, {
            headers: { "User-Agent": "LinkVault Bot/1.0" },
            redirect: "follow",
        })
        const html = await response.text()
        const doc = new DOMParser().parseFromString(html, "text/html")
        const parsedUrl = new URL(url)
        const domain = parsedUrl.hostname.replace("www.", "")

        const title = doc?.querySelector("title")?.textContent?.trim().substring(0, 200) || domain

        const description =
            doc?.querySelector('meta[name="description"]')?.getAttribute("content") ||
            doc?.querySelector('meta[property="og:description"]')?.getAttribute("content") ||
            null

        const og_image =
            doc?.querySelector('meta[property="og:image"]')?.getAttribute("content") ||
            null

        const faviconEl =
            doc?.querySelector('link[rel="alternate icon"]') ||
            doc?.querySelector('link[rel="shortcut icon"]') ||
            doc?.querySelector('link[rel="icon"]')
        let favicon: string | null = null
        const faviconHref = faviconEl?.getAttribute("href")
        if (faviconHref) {
            if (faviconHref.startsWith("http")) favicon = faviconHref
            else if (faviconHref.startsWith("//")) favicon = "https:" + faviconHref
            else favicon = parsedUrl.origin + (faviconHref.startsWith("/") ? faviconHref : "/" + faviconHref)
        } else {
            favicon = parsedUrl.origin + "/favicon.ico"
        }

        // Insert into DB
        const { data, error } = await supabase
            .from("links")
            .insert({
                url,
                title,
                description: description?.substring(0, 500) || null,
                og_image,
                favicon,
                domain,
                collection_id: collection_id || null,
                user_id: user.id,
            })
            .select()
            .single()

        if (error) {
            return new Response(
                JSON.stringify({ error: error.message }),
                { status: 400, headers: { "Content-Type": "application/json" } },
            )
        }

        return new Response(
            JSON.stringify(data),
            { headers: { "Content-Type": "application/json" } },
        )
    } catch (error) {
        return new Response(
            JSON.stringify({ error: "Failed to fetch metadata", details: error.message }),
            { status: 500, headers: { "Content-Type": "application/json" } },
        )
    }
})
