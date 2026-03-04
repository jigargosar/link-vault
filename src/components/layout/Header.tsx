import { useContext } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { ThemeContext } from '../../context/ThemeContext'
import { useSearch } from '../../hooks/useSearch'
import { useNavigate } from 'react-router-dom'

export default function Header() {
    const { user } = useAuth()
    const { theme, toggleTheme } = useContext(ThemeContext)!
    const { query, search } = useSearch()
    const navigate = useNavigate()

    function handleSearch(value: string) {
        search(value)
        if (value.trim()) {
            navigate('/links')
        }
    }

    return (
        <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-6 py-3">
            <input
                type="text"
                placeholder="Search links..."
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-72 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-3 py-1.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <div className="flex items-center gap-4">
                <button
                    onClick={toggleTheme}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                    {theme === 'light' ? 'Dark' : 'Light'}
                </button>
                <span className="text-sm text-slate-600 dark:text-slate-300">{user?.email}</span>
            </div>
        </header>
    )
}
