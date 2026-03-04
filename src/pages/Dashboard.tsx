import { useAuth } from '../hooks/useAuth'

export default function Dashboard() {
    const { user, signOut } = useAuth()

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-8">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-600 dark:text-slate-300">{user?.email}</span>
                    <button
                        onClick={signOut}
                        className="rounded-lg bg-slate-200 dark:bg-slate-700 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
            <p className="mt-4 text-slate-600 dark:text-slate-400">Welcome to LinkVault.</p>
        </div>
    )
}
