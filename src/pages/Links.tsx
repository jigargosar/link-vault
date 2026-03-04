import { useState } from 'react'
import { useLinks } from '../hooks/useLinks'
import { useCollections } from '../hooks/useCollections'
import LinkCard from '../components/links/LinkCard'
import AddLinkModal from '../components/links/AddLinkModal'

export default function Links() {
    const { links, loading, addLink, updateLink, deleteLink } = useLinks()
    const { collections } = useCollections()
    const [showAdd, setShowAdd] = useState(false)
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

    async function handleSave(data: { url: string; title: string; description: string; collection_id: string | undefined }) {
        const domain = new URL(data.url).hostname.replace('www.', '')
        await addLink({ ...data, domain })
    }

    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
                ))}
            </div>
        )
    }

    return (
        <div>
            <div className="flex items-center justify-between pb-6">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">All Links</h1>
                <div className="flex items-center gap-3">
                    <div className="flex rounded-lg border border-slate-200 dark:border-slate-600 overflow-hidden">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`px-3 py-1.5 text-xs font-medium ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
                        >
                            Grid
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`px-3 py-1.5 text-xs font-medium ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
                        >
                            List
                        </button>
                    </div>
                    <button
                        onClick={() => setShowAdd(true)}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        Add Link
                    </button>
                </div>
            </div>

            {links.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <p className="text-lg font-medium text-slate-900 dark:text-white">No links yet</p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Add your first link to get started.</p>
                    <button
                        onClick={() => setShowAdd(true)}
                        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        Add Link
                    </button>
                </div>
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {links.map((link) => (
                        <LinkCard
                            key={link.id}
                            link={link}
                            onDelete={deleteLink}
                            onToggleFavorite={(id, current) => updateLink(id, { is_favorite: !current })}
                        />
                    ))}
                </div>
            ) : (
                <div className="space-y-2">
                    {links.map((link) => (
                        <div
                            key={link.id}
                            className="flex items-center gap-4 rounded-lg bg-white dark:bg-slate-800 p-4 shadow-sm hover:shadow-md transition"
                        >
                            {link.favicon && <img src={link.favicon} alt="" className="h-5 w-5 shrink-0" />}
                            <div className="flex-1 min-w-0">
                                <a
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm font-medium text-slate-900 dark:text-white hover:text-indigo-600 truncate block"
                                >
                                    {link.title || link.url}
                                </a>
                                <span className="text-xs font-mono text-slate-400">{link.domain}</span>
                            </div>
                            <button
                                onClick={() => updateLink(link.id, { is_favorite: !link.is_favorite })}
                                className={`text-sm ${link.is_favorite ? 'text-amber-500' : 'text-slate-300'}`}
                            >
                                ★
                            </button>
                            <button
                                onClick={() => deleteLink(link.id)}
                                className="text-xs text-slate-400 hover:text-rose-500"
                            >
                                Delete
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {showAdd && (
                <AddLinkModal
                    collections={collections}
                    onSave={handleSave}
                    onClose={() => setShowAdd(false)}
                />
            )}
        </div>
    )
}
