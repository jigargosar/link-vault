import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Link } from '../hooks/useLinks'
import type { Collection } from '../hooks/useCollections'

export default function PublicCollection() {
    const { slug } = useParams<{ slug: string }>()
    const [collection, setCollection] = useState<Collection | null>(null)
    const [links, setLinks] = useState<Link[]>([])
    const [loading, setLoading] = useState(true)
    const [notFound, setNotFound] = useState(false)

    useEffect(() => {
        async function load() {
            const { data: col } = await supabase
                .from('collections')
                .select('*')
                .eq('slug', slug)
                .eq('is_public', true)
                .single()

            if (!col) {
                setNotFound(true)
                setLoading(false)
                return
            }

            setCollection(col as Collection)

            const { data: lnks } = await supabase
                .from('links')
                .select('*')
                .eq('collection_id', col.id)
                .order('created_at', { ascending: false })

            setLinks((lnks as Link[]) ?? [])
            setLoading(false)
        }
        load()
    }, [slug])

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-8">
                <div className="mx-auto max-w-4xl space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-32 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
                    ))}
                </div>
            </div>
        )
    }

    if (notFound) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
                <p className="text-lg text-slate-500 dark:text-slate-400">Collection not found.</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-8">
            <div className="mx-auto max-w-4xl">
                <div className="pb-8 text-center">
                    <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                        {collection?.name}
                    </h1>
                    {collection?.description && (
                        <p className="mt-2 text-slate-600 dark:text-slate-300">{collection.description}</p>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {links.map((link) => (
                        <div key={link.id} className="rounded-xl bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
                            {link.og_image && (
                                <img src={link.og_image} alt="" loading="lazy" className="h-36 w-full object-cover" />
                            )}
                            <div className="p-4 space-y-2">
                                <a
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm font-semibold text-slate-900 dark:text-white hover:text-indigo-600 line-clamp-2 block"
                                >
                                    {link.title || link.url}
                                </a>
                                {link.description && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{link.description}</p>
                                )}
                                <div className="flex items-center gap-1.5">
                                    {link.favicon && <img src={link.favicon} alt="" className="h-3.5 w-3.5" />}
                                    <span className="text-xs font-mono text-slate-400">{link.domain}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
