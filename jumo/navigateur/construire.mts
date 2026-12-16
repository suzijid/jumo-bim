// Construit la version navigateur de Jumo dans jumo/navigateur/sortie (servie telle quelle par Vercel).
import { cp, mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildEditorDemo } from '../../packages/bim-editor/demo/build'
import { hostedEditorInputs } from '../../apps/mutinybim-web/src/editor-inputs'

const ICI = path.dirname(fileURLToPath(import.meta.url))
const RACINE = path.resolve(ICI, '../..')
const SORTIE = path.join(ICI, 'sortie')
const depuis = (...p: string[]) => path.join(RACINE, ...p)

await rm(SORTIE, { recursive: true, force: true })
await mkdir(SORTIE, { recursive: true })
const rapport = await buildEditorDemo({
  entry: path.join(ICI, 'amorce.ts'),
  cssSources: [...hostedEditorInputs.cssSources, depuis('apps/mutinybim-web/client/entry.tsx')],
  outDir: path.join(SORTIE, 'dist'),
  watchSources: false,
})
console.log('[jumo] éditeur construit', { ms: rapport.ms, fichiers: rapport.files, avertissements: rapport.warnings.length })
await rm(path.join(SORTIE, 'dist.next'), { recursive: true, force: true })

// Fichiers lus par adresse (mêmes chemins que le serveur MutinyBIM).
const copies: [string, string][] = [
  ['packages/bim-ui/assets', 'assets/bim-ui'],
  ['public/mutinybim/fonts', 'mutinybim/fonts'],
  ['public/mutinybim/firm', 'mutinybim/firm'],
  ['public/mutinybim/brand', 'mutinybim/brand'],
  ['node_modules/pdfjs-dist/web/images', 'pdfjs/images'],
  ['node_modules/pdfjs-dist/cmaps', 'pdfjs/cmaps'],
  ['node_modules/pdfjs-dist/standard_fonts', 'pdfjs/standard_fonts'],
  ['node_modules/pdfjs-dist/wasm', 'pdfjs/wasm'],
  ['node_modules/pdfjs-dist/iccs', 'pdfjs/iccs'],
  ['node_modules/manifold-3d/manifold.wasm', 'manifold.wasm'],
  ['node_modules/web-ifc/web-ifc.wasm', 'web-ifc.wasm'],
  ['node_modules/web-ifc/web-ifc-mt.wasm', 'web-ifc-mt.wasm'],
  ['node_modules/pdfjs-dist/build/pdf.worker.min.mjs', 'pdf.worker.min.mjs'],
  ['node_modules/pdfjs-dist/build/pdf.worker.mjs', 'pdf.worker.mjs'],
]
for (const [de, vers] of copies) {
  try { await cp(depuis(de), path.join(SORTIE, vers), { recursive: true }) } catch { console.warn('[jumo] absent, ignoré :', de) }
}

const page = `<!doctype html>
<html lang="fr" data-mutiny-scheme="system"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jumo</title>
<link rel="icon" type="image/svg+xml" href="/assets/bim-ui/mutiny-icon.svg">
<link rel="stylesheet" href="/dist/styles.css">
</head><body><div id="app"><p style="font:15px system-ui,sans-serif;padding:24px;color:#5d6670" id="loading">Ouverture de l'éditeur…</p></div>
<script type="module" src="/dist/app.js"></script></body></html>`
await writeFile(path.join(SORTIE, 'index.html'), page)

await writeFile(path.join(SORTIE, 'connexion.html'), `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Connexion · Jumo</title>
<link rel="icon" type="image/svg+xml" href="/assets/bim-ui/mutiny-icon.svg">
<style>body{margin:0;background:#FBFBFB;color:#182126;font:15px/1.5 ui-sans-serif,system-ui,sans-serif}main{max-width:22rem;margin:12vh auto;padding:0 16px}h1{font:800 1.6rem 'Roboto Slab',Georgia,serif;margin:0 0 .3rem}p{color:#626C73;margin:0 0 1.2rem}label{display:block;font-weight:600;margin-bottom:6px}input{box-sizing:border-box;width:100%;padding:10px 12px;border:1px solid #DDE1E4;border-radius:8px;font:inherit;background:#fff}button{margin-top:14px;width:100%;padding:11px;border:0;border-radius:8px;background:#D7E620;color:#182126;font:600 15px system-ui,sans-serif;cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid #182126;outline-offset:2px}#erreur{color:#B8402C;margin-top:10px;min-height:1.5em}.marque{display:flex;align-items:center;gap:10px;margin-bottom:28px;font-weight:700}</style></head>
<body><main><div class="marque"><img src="/assets/bim-ui/mutiny-icon.svg" alt="" width="28" height="28">Jumo</div>
<h1>Connexion</h1><p>Cette version de Jumo est protégée par un mot de passe.</p>
<form id="f"><label for="mdp">Mot de passe</label><input id="mdp" name="mdp" type="password" autocomplete="current-password" required><button type="submit">Ouvrir l'éditeur</button><div id="erreur" role="alert"></div></form></main>
<script>
document.getElementById('f').addEventListener('submit', async function (e) {
  e.preventDefault()
  var r = await fetch('/api/connexion', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ motDePasse: document.getElementById('mdp').value }) })
  if (r.ok) { var retour = new URLSearchParams(location.search).get('retour') || '/'; location.href = retour.startsWith('/') ? retour : '/' }
  else document.getElementById('erreur').textContent = r.status === 401 ? 'Mot de passe incorrect.' : 'La connexion a échoué. Réessayez.'
})
</script></body></html>`)
console.log('[jumo] sortie prête :', SORTIE)

// Les cartes de sources ne servent qu'au débogage : on les retire de la mise en ligne.
import { readdir, unlink } from 'node:fs/promises'
async function retirerCartes(dossier: string): Promise<void> {
  for (const e of await readdir(dossier, { withFileTypes: true })) {
    const p = path.join(dossier, e.name)
    if (e.isDirectory()) await retirerCartes(p)
    else if (e.name.endsWith('.map')) await unlink(p)
  }
}
await retirerCartes(path.join(SORTIE, 'dist'))
