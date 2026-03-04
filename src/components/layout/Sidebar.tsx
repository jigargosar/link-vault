import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/links', label: 'Links' },
    { to: '/settings', label: 'Settings' },
]

export default function Sidebar() {
    const { signOut } = useAuth()

    return (
        <aside className="flex h-screen w-60 flex-col bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700">
            <div className="p-6">
                <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">LinkVault</h1>
            </div>

            <nav className="flex-1 space-y-1 px-3">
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
