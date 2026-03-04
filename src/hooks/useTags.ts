import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export type Tag = {
    id: string
    user_id: string
    name: string
    created_at: string
}

export function useTags() {
    const { user } = useAuth()
    const [tags, setTags] = useState<Tag[]>([])
    const [loading, setLoading] = useState(true)

    const fetchTags = useCallback(async () => {
        if (!user) return
        setLoading(true)
        const { data } = await supabase
            .from('tags')
            .select('*')
            .eq('user_id', user.id)
            .order('name')
        setTags((data as Tag[]) ?? [])
        setLoading(false)
    }, [user])

    useEffect(() => {
        fetchTags()
    }, [fetchTags])

    async function addTag(name: string) {
        if (!user) return
        const { data, error } = await supabase
            .from('tags')
            .insert({ name, user_id: user.id })
            .select()
            .single()
        if (error) throw error
        setTags((prev) => [...prev, data as Tag].sort((a, b) => a.name < b.name ? -1 : 1))
        return data as Tag
    }

    async function deleteTag(id: string) {
        const { error } = await supabase.from('tags').delete().eq('id', id)
        if (error) throw error
        setTags((prev) => prev.filter((t) => t.id !== id))
    }

    async function getOrCreateTag(name: string): Promise<Tag> {
        const existing = tags.find((t) => t.name.toLowerCase() === name.toLowerCase())
        if (existing) return existing
        const created = await addTag(name)
        return created!
    }

    async function setLinkTags(linkId: string, tagIds: string[]) {
        await supabase.from('link_tags').delete().eq('link_id', linkId)
        if (tagIds.length > 0) {
            const rows = tagIds.map((tag_id) => ({ link_id: linkId, tag_id }))
            const { error } = await supabase.from('link_tags').insert(rows)
            if (error) throw error
        }
    }

    async function getLinkTags(linkId: string): Promise<Tag[]> {
        const { data } = await supabase
            .from('link_tags')
            .select('tag_id')
            .eq('link_id', linkId)
        if (!data) return []
        const tagIds = data.map((r: { tag_id: string }) => r.tag_id)
        return tags.filter((t) => tagIds.includes(t.id))
    }

    return { tags, loading, fetchTags, addTag, deleteTag, getOrCreateTag, setLinkTags, getLinkTags }
}
