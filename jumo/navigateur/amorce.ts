// Jumo dans le navigateur : le moteur de synchronisation de MutinyBIM tourne dans la page,
// l'éditeur lui parle par une connexion simulée, et le modèle est enregistré dans Neon par /api/modele.
// Pas de serveur permanent : Vercel sert les fichiers et deux fonctions (ouvrir, enregistrer).
import { InMemoryBranchHost, kernelScheduleEvaluator, type InMemoryHostSnapshot, type SyncHub } from '@permitzip/bim-sync'
import { parseBranchModelId, type ModelState } from '@permitzip/bim-kernel'

interface Charge {
  readonly id: string
  readonly nom: string
  readonly modele?: ModelState
  readonly instantane?: InMemoryHostSnapshot
}

const lien = new URL(location.href)

function message(texte: string): void {
  const app = document.getElementById('app')
  if (app) app.innerHTML = `<p role="alert" style="font:15px system-ui,sans-serif;padding:24px;color:#5d6670;max-width:40rem">${texte}</p>`
}

async function charger(id: string): Promise<Charge> {
  const r = await fetch(`/api/modele?id=${encodeURIComponent(id)}`, { credentials: 'same-origin' })
  if (r.status === 401) {
    location.href = `/connexion.html?retour=${encodeURIComponent(location.pathname + location.search)}`
    throw new Error('connexion demandée')
  }
  if (!r.ok) throw new Error(`Le modèle n'a pas pu être ouvert (le serveur a répondu ${r.status}).`)
  return (await r.json()) as Charge
}

// --- Enregistrement : quelques secondes après chaque modification, et en quittant la page.
let hote: InMemoryBranchHost | null = null
let minuterie: ReturnType<typeof setTimeout> | null = null
let enCours: Promise<void> = Promise.resolve()
let etat: 'enregistré' | 'en attente' | 'erreur' = 'enregistré'

async function enregistrer(id: string): Promise<void> {
  if (!hote) return
  const instantane = await hote.snapshot()
  const corps = JSON.stringify({ id, instantane })
  const r = await fetch(`/api/modele?id=${encodeURIComponent(id)}`, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: corps, keepalive: corps.length < 60_000 })
  etat = r.ok ? 'enregistré' : 'erreur'
  if (!r.ok) console.error('[jumo] enregistrement refusé', r.status)
}

function planifier(id: string): void {
  etat = 'en attente'
  if (minuterie) clearTimeout(minuterie)
  minuterie = setTimeout(() => { enCours = enCours.then(() => enregistrer(id)).catch((e) => { etat = 'erreur'; console.error('[jumo] enregistrement', e) }) }, 2500)
}

// --- Connexion simulée : l'éditeur ouvre un WebSocket vers /sync, on le relie au moteur de la page.
function installerSocketLocal(hubPour: (modelId: string | null) => Promise<SyncHub | null>): void {
  const Natif = window.WebSocket
  class SocketLocal extends EventTarget {
    static readonly CONNECTING = 0
    static readonly OPEN = 1
    static readonly CLOSING = 2
    static readonly CLOSED = 3
    readonly CONNECTING = 0
    readonly OPEN = 1
    readonly CLOSING = 2
    readonly CLOSED = 3
    readyState = 0
    readonly url: string
    readonly protocol = ''
    readonly extensions = ''
    readonly bufferedAmount = 0
    binaryType: BinaryType = 'blob'
    onopen: ((ev: Event) => void) | null = null
    onmessage: ((ev: MessageEvent) => void) | null = null
    onclose: ((ev: CloseEvent) => void) | null = null
    onerror: ((ev: Event) => void) | null = null
    private file: Promise<void> = Promise.resolve()
    private rejoint: SyncHub | null = null
    private readonly conn = { id: crypto.randomUUID(), send: (data: string) => setTimeout(() => this.emettre('message', new MessageEvent('message', { data })), 0) }

    constructor(url: string | URL) {
      super()
      this.url = String(url)
      setTimeout(() => { this.readyState = 1; this.emettre('open', new Event('open')) }, 0)
    }

    private emettre(type: 'open' | 'message' | 'close' | 'error', ev: Event): void {
      if (type === 'message' && this.readyState !== 1) return
      this.dispatchEvent(ev)
      const h = this[`on${type}` as const] as ((e: Event) => void) | null
      if (h) h.call(this, ev)
    }

    send(data: string): void {
      if (this.readyState !== 1) return
      const raw = String(data)
      this.file = this.file.then(async () => {
        if (!this.rejoint) {
          let modelId: string | null = null
          if (raw.startsWith('{"type":"hello"')) {
            const p = JSON.parse(raw) as { modelId?: unknown }
            modelId = typeof p.modelId === 'string' ? p.modelId : null
          }
          const cible = await hubPour(modelId)
          if (!cible) { this.conn.send(JSON.stringify({ type: 'denied', reason: 'Cette variante n\'existe pas dans cette version de Jumo. Revenez au modèle principal.' })); return }
          this.rejoint = cible
          cible.join(this.conn)
        }
        await this.rejoint.handle(this.conn, raw)
      }).catch((e: unknown) => console.error('[jumo] message', e))
    }

    close(code = 1000, reason = ''): void {
      if (this.readyState >= 2) return
      this.readyState = 3
      this.file = this.file.then(() => this.rejoint?.leave(this.conn)).catch(() => {})
      setTimeout(() => { this.dispatchEvent(new CloseEvent('close', { code, reason, wasClean: true })); this.onclose?.call(this as unknown as WebSocket, new CloseEvent('close', { code, reason, wasClean: true })) }, 0)
    }
  }
  const Remplacant = function (this: unknown, url: string | URL, protocoles?: string | string[]) {
    if (new URL(String(url), location.href).pathname.endsWith('/sync')) return new SocketLocal(url)
    return new Natif(url, protocoles)
  } as unknown as typeof WebSocket
  Object.assign(Remplacant, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3, prototype: Natif.prototype })
  window.WebSocket = Remplacant
}

// --- Les quelques adresses du serveur MutinyBIM que l'éditeur appelle, servies ici.
function installerReponsesLocales(id: string, nom: string): void {
  const natif = window.fetch.bind(window)
  const json = (corps: unknown, status = 200) => new Response(JSON.stringify(corps), { status, headers: { 'content-type': 'application/json' } })
  window.fetch = async (entree: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(entree instanceof Request ? entree.url : String(entree), location.href)
    if (url.origin === location.origin) {
      if (url.pathname.endsWith('/summary') && url.pathname.startsWith('/api/hosted/models/') && hote) {
        const tete = await hote.main.sequencer.head()
        const byKind: Record<string, number> = {}
        const elements = Object.values(tete.elements)
        for (const el of elements) byKind[el.kind] = (byKind[el.kind] ?? 0) + 1
        const levels = elements.filter((el) => el.kind === 'level').map((el) => (el as { name?: string }).name ?? '')
        return json({ revision: tete.revision, elements: elements.length, byKind, levels, connections: tete.connections.length })
      }
      if (url.pathname === '/api/hosted/approvals/waiting') return json({ waiting: [] })
      if (url.pathname === '/settings/scheme') {
        try { const c = init?.body ? (JSON.parse(String(init.body)) as { scheme?: string }).scheme : undefined; if (c) localStorage.setItem('jumo-theme', c) } catch { /* rien */ }
        return new Response(null, { status: 204 })
      }
      if (url.pathname.startsWith('/models/') || url.pathname.startsWith('/approvals')) return json({ error: `Pas disponible dans la version navigateur de ${nom}.` }, 404)
    }
    return natif(entree, init)
  }
  void id
}

async function demarrer(): Promise<void> {
  const id = lien.pathname.match(/^\/(?:m|mutinybim)\/([^/]+)\/?$/)?.[1] ?? 'appartement-exemple'
  const charge = await charger(decodeURIComponent(id))
  const depart = charge.instantane?.main.head ?? charge.modele
  if (!depart) throw new Error('Le modèle est vide.')
  hote = await InMemoryBranchHost.start(depart, { schedules: kernelScheduleEvaluator() }, null, {}, charge.instantane)
  hote.onChange(() => planifier(charge.id))
  const principal = hote.main.hub
  installerSocketLocal(async (modelId) => {
    if (modelId === null || !hote) return principal
    const servi = await hote.open(modelId)
    if (servi) return servi.hub
    return parseBranchModelId(modelId) ? null : principal
  })
  installerReponsesLocales(charge.id, charge.nom)
  window.addEventListener('beforeunload', (e) => { if (etat === 'en attente') { void enregistrer(charge.id); e.preventDefault() } })

  let theme = 'system'
  try { theme = localStorage.getItem('jumo-theme') ?? 'system' } catch { /* rien */ }
  const donnees = document.createElement('script')
  donnees.type = 'application/json'
  donnees.id = 'mutinybim-page'
  donnees.textContent = JSON.stringify({ modelId: charge.id, modelName: charge.nom, userId: 'jumo-proprietaire', displayName: 'Vous', reviewsEnabled: false, access: 'owner', owner: null, colorScheme: theme })
  document.head.append(donnees)
  document.title = `${charge.nom} · Jumo`

  await import('../../apps/mutinybim-web/client/entry')
}

demarrer().catch((e: unknown) => {
  if (e instanceof Error && e.message === 'connexion demandée') return
  console.error('[jumo] démarrage', e)
  message(e instanceof Error ? e.message : 'L\'éditeur n\'a pas pu démarrer.')
})
