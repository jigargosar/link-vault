import { lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'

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
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/links" element={<ProtectedRoute><Links /></ProtectedRoute>} />
                <Route path="/collection/:id" element={<ProtectedRoute><Collection /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </Suspense>
    )
}
