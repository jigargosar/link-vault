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

        // Fetch page and extract title
        const response = await fetch(url, {
            headers: { "User-Agent": "LinkVault Bot/1.0" },
            redirect: "follow",
        })
        const html = await response.text()
        const domain = new URL(url).hostname.replace("www.", "")
        const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/is)
        const title = titleMatch ? titleMatch[1].trim().substring(0, 200) : domain

        // Insert into DB
        const { data, error } = await supabase
            .from("links")
            .insert({
                url,
                title,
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
