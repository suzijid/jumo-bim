// GET ?id= : le modèle enregistré dans Neon, ou l'appartement d'exemple au premier lancement.
// POST ?id= { instantane } : enregistre le modèle (tête, historique et variantes).
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { base, connecte, preparerTable } from './_commun'

const NOMS: Record<string, string> = { 'appartement-exemple': "Appartement d'exemple" }

function envoyer(res: ServerResponse, status: number, corps?: unknown): void {
  res.statusCode = status
  if (corps === undefined) return void res.end()
  res.setHeader('content-type', 'application/json')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(corps))
}

export default async function modele(req: IncomingMessage & { body?: unknown; query?: Record<string, string | string[]> }, res: ServerResponse): Promise<void> {
  if (!connecte(req.headers.cookie)) return envoyer(res, 401, { erreur: 'Connectez-vous.' })
  const brut = req.query?.id
  const id = (Array.isArray(brut) ? brut[0] : brut) ?? 'appartement-exemple'
  if (!/^[a-z0-9-]{1,80}$/.test(id)) return envoyer(res, 400, { erreur: 'Identifiant de modèle invalide.' })
  const sql = base()
  await preparerTable(sql)
  if (req.method === 'GET') {
    const lignes = await sql`SELECT nom, instantane, depart FROM jumo_modeles WHERE id = ${id}` as { nom: string; instantane: unknown; depart: string }[]
    const ligne = lignes[0]
    if (ligne?.instantane) return envoyer(res, 200, { id, nom: ligne.nom, instantane: ligne.instantane })
    if (!ligne && id !== 'appartement-exemple') return envoyer(res, 404, { erreur: 'Modèle introuvable.' })
    // Premier lancement : le modèle part du modèle vide ou de l'appartement d'exemple.
    const vide = ligne?.depart === 'vide'
    const fichier = path.join(process.cwd(), vide ? 'jumo/modele-vide.model.json' : 'jumo/appartement-exemple.model.json')
    const depart = JSON.parse(await readFile(fichier, 'utf8')) as Record<string, unknown>
    return envoyer(res, 200, { id, nom: ligne?.nom ?? NOMS[id], modele: { ...depart, modelId: id } })
  }
  if (req.method === 'POST') {
    const corps = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as { instantane?: { main?: { head?: { modelId?: unknown } } } } | undefined
    const instantane = corps?.instantane
    if (!instantane?.main?.head || instantane.main.head.modelId !== id) return envoyer(res, 400, { erreur: 'Enregistrement incomplet.' })
    const nom = NOMS[id] ?? id
    await sql`INSERT INTO jumo_modeles (id, nom, instantane, maj) VALUES (${id}, ${nom}, ${JSON.stringify(instantane)}::jsonb, now())
      ON CONFLICT (id) DO UPDATE SET instantane = EXCLUDED.instantane, maj = now()`
    return envoyer(res, 204)
  }
  envoyer(res, 405)
}
