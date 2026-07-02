import { useState } from 'react'
import { login, signup } from '../lib/auth'

const C = { bg: '#1E3A5F', accent: '#2563EB', error: '#DC2626' }

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit() {
    if (!email || !password) { setError('Inserisci email e password'); return }
    setLoading(true); setError(''); setInfo('')
    try {
      if (mode === 'login') {
        const user = await login(email, password)
        onLogin(user)
      } else {
        const { user, needsConfirmation } = await signup(email, password)
        if (needsConfirmation) {
          setInfo('Registrazione completata. Controlla la tua email per confermare l\'account, poi accedi.')
          setMode('login')
        } else {
          onLogin(user)
        }
      }
    } catch (err) {
      setError(mode === 'login' ? 'Credenziali non valide' : (err.message || 'Errore durante la registrazione'))
    }
    setLoading(false)
  }

  function toggleMode() {
    setMode(m => m === 'login' ? 'signup' : 'login')
    setError(''); setInfo('')
  }

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex',
      flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24,
      fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div style={{ fontSize: 56, marginBottom: 12 }}>🚓</div>
      <div style={{ color: '#fff', fontWeight: 800, fontSize: 22, marginBottom: 4 }}>Polizia Locale Napoli</div>
      <div style={{ color: '#93C5FD', fontSize: 13, marginBottom: 40 }}>Rapporto Incidente Stradale</div>

      <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: '100%',
        maxWidth: 360, boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.bg, marginBottom: 20 }}>
          {mode === 'login' ? 'Accesso' : 'Registrazione'}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#64748B', display: 'block', marginBottom: 6 }}>EMAIL</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            placeholder="agente@polizialocale.napoli.it"
            style={{ width: '100%', border: '1.5px solid #CBD5E1', borderRadius: 8,
              padding: '12px 14px', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#64748B', display: 'block', marginBottom: 6 }}>PASSWORD</label>
          <div style={{ position: 'relative' }}>
            <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="********"
              style={{ width: '100%', border: '1.5px solid #CBD5E1', borderRadius: 8,
                padding: '12px 44px 12px 14px', fontSize: 14, boxSizing: 'border-box', outline: 'none' }} />
            <button type="button" onClick={() => setShowPassword(s => !s)}
              style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', fontSize: 12,
                fontWeight: 600, color: '#64748B', padding: 4 }}>
              {showPassword ? 'NASCONDI' : 'MOSTRA'}
            </button>
          </div>
        </div>

        {error && <div style={{ background: '#FEF2F2', color: C.error, borderRadius: 8,
          padding: '10px 14px', fontSize: 13, marginBottom: 16 }}>{error}</div>}

        {info && <div style={{ background: '#EFF6FF', color: C.accent, borderRadius: 8,
          padding: '10px 14px', fontSize: 13, marginBottom: 16 }}>{info}</div>}

        <button onClick={handleSubmit} disabled={loading}
          style={{ width: '100%', background: C.bg, color: '#fff', border: 'none',
            borderRadius: 10, padding: '14px', fontWeight: 700, fontSize: 15,
            cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.7 : 1 }}>
          {loading ? (mode === 'login' ? 'Accesso in corso...' : 'Registrazione in corso...') : (mode === 'login' ? 'Accedi' : 'Registrati')}
        </button>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button onClick={toggleMode} style={{ background: 'none', border: 'none',
            color: C.accent, fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}>
            {mode === 'login' ? 'Non hai un account? Registrati' : 'Hai già un account? Accedi'}
          </button>
        </div>
      </div>

      <div style={{ color: '#475569', fontSize: 12, marginTop: 32, textAlign: 'center' }}>
        Uso riservato al personale autorizzato<br />Polizia Locale — Comune di Napoli
      </div>
    </div>
  )
}
