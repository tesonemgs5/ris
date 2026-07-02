import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Rapporto from './pages/Rapporto'
import Anteprima from './pages/Anteprima'
import Login from './pages/Login'
import { getAesKey, getSession } from './lib/auth'

export default function App() {
  const [checking, setChecking] = useState(true)
  const [authed, setAuthed] = useState(false)

  useEffect(() => {
    // Alla ricarica pagina la chiave AES in memoria è persa (mai salvata su disco),
    // quindi anche con sessione Supabase attiva serve rifare login per riottenerla.
    getSession().then(session => {
      setAuthed(!!session && !!getAesKey())
      setChecking(false)
    })
  }, [])

  function handleLogin() {
    setAuthed(true)
  }

  if (checking) return null

  if (!authed) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/rapporto/:id" element={<Rapporto />} />
        <Route path="/rapporto/:id/anteprima" element={<Anteprima />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}
