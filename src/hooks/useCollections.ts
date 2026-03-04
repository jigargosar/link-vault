import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export type Collection = {
    id: string
    user_id: string
    name: string
    description: string | null
    slug: string | null
    is_public: boolean
    link_count: number
    created_at: string
    updated_at: string
}

export function useCollections() {
    const { user } = useAuth()
    const [collections, setCollections] = useState<Collection[]>([])
    const [loading, setLoading] = useState(true)

    const fetchCollections = useCallback(async () => {
        if (!user) return
        setLoading(true)
        const { data } = await supabase
            .from('collections')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
        setCollections((data as Collection[]) ?? [])
        setLoading(false)
    }, [user])

    useEffect(() => {
        fetchCollections()
    }, [fetchCollections])

    async function addCollection(name: string, description?: string) {
        if (!user) return
        const { data, error } = await supabase
            .from('collections')
            .insert({ name, description, user_id: user.id })
            .select()
            .single()
        if (error) throw error
        setCollections((prev) => [(data as Collection), ...prev])
        return data as Collection
    }

    async function updateCollection(id: string, updates: { name?: string; description?: string; is_public?: boolean }) {
        const { data, error } = await supabase.from('collections').update(updates).eq('id', id).select().single()
        if (error) throw error
        setCollections((prev) => prev.map((c) => (c.id === id ? (data as Collection) : c)))
        return data as Collection
    }

    async function deleteCollection(id: string) {
        const { error } = await supabase.from('collections').delete().eq('id', id)
        if (error) throw error
        setCollections((prev) => prev.filter((c) => c.id !== id))
    }

    return { collections, loading, fetchCollections, addCollection, updateCollection, deleteCollection }
}
