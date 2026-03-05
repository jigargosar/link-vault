import { createClient } from "npm:@supabase/supabase-js@2"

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

        // Fetch page and extract metadata
        const response = await fetch(url, {
            headers: { "User-Agent": "LinkVault Bot/1.0" },
            redirect: "follow",
        })
        const html = await response.text()
        const parsedUrl = new URL(url)
        const domain = parsedUrl.hostname.replace("www.", "")

        const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/is)
        const title = titleMatch ? titleMatch[1].trim().substring(0, 200) : domain

        const description =
            extractMeta(html, /<meta[^>]*name=["']description["'][^>]*content=["'](.*?)["']/is) ||
            extractMeta(html, /<meta[^>]*property=["']og:description["'][^>]*content=["'](.*?)["']/is) ||
            null

        const og_image =
            extractMeta(html, /<meta[^>]*property=["']og:image["'][^>]*content=["'](.*?)["']/is) ||
            null

        const faviconMatch = html.match(/<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*href=["'](.*?)["']/is)
        let favicon: string | null = null
        if (faviconMatch) {
            const href = faviconMatch[1]
            if (href.startsWith("http")) favicon = href
            else if (href.startsWith("//")) favicon = "https:" + href
            else favicon = parsedUrl.origin + (href.startsWith("/") ? href : "/" + href)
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

function extractMeta(html: string, regex: RegExp): string | null {
    const match = html.match(regex)
    return match ? match[1] : null
}
