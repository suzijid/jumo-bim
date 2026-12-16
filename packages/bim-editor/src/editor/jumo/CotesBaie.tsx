'use client'

// Jumo : cotes d'une porte ou d'une fenêtre sélectionnée en vue en plan.
// Les deux retours (du tableau au mur voisin) et la largeur de la baie
// s'affichent le long du mur ; un clic sur un retour permet de taper la
// nouvelle valeur, et la baie glisse le long de son mur pour la respecter.
// Les valeurs sont celles du modèle (indicatives, ±2 à 5 cm sur un relevé).

import { useEffect, useRef, useState, type ReactElement } from 'react'
import { flushSync } from 'react-dom'
import type { Command, ModelState } from '@permitzip/bim-kernel'

export interface CotesBaieViewer {
  canvasPointOf(x: number, y: number, elevationMm: number): { x: number; y: number } | null
  onCameraChange(listener: () => void): () => void
}

export interface CotesBaieProps {
  readonly viewer: CotesBaieViewer
  readonly model: ModelState
  readonly elementId: string | null
  readonly submit: (command: Command, label: string) => string | null
  readonly hint: (text: string | null) => void
}

interface P {
  readonly x: number
  readonly y: number
}

interface Mur {
  readonly id: string
  readonly start: P
  readonly end: P
  readonly thickness: number
}

/** Distance d'un point à un segment, mm. */
function distanceSegment(p: P, a: P, b: P): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const l2 = dx * dx + dy * dy
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2))
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t))
}

/** Demi-épaisseur du mur qui arrête `hote` à son extrémité `bout` (0 si l'extrémité est libre). */
function butee(hote: Mur, bout: P, murs: readonly Mur[]): number {
  const ux = (hote.end.x - hote.start.x) / Math.hypot(hote.end.x - hote.start.x, hote.end.y - hote.start.y)
  const uy = (hote.end.y - hote.start.y) / Math.hypot(hote.end.x - hote.start.x, hote.end.y - hote.start.y)
  let demi = 0
  for (const m of murs) {
    if (m.id === hote.id) continue
    const l = Math.hypot(m.end.x - m.start.x, m.end.y - m.start.y)
    if (l < 1) continue
    // Un mur parallèle prolonge l'hôte : il ne l'arrête pas.
    const sin = Math.abs(((m.end.x - m.start.x) / l) * uy - ((m.end.y - m.start.y) / l) * ux)
    if (sin < 0.5) continue
    if (distanceSegment(bout, m.start, m.end) <= Math.max(m.thickness, hote.thickness) / 2 + 5) demi = Math.max(demi, m.thickness / 2)
  }
  return demi
}

/** Mètres à la française, deux décimales : 1,25 m. */
function metres(mm: number): string {
  return `${(Math.round(mm / 10) / 100).toFixed(2).replace('.', ',')} m`
}

/** Ce que la personne tape : « 1,25 » ou « 1.25 » en mètres, « 125 cm », « 1250 mm » ; un entier au-delà de 30 est lu en cm. */
export function lireCote(texte: string): number | null {
  const t = texte.trim().toLowerCase().replace(/\s+/g, '').replace(',', '.')
  const m = t.match(/^(-?\d+(?:\.\d+)?)(mm|cm|m)?$/)
  if (!m) return null
  const v = Number(m[1])
  if (!Number.isFinite(v) || v < 0) return null
  const unite = m[2] ?? (v > 30 ? 'cm' : 'm')
  return Math.round(unite === 'mm' ? v : unite === 'cm' ? v * 10 : v * 1000)
}

type Cote = { readonly cle: 'gauche' | 'droite' | 'largeur'; readonly a: number; readonly b: number; readonly valeur: number; readonly modifiable: boolean }

export function CotesBaie({ viewer, model, elementId, submit, hint }: CotesBaieProps) {
  const [, setCamera] = useState(0)
  const [edition, setEdition] = useState<{ readonly cle: Cote['cle']; readonly texte: string } | null>(null)
  const champ = useRef<HTMLInputElement | null>(null)
  const cadre = useRef<HTMLDivElement | null>(null)
  // La caméra du plan glisse encore après la molette (amorti) sans toujours le signaler :
  // tant que les cotes sont affichées, on suit à chaque image la position à l'écran
  // de deux points du modèle et on redessine dès qu'elle bouge.
  useEffect(() => {
    let frame = 0
    let avant = ''
    const suivre = () => {
      const a = viewer.canvasPointOf(0, 0, 0)
      const b = viewer.canvasPointOf(1000, 1000, 0)
      const cle = a && b ? `${a.x.toFixed(1)},${a.y.toFixed(1)},${b.x.toFixed(1)},${b.y.toFixed(1)}` : ''
      if (cle !== avant) {
        avant = cle
        setCamera((n) => n + 1)
      }
      frame = requestAnimationFrame(suivre)
    }
    frame = requestAnimationFrame(suivre)
    // Dans la même image que le plan : redessiner à chaque mise à jour de la caméra, sans attendre.
    const off = viewer.onCameraChange(() => {
      try {
        flushSync(() => setCamera((n) => n + 1))
      } catch {
        setCamera((n) => n + 1)
      }
    })
    return () => {
      cancelAnimationFrame(frame)
      off()
    }
  }, [viewer])
  useEffect(() => {
    setEdition(null)
    setCamera((n) => n + 1)
  }, [elementId])
  useEffect(() => {
    if (edition) champ.current?.select()
  }, [edition?.cle])

  const el = elementId ? model.elements[elementId] : undefined
  if (!el || el.kind !== 'opening') return null
  const host = model.elements[el.hostId]
  if (!host || host.kind !== 'wall') return null
  const longueur = Math.hypot(host.end.x - host.start.x, host.end.y - host.start.y)
  if (longueur < 1) return null
  const u = { x: (host.end.x - host.start.x) / longueur, y: (host.end.y - host.start.y) / longueur }
  const murs: Mur[] = Object.values(model.elements).flatMap((m) => (m?.kind === 'wall' ? [{ id: m.id, start: m.start, end: m.end, thickness: m.thickness }] : []))
  const hote: Mur = { id: host.id, start: host.start, end: host.end, thickness: host.thickness }
  const debut = butee(hote, host.start, murs)
  const fin = butee(hote, host.end, murs)
  const a0 = el.offset - el.width / 2
  const a1 = el.offset + el.width / 2

  // La ligne de cote passe côté intérieur : du côté où se trouve le centre des murs.
  const centre = murs.reduce((s, m) => ({ x: s.x + (m.start.x + m.end.x) / 2 / murs.length, y: s.y + (m.start.y + m.end.y) / 2 / murs.length }), { x: 0, y: 0 })
  const n0 = { x: -u.y, y: u.x }
  const vers = (centre.x - el.position.x) * n0.x + (centre.y - el.position.y) * n0.y
  const n = vers >= 0 ? n0 : { x: -n0.x, y: -n0.y }
  const decal = host.thickness / 2 + 350

  const cotes: Cote[] = [
    { cle: 'gauche', a: debut, b: a0, valeur: a0 - debut, modifiable: true },
    { cle: 'largeur', a: a0, b: a1, valeur: el.width, modifiable: false },
    { cle: 'droite', a: a1, b: longueur - fin, valeur: longueur - fin - a1, modifiable: true },
  ]

  const ecran = (le: number, d: number) => viewer.canvasPointOf(host.start.x + u.x * le + n.x * d, host.start.y + u.y * le + n.y * d, 0)

  const valider = (cote: Cote, texte: string) => {
    const v = lireCote(texte)
    setEdition(null)
    if (v === null) {
      hint('Cote non comprise : tapez par exemple 1,25 (mètres) ou 125 cm.')
      return
    }
    const nouveauCentre = cote.cle === 'gauche' ? debut + v + el.width / 2 : longueur - fin - v - el.width / 2
    if (nouveauCentre - el.width / 2 < 0 || nouveauCentre + el.width / 2 > longueur) {
      hint(`La baie ne tient pas dans le mur avec ${metres(v)} de ce côté.`)
      return
    }
    const d = nouveauCentre - el.offset
    if (Math.abs(d) < 0.5) return
    const refus = submit({ type: 'move_elements', ids: [el.id], delta: { x: u.x * d, y: u.y * d } } as Command, 'cote de la baie')
    hint(refus)
  }

  const traits: ReactElement[] = []
  const etiquettes: ReactElement[] = []
  for (const c of cotes) {
    if (c.valeur <= 0.5) continue
    const pa = ecran(c.a, decal)
    const pb = ecran(c.b, decal)
    const ra = ecran(c.a, host.thickness / 2)
    const rb = ecran(c.b, host.thickness / 2)
    if (!pa || !pb || !ra || !rb) continue
    const lg = Math.hypot(pb.x - pa.x, pb.y - pa.y)
    if (lg < 6) continue
    const tx = (pb.x - pa.x) / lg
    const ty = (pb.y - pa.y) / lg
    const coche = (p: P) => `M${p.x - 5 * (tx - ty)},${p.y - 5 * (ty + tx)} L${p.x + 5 * (tx - ty)},${p.y + 5 * (ty + tx)}`
    traits.push(
      <g key={c.cle}>
        <path d={`M${ra.x},${ra.y} L${pa.x + (pa.x - ra.x) * 0.15},${pa.y + (pa.y - ra.y) * 0.15} M${rb.x},${rb.y} L${pb.x + (pb.x - rb.x) * 0.15},${pb.y + (pb.y - rb.y) * 0.15}`} stroke="currentColor" strokeWidth={0.8} opacity={0.55} />
        <path d={`M${pa.x},${pa.y} L${pb.x},${pb.y}`} stroke="currentColor" strokeWidth={1} />
        <path d={`${coche(pa)} ${coche(pb)}`} stroke="currentColor" strokeWidth={1.4} />
      </g>,
    )
    // L'étiquette se met au milieu de la partie visible de la cote, jamais hors du plan.
    const W = cadre.current?.clientWidth ?? 0
    const H = cadre.current?.clientHeight ?? 0
    let t0 = 0
    let t1 = 1
    if (W > 0 && H > 0) {
      const bord = 36
      for (const [p0, d, lo, hi] of [[pa.x, pb.x - pa.x, bord, W - bord], [pa.y, pb.y - pa.y, 14, H - 14]] as const) {
        if (Math.abs(d) < 1e-9) {
          if (p0 < lo || p0 > hi) t1 = -1
          continue
        }
        const ta = (lo - p0) / d
        const tb = (hi - p0) / d
        t0 = Math.max(t0, Math.min(ta, tb))
        t1 = Math.min(t1, Math.max(ta, tb))
      }
    }
    if (t1 < t0) continue
    const tm = (t0 + t1) / 2
    const m = { x: pa.x + (pb.x - pa.x) * tm, y: pa.y + (pb.y - pa.y) * tm }
    const ouvert = edition?.cle === c.cle
    etiquettes.push(
      ouvert ? (
        <input
          key={c.cle}
          ref={champ}
          aria-label={c.cle === 'gauche' ? 'Retour gauche' : 'Retour droit'}
          className="pointer-events-auto absolute h-7 w-20 -translate-x-1/2 -translate-y-1/2 rounded border border-primary bg-background px-1.5 text-center text-xs tabular-nums shadow-sm outline-none"
          style={{ left: m.x, top: m.y }}
          value={edition.texte}
          onChange={(e) => setEdition({ cle: c.cle, texte: e.target.value })}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Enter') valider(c, edition.texte)
            if (e.key === 'Escape') setEdition(null)
          }}
          onBlur={() => setEdition(null)}
          onPointerDown={(e) => e.stopPropagation()}
        />
      ) : (
        <button
          key={c.cle}
          type="button"
          disabled={!c.modifiable}
          title={c.modifiable ? 'Cliquez pour modifier ce retour' : 'Largeur de la baie'}
          className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded px-1.5 py-0.5 text-xs tabular-nums ${
            c.modifiable ? 'pointer-events-auto cursor-pointer bg-background/90 font-semibold text-foreground ring-1 ring-border hover:ring-primary' : 'pointer-events-none bg-background/80 text-muted-foreground'
          }`}
          style={{ left: m.x, top: m.y }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => c.modifiable && setEdition({ cle: c.cle, texte: (Math.round(c.valeur / 10) / 100).toFixed(2).replace('.', ',') })}
        >
          {metres(c.valeur)}
        </button>
      ),
    )
  }
  if (traits.length === 0) return null
  return (
    <div ref={cadre} className="pointer-events-none absolute inset-0 overflow-hidden" data-testid="jumo-cotes-baie">
      <svg className="absolute inset-0 size-full overflow-hidden text-foreground" aria-hidden fill="none">
        {traits}
      </svg>
      {etiquettes}
    </div>
  )
}
