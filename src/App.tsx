import { lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import AppLayout from './components/layout/AppLayout'

const Auth = lazy(() => import('./pages/Auth'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Links = lazy(() => import('./pages/Links'))
const Collection = lazy(() => import('./pages/Collection'))
const PublicCollection = lazy(() => import('./pages/PublicCollection'))
const Settings = lazy(() => import('./pages/Settings'))

function ProtectedRoute({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth()
    if (loading) return null
    if (!user) return <Navigate to="/auth" replace />
    return <>{children}</>
}

function AuthRedirect({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth()
    if (loading) return null
    if (user) return <Navigate to="/dashboard" replace />
    return <>{children}</>
}

export default function App() {
    return (
        <Suspense>
            <Routes>
                <Route path="/auth" element={<AuthRedirect><Auth /></AuthRedirect>} />
                <Route path="/share/:slug" element={<PublicCollection />} />
                <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/links" element={<Links />} />
                    <Route path="/collection/:id" element={<Collection />} />
                    <Route path="/settings" element={<Settings />} />
                </Route>
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </Suspense>
    )
}
