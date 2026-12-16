// GET : la liste des modèles. POST { nom, depart: 'vide' | 'exemple' } : crée un modèle et renvoie son identifiant.
import type { IncomingMessage, ServerResponse } from 'node:http'
import { base, connecte, preparerTable } from './_commun'

function envoyer(res: ServerResponse, status: number, corps?: unknown): void {
  res.statusCode = status
  if (corps === undefined) return void res.end()
  res.setHeader('content-type', 'application/json')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(corps))
}

function identifiant(nom: string): string {
  const base = nom.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
  return base || 'modele'
}

export default async function modeles(req: IncomingMessage & { body?: unknown }, res: ServerResponse): Promise<void> {
  if (!connecte(req.headers.cookie)) return envoyer(res, 401, { erreur: 'Connectez-vous.' })
  const sql = base()
  await preparerTable(sql)
  if (req.method === 'GET') {
    const lignes = await sql`SELECT id, nom, maj FROM jumo_modeles ORDER BY maj DESC` as { id: string; nom: string; maj: string }[]
    const liste = lignes.some((l) => l.id === 'appartement-exemple') ? lignes : [...lignes, { id: 'appartement-exemple', nom: "Appartement d'exemple", maj: null }]
    return envoyer(res, 200, { modeles: liste })
  }
  if (req.method === 'POST') {
    const corps = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as { nom?: unknown; depart?: unknown } | undefined
    const nom = typeof corps?.nom === 'string' ? corps.nom.trim().slice(0, 80) : ''
    if (!nom) return envoyer(res, 400, { erreur: 'Donnez un nom au modèle.' })
    const depart = corps?.depart === 'exemple' ? 'exemple' : 'vide'
    let id = identifiant(nom)
    const pris = await sql`SELECT id FROM jumo_modeles WHERE id LIKE ${id + '%'}` as { id: string }[]
    const ids = new Set([...pris.map((p) => p.id), 'appartement-exemple'])
    if (ids.has(id)) { let n = 2; while (ids.has(`${id}-${n}`)) n++; id = `${id}-${n}` }
    await sql`INSERT INTO jumo_modeles (id, nom, instantane, depart, maj) VALUES (${id}, ${nom}, NULL, ${depart}, now())`
    return envoyer(res, 201, { id })
  }
  envoyer(res, 405)
}
