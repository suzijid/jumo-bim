// Outils communs aux fonctions Vercel de Jumo : base Neon et session par mot de passe.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { neon } from '@neondatabase/serverless'

export function base() {
  const url = process.env.DATABASE_URL ?? process.env.JUMO_DATABASE_URL
  if (!url) throw new Error('DATABASE_URL manquante')
  return neon(url)
}

const COOKIE = 'jumo_session'

function jeton(): string {
  const secret = process.env.JUMO_MOT_DE_PASSE
  if (!secret) throw new Error('JUMO_MOT_DE_PASSE manquant')
  return createHmac('sha256', secret).update('jumo-session-v1').digest('hex')
}

export function motDePasseJuste(saisi: unknown): boolean {
  const attendu = process.env.JUMO_MOT_DE_PASSE
  if (!attendu || typeof saisi !== 'string') return false
  const a = Buffer.from(createHmac('sha256', 'comparaison').update(saisi).digest('hex'))
  const b = Buffer.from(createHmac('sha256', 'comparaison').update(attendu).digest('hex'))
  return timingSafeEqual(a, b)
}

export function cookieSession(): string {
  return `${COOKIE}=${jeton()}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`
}

export function connecte(cookie: string | undefined): boolean {
  if (!process.env.JUMO_MOT_DE_PASSE) return false
  const v = (cookie ?? '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1)
  if (!v) return false
  const a = Buffer.from(v)
  const b = Buffer.from(jeton())
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Crée ou met à niveau la table des modèles (un modèle neuf n'a pas encore d'instantané). */
export async function preparerTable(sql: ReturnType<typeof base>): Promise<void> {
  await sql`CREATE TABLE IF NOT EXISTS jumo_modeles (id TEXT PRIMARY KEY, nom TEXT NOT NULL, instantane JSONB, maj TIMESTAMPTZ NOT NULL DEFAULT now())`
  await sql`ALTER TABLE jumo_modeles ALTER COLUMN instantane DROP NOT NULL`
  await sql`ALTER TABLE jumo_modeles ADD COLUMN IF NOT EXISTS depart TEXT NOT NULL DEFAULT 'exemple'`
}
