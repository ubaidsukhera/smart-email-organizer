import { Route, Routes } from 'react-router-dom'

import { Toast } from './components/Toast.jsx'
import { Connect } from './pages/Connect.jsx'
import { Dashboard } from './pages/Dashboard.jsx'
import { Detail } from './pages/Detail.jsx'
import { Landing } from './pages/Landing.jsx'
import { Profile } from './pages/Profile.jsx'
import { Settings } from './pages/Settings.jsx'
import { Stand } from './pages/Stand.jsx'
import { Sync } from './pages/Sync.jsx'
import { Tracker } from './pages/Tracker.jsx'

export function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/connect" element={<Connect />} />
        <Route path="/sync" element={<Sync />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/opportunity/:id" element={<Detail />} />
        <Route path="/stand" element={<Stand />} />
        <Route path="/tracker" element={<Tracker />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
      <Toast />
    </>
  )
}
