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
  const a0 = el.offset - el.width / 2
  const a1 = el.offset + el.width / 2
  // Les retours s'arrêtent au premier mur qui coupe ou touche le mur hôte de chaque côté de la baie
  // (une cloison qui vient buter au milieu du mur compte), sinon au bout du mur.
  let debut = butee(hote, host.start, murs)
  let fin = butee(hote, host.end, murs)
  for (const m of murs) {
    if (m.id === hote.id) continue
    const lm = Math.hypot(m.end.x - m.start.x, m.end.y - m.start.y)
    if (lm < 1) continue
    const vx = (m.end.x - m.start.x) / lm
    const vy = (m.end.y - m.start.y) / lm
    if (Math.abs(vx * u.y - vy * u.x) < 0.5) continue
    // Point du mur m le plus proche de l'axe du mur hôte : intersection des deux axes, bornée au segment m.
    const den = u.x * vy - u.y * vx
    const wx = m.start.x - host.start.x
    const wy = m.start.y - host.start.y
    const sHote = (wx * vy - wy * vx) / den
    const tM = (wx * u.y - wy * u.x) / den
    const depasse = Math.max(0, -tM, tM - lm)
    if (depasse > host.thickness / 2 + 5) continue
    if (sHote < -m.thickness || sHote > longueur + m.thickness) continue
    const demi = m.thickness / 2
    if (sHote <= el.offset && sHote + demi <= a0 + 1) debut = Math.max(debut, sHote + demi)
    if (sHote >= el.offset && sHote - demi >= a1 - 1) fin = Math.max(fin, longueur - (sHote - demi))
  }

  // Les cotes se mettent du côté opposé au débattement de la porte, pour ne pas croiser l'arc.
  // (Le battant s'ouvre du côté n0 × host.side, n0 étant la normale à gauche du sens du mur.)
  const cote = el.values?.['host.side'] === -1 ? -1 : 1
  const n = { x: u.y * cote, y: -u.x * cote }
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
  // Tout se règle en pixels à l'écran : la cote reste à la même distance du mur quel que soit le zoom.
  const ECART = 30
  const fa = ecran(0, host.thickness / 2)
  const fb = ecran(longueur, host.thickness / 2)
  const fn = ecran(0, host.thickness / 2 + 1000)
  if (!fa || !fb || !fn) return null
  const lt = Math.hypot(fb.x - fa.x, fb.y - fa.y)
  if (lt < 1) return null
  const tx = (fb.x - fa.x) / lt
  const ty = (fb.y - fa.y) / lt
  // Normale à l'écran, tournée vers le côté des cotes.
  let sxBase = -ty
  let syBase = tx
  if ((fn.x - fa.x) * sxBase + (fn.y - fa.y) * syBase < 0) {
    sxBase = -sxBase
    syBase = -syBase
  }
  const W = cadre.current?.clientWidth ?? 0
  const H = cadre.current?.clientHeight ?? 0
  // Si le côté prévu sort du plan (mur au bord de l'écran), les retours passent de l'autre côté.
  const fc = ecran(el.offset, host.thickness / 2)
  const dehors = (q: P) => W > 0 && H > 0 && (q.x < 44 || q.x > W - 44 || q.y < 16 || q.y > H - 16)
  const inverse = fc !== null && dehors({ x: fc.x + sxBase * (ECART + 14), y: fc.y + syBase * (ECART + 14) })
  for (const c of cotes) {
    if (c.valeur <= 0.5) continue
    // La largeur se cote de l'autre côté du mur, dans le débattement, loin du repère de la porte.
    const face = (c.cle === 'largeur' ? -1 : 1) * (inverse ? -1 : 1)
    const ra = ecran(c.a, (face * host.thickness) / 2)
    const rb = ecran(c.b, (face * host.thickness) / 2)
    if (!ra || !rb) continue
    const sx = sxBase * face
    const sy = syBase * face
    const ecart = c.cle === 'largeur' ? 20 : ECART
    const pa = { x: ra.x + sx * ecart, y: ra.y + sy * ecart }
    const pb = { x: rb.x + sx * ecart, y: rb.y + sy * ecart }
    const lg = Math.hypot(pb.x - pa.x, pb.y - pa.y)
    if (lg < 4) continue
    const coche = (p: P) => `M${p.x - 5 * (tx + sx)},${p.y - 5 * (ty + sy)} L${p.x + 5 * (tx + sx)},${p.y + 5 * (ty + sy)}`
    const rappel = (r: P) => `M${r.x + sx * 4},${r.y + sy * 4} L${r.x + sx * (ecart + 7)},${r.y + sy * (ecart + 7)}`
    traits.push(
      <g key={c.cle}>
        <path d={`${rappel(ra)} ${rappel(rb)}`} stroke="currentColor" strokeWidth={1} opacity={0.5} />
        <path d={`M${pa.x},${pa.y} L${pb.x},${pb.y}`} stroke="currentColor" strokeWidth={1.25} />
        <path d={`${coche(pa)} ${coche(pb)}`} stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      </g>,
    )
    // L'étiquette se met au milieu de la partie visible de la cote ; si la cote est trop courte
    // pour la contenir, elle sort au-delà de son extrémité extérieure.
    let t0 = 0
    let t1 = 1
    if (W > 0 && H > 0) {
      for (const [p0, d, lo, hi] of [[pa.x, pb.x - pa.x, 44, W - 44], [pa.y, pb.y - pa.y, 16, H - 16]] as const) {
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
    let m = { x: pa.x + (pb.x - pa.x) * tm, y: pa.y + (pb.y - pa.y) * tm }
    const visible = lg * (t1 - t0)
    if (visible < 70) {
      if (c.cle === 'largeur') m = { x: m.x + sx * 20, y: m.y + sy * 20 }
      else {
        const bout = c.cle === 'gauche' ? pa : pb
        const sens = c.cle === 'gauche' ? -1 : 1
        m = { x: bout.x + tx * sens * 40, y: bout.y + ty * sens * 40 }
      }
    }
    const ouvert = edition?.cle === c.cle
    etiquettes.push(
      ouvert ? (
        <input
          key={c.cle}
          ref={champ}
          aria-label={c.cle === 'gauche' ? 'Retour gauche' : 'Retour droit'}
          className="pointer-events-auto absolute h-8 w-24 -translate-x-1/2 -translate-y-1/2 rounded-md border-2 border-primary bg-background px-2 text-center text-sm font-semibold tabular-nums shadow-md outline-none"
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
          title={c.modifiable ? 'Cliquez pour taper une autre valeur' : 'Largeur de la baie'}
          className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] leading-5 tabular-nums shadow-sm ${
            c.modifiable
              ? 'pointer-events-auto cursor-pointer border border-foreground/25 bg-background font-semibold text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
              : 'pointer-events-none border border-transparent bg-muted font-medium text-muted-foreground'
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
      <svg className="absolute inset-0 size-full overflow-hidden text-foreground/80" aria-hidden fill="none">
        {traits}
      </svg>
      {etiquettes}
    </div>
  )
}
