// Essai local de la version navigateur : sert jumo/navigateur/sortie comme Vercel, avec une API /api/modele en mémoire.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const ICI = path.dirname(fileURLToPath(import.meta.url))
const SORTIE = path.join(ICI, 'sortie')
const EXEMPLE = path.resolve(ICI, '../appartement-exemple.model.json')
const AUTRES = ['manifold.wasm', 'web-ifc.wasm', 'web-ifc-mt.wasm', 'pdf.worker.min.mjs', 'pdf.worker.mjs']
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm', '.json': 'application/json', '.woff2': 'font/woff2' }
let enregistre = null; let envois = 0
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  if (url.pathname === '/api/modele') {
    if (req.method === 'POST') { let c = ''; for await (const b of req) c += b; enregistre = JSON.parse(c).instantane; envois++; res.writeHead(204); return res.end() }
    const modele = JSON.parse(await readFile(EXEMPLE, 'utf8'))
    res.writeHead(200, { 'content-type': 'application/json' })
    return res.end(JSON.stringify({ id: 'appartement-exemple', nom: "Appartement d'exemple", ...(enregistre ? { instantane: enregistre } : { modele: { ...modele, modelId: 'appartement-exemple' } }) }))
  }
  if (url.pathname === '/api/etat') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ envois, revision: enregistre?.main?.head?.revision ?? null, elements: enregistre ? Object.keys(enregistre.main.head.elements).length : null })) }
  let fichier = path.join(SORTIE, url.pathname)
  const base = path.posix.basename(url.pathname)
  if (AUTRES.includes(base)) fichier = path.join(SORTIE, base)
  if (url.pathname === '/' ) { res.writeHead(302, { location: '/m/appartement-exemple?view=plan' }); return res.end() }
  if (/^\/(m|mutinybim)\/[^/]+\/?$/.test(url.pathname)) fichier = path.join(SORTIE, 'index.html')
  try { const s = await stat(fichier); if (s.isDirectory()) throw 0; res.writeHead(200, { 'content-type': TYPES[path.extname(fichier)] ?? 'application/octet-stream' }); res.end(await readFile(fichier)) }
  catch { res.writeHead(404); res.end('absent') }
}).listen(3200, () => console.log('essai local sur http://127.0.0.1:3200'))
