// src/lib/storage.js — localStorage cifrato con AES-256

import { getAesKey } from './auth'
import { encryptData, decryptData } from './crypto'

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

const KEY = 'ris_rapporti'

async function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const key = getAesKey()
    if (!key) return []
    return await decryptData(raw, key)
  } catch { return [] }
}

async function save(data) {
  const key = getAesKey()
  if (!key) throw new Error('Nessuna chiave AES — utente non autenticato')
  const encrypted = await encryptData(data, key)
  localStorage.setItem(KEY, encrypted)
}

export async function getRapporti() {
  const data = (await load()).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  return { data, error: null }
}

export async function getRapporto(id) {
  const data = (await load()).find(r => r.id === id) || null
  return { data, error: null }
}

export async function createRapporto(fields) {
  const list = await load()
  const record = { ...fields, id: genId(), created_at: new Date().toISOString() }
  list.unshift(record)
  await save(list)
  return { data: record, error: null }
}

export async function updateRapporto(id, fields) {
  const list = await load()
  const idx = list.findIndex(r => r.id === id)
  if (idx === -1) return { data: null, error: 'not found' }
  list[idx] = { ...list[idx], ...fields, created_at: list[idx].created_at }
  await save(list)
  return { data: list[idx], error: null }
}

export async function deleteRapporto(id) {
  const list = await load()
  await save(list.filter(r => r.id !== id))
  return { error: null }
}

export async function exportBackup() {
  const list = await load()
  const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'RIS_backup_' + new Date().toISOString().slice(0, 10) + '.json'
  a.click()
  URL.revokeObjectURL(url)
}

export async function importBackup(file) {
  const text = await file.text()
  const imported = JSON.parse(text)
  if (!Array.isArray(imported)) throw new Error('File non valido')
  const existing = await load()
  const merged = [...imported]
  existing.forEach(r => { if (!merged.find(m => m.id === r.id)) merged.push(r) })
  await save(merged)
  return merged.length
}
