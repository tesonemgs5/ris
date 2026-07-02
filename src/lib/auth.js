// src/lib/auth.js — Supabase Auth + gestione chiave AES su DB

import { createClient } from '@supabase/supabase-js'
import { deriveKey, encryptData, decryptData } from './crypto'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

// Chiave AES in memoria — mai salvata su disco
let _aesKey = null

export function getAesKey() { return _aesKey }

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error

  const userId = data.user.id
  // Salt = userId — non cambia mai anche se cambia la password
  const tempKey = await deriveKey(password, userId)

  // Recupera chiave cifrata dal DB
  const { data: row } = await supabase
    .from('agent_keys')
    .select('encrypted_key')
    .eq('user_id', userId)
    .single()

  if (row) {
    // Decifra la chiave master con la chiave derivata dalla password
    try {
      const masterKeyRaw = await decryptData(row.encrypted_key, tempKey)
      _aesKey = await crypto.subtle.importKey(
        'raw',
        Uint8Array.from(masterKeyRaw),
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      )
    } catch {
      throw new Error('Chiave non valida — password errata o dati corrotti')
    }
  } else {
    // Prima volta: genera chiave master casuale e salvala cifrata
    const masterKeyRaw = crypto.getRandomValues(new Uint8Array(32))
    _aesKey = await crypto.subtle.importKey(
      'raw', masterKeyRaw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    )
    const encrypted = await encryptData(Array.from(masterKeyRaw), tempKey)
    await supabase.from('agent_keys').insert({ user_id: userId, encrypted_key: encrypted })
  }

  return data.user
}

export async function signup(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error

  // Se la conferma email è disattivata, Supabase restituisce già una sessione attiva
  if (!data.session) return { user: data.user, needsConfirmation: true }

  const userId = data.user.id
  const tempKey = await deriveKey(password, userId)

  const masterKeyRaw = crypto.getRandomValues(new Uint8Array(32))
  _aesKey = await crypto.subtle.importKey(
    'raw', masterKeyRaw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  )
  const encrypted = await encryptData(Array.from(masterKeyRaw), tempKey)
  await supabase.from('agent_keys').insert({ user_id: userId, encrypted_key: encrypted })

  return { user: data.user, needsConfirmation: false }
}

export async function logout() {
  _aesKey = null
  await supabase.auth.signOut()
}

export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

export { supabase }
