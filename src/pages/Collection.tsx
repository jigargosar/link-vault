import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useCollections, type Collection as CollectionType } from '../hooks/useCollections'
import LinkCard from '../components/links/LinkCard'
import type { Link } from '../hooks/useLinks'

export default function Collection() {
    const { id } = useParams<{ id: string }>()
    const { collections, updateCollection, deleteCollection } = useCollections()
    const [links, setLinks] = useState<Link[]>([])
    const [loading, setLoading] = useState(true)

    const collection = collections.find((c) => c.id === id)

    const fetchLinks = useCallback(async () => {
        if (!id) return
        setLoading(true)
        const { data } = await supabase
            .from('links')
            .select('*')
            .eq('collection_id', id)
            .order('created_at', { ascending: false })
        setLinks((data as Link[]) ?? [])
        setLoading(false)
    }, [id])

    useEffect(() => {
        fetchLinks()
    }, [fetchLinks])

    async function handleDelete(linkId: string) {
        await supabase.from('links').delete().eq('id', linkId)
        setLinks((prev) => prev.filter((l) => l.id !== linkId))
    }

    async function handleToggleFavorite(linkId: string, current: boolean) {
        const { data } = await supabase
            .from('links')
            .update({ is_favorite: !current })
            .eq('id', linkId)
            .select()
            .single()
        if (data) setLinks((prev) => prev.map((l) => (l.id === linkId ? (data as Link) : l)))
    }

    async function handleTogglePublic() {
        if (!collection) return
        await updateCollection(collection.id, { is_public: !collection.is_public })
    }

    if (!collection) {
        return <p className="text-slate-500 dark:text-slate-400">Collection not found.</p>
    }

    return (
        <div>
            <div className="flex items-center justify-between pb-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{collection.name}</h1>
                    {collection.description && (
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{collection.description}</p>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleTogglePublic}
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                            collection.is_public
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                        }`}
                    >
                        {collection.is_public ? 'Public' : 'Private'}
                    </button>
                    {collection.is_public && collection.slug && (
                        <span className="text-xs font-mono text-slate-400">/share/{collection.slug}</span>
                    )}
                </div>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-32 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
                    ))}
                </div>
            ) : links.length === 0 ? (
                <p className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">No links in this collection.</p>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {links.map((link) => (
                        <LinkCard
                            key={link.id}
                            link={link}
                            onDelete={handleDelete}
                            onToggleFavorite={handleToggleFavorite}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
