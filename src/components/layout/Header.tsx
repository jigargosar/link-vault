import { useContext } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { ThemeContext } from '../../context/ThemeContext'

export default function Header() {
    const { user } = useAuth()
    const { theme, toggleTheme } = useContext(ThemeContext)!

    return (
        <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-6 py-3">
            <div />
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
