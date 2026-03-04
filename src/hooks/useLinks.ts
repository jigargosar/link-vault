import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export type Link = {
    id: string
    user_id: string
    collection_id: string | null
    url: string
    title: string | null
    description: string | null
    og_image: string | null
    favicon: string | null
    domain: string | null
    is_favorite: boolean
    created_at: string
    updated_at: string
}

type NewLink = {
    url: string
    title?: string
    description?: string
    og_image?: string
    favicon?: string
    domain?: string
    collection_id?: string
}

export function useLinks() {
    const { user } = useAuth()
    const [links, setLinks] = useState<Link[]>([])
    const [loading, setLoading] = useState(true)

    const fetchLinks = useCallback(async () => {
        if (!user) return
        setLoading(true)
        const { data } = await supabase
            .from('links')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
        setLinks((data as Link[]) ?? [])
        setLoading(false)
    }, [user])

    useEffect(() => {
        fetchLinks()
    }, [fetchLinks])

    async function addLink(link: NewLink) {
        if (!user) return
        const { data, error } = await supabase
            .from('links')
            .insert({ ...link, user_id: user.id })
            .select()
            .single()
        if (error) throw error
        setLinks((prev) => [(data as Link), ...prev])
        return data as Link
    }

    async function updateLink(id: string, updates: Partial<NewLink & { is_favorite: boolean }>) {
        const { data, error } = await supabase.from('links').update(updates).eq('id', id).select().single()
        if (error) throw error
        setLinks((prev) => prev.map((l) => (l.id === id ? (data as Link) : l)))
        return data as Link
    }

    async function deleteLink(id: string) {
        const { error } = await supabase.from('links').delete().eq('id', id)
        if (error) throw error
        setLinks((prev) => prev.filter((l) => l.id !== id))
    }

    return { links, loading, fetchLinks, addLink, updateLink, deleteLink }
}
