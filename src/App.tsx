import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { Home } from './pages/Home'
import { Practice } from './pages/Practice'
import { Theory } from './pages/Theory'
import { Analytics } from './pages/Analytics'
import { Settings } from './pages/Settings'
import { Draft } from './pages/Draft'
import { Auth } from './pages/Auth'
import { Profile } from './pages/Profile'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="theory" element={<Theory />} />
            <Route path="auth" element={<Auth />} />
            <Route path="settings" element={<Settings />} />
            <Route
              path="practice"
              element={
                <RequireAuth>
                  <Practice />
                </RequireAuth>
              }
            />
            <Route
              path="draft"
              element={
                <RequireAuth>
                  <Draft />
                </RequireAuth>
              }
            />
            <Route
              path="analytics"
              element={
                <RequireAuth>
                  <Analytics />
                </RequireAuth>
              }
            />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
