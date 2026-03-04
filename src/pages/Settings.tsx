import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'

export default function Settings() {
    const { user } = useAuth()
    const [fullName, setFullName] = useState('')
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')

    async function handleSave(e: React.FormEvent) {
        e.preventDefault()
        setSaving(true)
        setMessage('')
        const { error } = await supabase
            .from('profiles')
            .update({ full_name: fullName })
            .eq('id', user!.id)
        setSaving(false)
        setMessage(error ? error.message : 'Saved!')
    }

    return (
        <div className="max-w-md">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white pb-6">Settings</h1>

            <div className="rounded-xl bg-white dark:bg-slate-800 p-6 shadow-sm space-y-4">
                <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
                    <p className="mt-1 text-sm text-slate-900 dark:text-white">{user?.email}</p>
                </div>

                <form onSubmit={handleSave} className="space-y-3">
                    <div>
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
                        />
                    </div>
                    {message && <p className={`text-sm ${message === 'Saved!' ? 'text-emerald-500' : 'text-rose-500'}`}>{message}</p>}
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {saving ? 'Saving...' : 'Save'}
                    </button>
                </form>
            </div>
        </div>
    )
}
