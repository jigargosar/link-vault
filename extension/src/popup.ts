import { createClient } from '@supabase/supabase-js'

// Local dev — swap these for production
const SUPABASE_URL = 'http://127.0.0.1:54321'
const SUPABASE_ANON_KEY = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    db: { schema: 'linkvault' },
})

// DOM elements
const authView = document.getElementById('auth-view')!
const saveView = document.getElementById('save-view')!
const loadingView = document.getElementById('loading-view')!

const authForm = document.getElementById('auth-form') as HTMLFormElement
const authEmail = document.getElementById('auth-email') as HTMLInputElement
const authPassword = document.getElementById('auth-password') as HTMLInputElement
const authSubmit = document.getElementById('auth-submit') as HTMLButtonElement
const authError = document.getElementById('auth-error')!

const saveForm = document.getElementById('save-form') as HTMLFormElement
const linkUrl = document.getElementById('link-url') as HTMLInputElement
const linkTitle = document.getElementById('link-title') as HTMLInputElement
const linkCollection = document.getElementById('link-collection') as HTMLSelectElement
const saveSubmit = document.getElementById('save-submit') as HTMLButtonElement
const saveError = document.getElementById('save-error')!
const saveSuccess = document.getElementById('save-success')!

const signOutBtn = document.getElementById('sign-out')!

function showView(view: 'auth' | 'save' | 'loading') {
    authView.classList.toggle('hidden', view !== 'auth')
    saveView.classList.toggle('hidden', view !== 'save')
    loadingView.classList.toggle('hidden', view !== 'loading')
}

async function getCurrentTab(): Promise<{ url: string; title: string }> {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    return { url: tab?.url ?? '', title: tab?.title ?? '' }
}

async function loadCollections() {
    const { data } = await supabase
        .from('collections')
        .select('id, name')
        .order('name')

    linkCollection.innerHTML = '<option value="">No collection</option>'
    if (data) {
        for (const col of data) {
            const opt = document.createElement('option')
            opt.value = col.id
            opt.textContent = col.name
            linkCollection.appendChild(opt)
        }
    }
}

async function showSaveView() {
    showView('save')
    const tab = await getCurrentTab()
    linkUrl.value = tab.url
    linkTitle.value = tab.title
    await loadCollections()
}

async function init() {
    const { data: { session } } = await supabase.auth.getSession()
    if (session) {
        await showSaveView()
    } else {
        authEmail.value = 'test@test.com'
        authPassword.value = 'test123'
        showView('auth')
    }
}

// Auth
authForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    authError.classList.add('hidden')
    authSubmit.disabled = true
    authSubmit.textContent = 'Signing in...'

    const { error } = await supabase.auth.signInWithPassword({
        email: authEmail.value,
        password: authPassword.value,
    })

    if (error) {
        authError.textContent = error.message
        authError.classList.remove('hidden')
        authSubmit.disabled = false
        authSubmit.textContent = 'Sign In'
        return
    }

    await showSaveView()
})

// Save link
saveForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    saveError.classList.add('hidden')
    saveSuccess.classList.add('hidden')
    saveSubmit.disabled = true
    saveSubmit.textContent = 'Saving...'

    const url = linkUrl.value.trim()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        saveError.textContent = 'Not authenticated'
        saveError.classList.remove('hidden')
        saveSubmit.disabled = false
        saveSubmit.textContent = 'Save Link'
        return
    }

    const { data: metadata } = await supabase.functions.invoke('fetch-metadata', {
        body: { url },
    })

    const { error } = await supabase.from('links').insert({
        url,
        title: linkTitle.value.trim() || metadata?.title || url,
        domain: metadata?.domain || '',
        collection_id: linkCollection.value || null,
        user_id: user.id,
    })

    saveSubmit.disabled = false
    saveSubmit.textContent = 'Save Link'

    if (error) {
        saveError.textContent = error.message
        saveError.classList.remove('hidden')
        return
    }

    saveSuccess.classList.remove('hidden')
    setTimeout(() => window.close(), 800)
})

// Sign out
signOutBtn.addEventListener('click', async () => {
    await supabase.auth.signOut()
    showView('auth')
})

init()
