import { useLinks } from '../hooks/useLinks'
import { useCollections } from '../hooks/useCollections'
import { useTags } from '../hooks/useTags'
import LinkCard from '../components/links/LinkCard'

export default function Dashboard() {
    const { links, updateLink, deleteLink } = useLinks()
    const { collections } = useCollections()
    const { tags } = useTags()

    const recentLinks = links.slice(0, 6)

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>

            <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl bg-white dark:bg-slate-800 p-5 shadow-sm">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Total Links</p>
                    <p className="mt-1 text-3xl font-semibold text-slate-900 dark:text-white">{links.length}</p>
                </div>
                <div className="rounded-xl bg-white dark:bg-slate-800 p-5 shadow-sm">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Collections</p>
                    <p className="mt-1 text-3xl font-semibold text-slate-900 dark:text-white">{collections.length}</p>
                </div>
                <div className="rounded-xl bg-white dark:bg-slate-800 p-5 shadow-sm">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Tags</p>
                    <p className="mt-1 text-3xl font-semibold text-slate-900 dark:text-white">{tags.length}</p>
                </div>
            </div>

            <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white pb-4">Recent Links</h2>
                {recentLinks.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">No links saved yet.</p>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {recentLinks.map((link) => (
                            <LinkCard
                                key={link.id}
                                link={link}
                                onDelete={deleteLink}
                                onToggleFavorite={(id, current) => updateLink(id, { is_favorite: !current })}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
