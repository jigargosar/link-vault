import type { Link } from '../../hooks/useLinks'

type LinkCardProps = {
    link: Link
    onDelete: (id: string) => void
    onToggleFavorite: (id: string, current: boolean) => void
}

export default function LinkCard({ link, onDelete, onToggleFavorite }: LinkCardProps) {
    return (
        <div className="group rounded-xl bg-white dark:bg-slate-800 shadow-sm hover:shadow-md transition overflow-hidden">
            {link.og_image && (
                <div className="h-36 w-full bg-slate-100 dark:bg-slate-700">
                    <img
                        src={link.og_image}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                </div>
            )}
            <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                    <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 line-clamp-2"
                    >
                        {link.title || link.url}
                    </a>
                    <button
                        onClick={() => onToggleFavorite(link.id, link.is_favorite)}
                        className={`shrink-0 text-sm ${link.is_favorite ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600'}`}
                    >
                        ★
                    </button>
                </div>

                {link.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{link.description}</p>
                )}

                <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5">
                        {link.favicon && <img src={link.favicon} alt="" className="h-3.5 w-3.5" />}
                        <span className="text-xs font-mono text-slate-400">{link.domain}</span>
                    </div>
                    <button
                        onClick={() => onDelete(link.id)}
                        className="text-xs text-slate-400 opacity-0 group-hover:opacity-100 hover:text-rose-500 transition"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    )
}
