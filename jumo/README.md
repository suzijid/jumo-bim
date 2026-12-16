# Jumo BIM

Éditeur du jumeau numérique Jumo, construit sur [MutinyBIM](https://github.com/permitzip/mutinybim) (licence Apache 2.0, © les auteurs de MutinyBIM). Les fichiers LICENSE et NOTICE d'origine sont conservés. « Mutiny » et « MutinyBIM » sont des marques de leurs propriétaires : Jumo ne les utilise pas comme nom de produit.

## Ce que Jumo ajoute (dossier `jumo/` et quelques points d'entrée)

- `jumo/theme.ts` : thème « Papier » (papier, encre, orange) et marque Jumo, branchés dans l'éditeur de démonstration et l'application web.
- `jumo/scripts/importer-exemple.ts` : import du relevé RoomPlan de l'appartement d'exemple (murs, fenêtres, portes, pièces) en mètres. Les cotes viennent du relevé, épaisseur des murs 10 cm (absente du scan).
- `packages/bim-devserver` : `JUMO_MODEL_FILE=<fichier.model.json>` ouvre un modèle à la place d'une démo.

## Lancer

```bash
npm install
node packages/bim-cli/bin/mutiny.mjs new jumo/appartement-exemple.model.json --force
node packages/bim-cli/bin/mutiny.mjs run jumo/scripts/importer-exemple.ts --model jumo/appartement-exemple.model.json --apply
JUMO_MODEL_FILE=$PWD/jumo/appartement-exemple.model.json npm run demo:mechanical   # http://127.0.0.1:3095
```

Les plans sont indicatifs (±2 à 5 cm).

## Suivre l'amont

`git fetch upstream && git merge upstream/main` : nos modifications restent dans `jumo/` et dans les points d'entrée listés ci-dessus.
