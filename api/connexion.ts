// POST { motDePasse } : ouvre une session de 30 jours si le mot de passe est juste.
import type { IncomingMessage, ServerResponse } from 'node:http'
import { cookieSession, motDePasseJuste } from './_commun'

export default async function connexion(req: IncomingMessage & { body?: unknown }, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') { res.statusCode = 405; return void res.end() }
  const corps = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as { motDePasse?: unknown } | undefined
  if (!motDePasseJuste(corps?.motDePasse)) { await new Promise((r) => setTimeout(r, 600)); res.statusCode = 401; return void res.end() }
  res.setHeader('set-cookie', cookieSession())
  res.statusCode = 204
  res.end()
}
