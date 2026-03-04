import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCollections } from '../../hooks/useCollections'
import { useState } from 'react'
import { LinkVaultIcon } from '../ui/LinkVaultIcon'

const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/links', label: 'All Links' },
    { to: '/settings', label: 'Settings' },
]

export default function Sidebar() {
    const { signOut } = useAuth()
    const { collections, addCollection } = useCollections()
    const [showNew, setShowNew] = useState(false)
    const [newName, setNewName] = useState('')

    async function handleCreateCollection(e: React.FormEvent) {
        e.preventDefault()
        if (!newName.trim()) return
        await addCollection(newName.trim())
        setNewName('')
        setShowNew(false)
    }

    return (
        <aside className="flex h-screen w-60 flex-col bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2.5 p-6">
                <LinkVaultIcon size="sm" />
                <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">LinkVault</h1>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            `block rounded-lg px-3 py-2 text-sm font-medium transition ${
                                isActive
                                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
                                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/50'
                            }`
                        }
                    >
                        {item.label}
                    </NavLink>
                ))}

                <div className="pt-4">
                    <div className="flex items-center justify-between px-3 pb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Collections</span>
                        <button
                            onClick={() => setShowNew(!showNew)}
                            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                            {showNew ? 'Cancel' : '+ New'}
                        </button>
                    </div>

                    {showNew && (
                        <form onSubmit={handleCreateCollection} className="px-3 pb-2">
                            <input
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="Collection name"
                                autoFocus
                                className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-2.5 py-1.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
                            />
                        </form>
                    )}

                    {collections.map((c) => (
                        <NavLink
                            key={c.id}
                            to={`/collection/${c.id}`}
                            className={({ isActive }) =>
                                `block rounded-lg px-3 py-2 text-sm font-medium transition ${
                                    isActive
                                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
                                        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/50'
                                }`
                            }
                        >
                            <span className="truncate">{c.name}</span>
                            <span className="ml-2 text-xs text-slate-400">{c.link_count}</span>
                        </NavLink>
                    ))}
                </div>
            </nav>

            <div className="p-3">
                <button
                    onClick={signOut}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/50"
                >
                    Sign Out
                </button>
            </div>
        </aside>
    )
}
