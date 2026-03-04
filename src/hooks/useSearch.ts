import { useState, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import type { Link } from './useLinks'

const DEBOUNCE_MS = 300

export function useSearch() {
    const { user } = useAuth()
    const [results, setResults] = useState<Link[]>([])
    const [searching, setSearching] = useState(false)
    const [query, setQuery] = useState('')
    const timerRef = useRef<ReturnType<typeof setTimeout>>()

    const search = useCallback(
        (searchQuery: string) => {
            setQuery(searchQuery)

            if (timerRef.current) clearTimeout(timerRef.current)

            if (!searchQuery.trim()) {
                setResults([])
                setSearching(false)
                return
            }

            setSearching(true)
            timerRef.current = setTimeout(async () => {
                if (!user) return
                const { data } = await supabase.rpc('search_links', {
                    search_query: searchQuery,
                    search_user_id: user.id,
                })
                setResults((data as Link[]) ?? [])
                setSearching(false)
            }, DEBOUNCE_MS)
        },
        [user],
    )

    function clearSearch() {
        setQuery('')
        setResults([])
        setSearching(false)
    }

    return { query, results, searching, search, clearSearch }
}
