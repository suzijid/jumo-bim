// Traduction française de l'interface MutinyBIM, appliquée à l'affichage.
// Le code amont reste en anglais (pour reprendre ses mises à jour sans conflit) :
// on remplace les textes visibles et les libellés d'accessibilité dont la valeur exacte est connue.
// Un texte absent du dictionnaire reste en anglais : on l'ajoute ici quand on le rencontre.

const MOTS: Record<string, string> = {
  // Barre du haut et ruban
  'My models': 'Mes modèles', '← My models': '← Mes modèles', 'Ask AI': 'Demander à l\'IA', 'Connect an assistant': 'Connecter un assistant', 'Private copies': 'Copies privées',
  'Model': 'Modèle', 'Architecture': 'Architecture', 'Annotate': 'Annoter', 'Modify': 'Modifier', 'Views': 'Vues', 'Sheets': 'Planches',
  'Manage': 'Gérer', 'Disciplines': 'Métiers', 'Discipline': 'Métier', 'Saved': 'Enregistré', 'Find a tool': 'Chercher un outil',
  'Find a tool (/)': 'Chercher un outil (/)', 'Undo': 'Annuler', 'Redo': 'Rétablir', 'Open in full screen': 'Plein écran',
  'Tool tabs': 'Onglets d\'outils', 'Quick access': 'Accès rapide', 'Collapse the ribbon to one row': 'Réduire le ruban à une ligne',
  'Model tools': 'Outils du modèle', 'Architecture tools': 'Outils d\'architecture', 'Annotate tools': 'Outils d\'annotation',
  'Modify tools': 'Outils de modification', 'Views tools': 'Outils des vues', 'Sheets tools': 'Outils des planches', 'Manage tools': 'Outils de gestion',
  'Electrical': 'Électricité', 'Plumbing': 'Plomberie', 'Mechanical': 'CVC', 'Civil': 'VRD', 'Structure': 'Structure',
  'Select': 'Sélection', 'Box select': 'Sélection par cadre', 'Filter': 'Filtrer', 'Plan': 'Plan', 'Place part': 'Placer un élément',
  'Route duct': 'Tracer une gaine', 'Route pipe': 'Tracer une canalisation', 'Ceiling': 'Plafond', 'Parts': 'Éléments', 'Datum': 'Repères',
  'Display': 'Affichage', 'Schedules': 'Nomenclatures', 'Create': 'Créer', 'Create · Build': 'Créer · Construire', 'Create · Datums': 'Créer · Repères',
  'Build': 'Construire', 'Edit type…': 'Modifier le type…', 'Edit part': 'Modifier l\'élément', 'New part': 'Nouvel élément', 'Model in place': 'Modéliser sur place',
  // Construction
  'Wall': 'Mur', 'Walls': 'Murs', 'Rectangle walls': 'Murs en rectangle', 'Door': 'Porte', 'Window': 'Fenêtre', 'Doors and windows': 'Portes et fenêtres',
  'Opening': 'Ouverture', 'Room': 'Pièce', 'Rooms': 'Pièces', 'Room from walls': 'Pièce entre les murs', 'Find rooms from walls': 'Trouver les pièces entre les murs',
  'Floor': 'Plancher', 'Roof': 'Toiture', 'Stair': 'Escalier', 'Railing': 'Garde-corps', 'Column': 'Poteau', 'Grid': 'Trame', 'Grids': 'Trames',
  'Level': 'Niveau', 'Add level': 'Ajouter un niveau', 'Add a level at a height': 'Ajouter un niveau à une hauteur', 'Show levels': 'Afficher les niveaux',
  'Reference plane': 'Plan de référence', 'Mounting plane': 'Plan de pose', 'Spaces': 'Espaces', 'Split space': 'Scinder l\'espace',
  'Draw walls corner to corner; they join where they meet': 'Tracez les murs d\'angle en angle : ils se raccordent là où ils se touchent',
  'Click two opposite corners: four walls, joined at every corner': 'Cliquez deux angles opposés : quatre murs raccordés à chaque angle',
  'Put a door in a wall': 'Placer une porte dans un mur', 'Put a window in a wall': 'Placer une fenêtre dans un mur', 'Cut a plain opening in a wall': 'Percer une ouverture simple dans un mur',
  'Click inside walls to make a room bounded by them': 'Cliquez entre des murs pour créer la pièce qu\'ils ferment',
  'Click inside walls to fill the room with a floor, or click its corners': 'Cliquez entre des murs pour poser un plancher, ou cliquez ses angles',
  'Draw a roof by its footprint': 'Tracez une toiture par son emprise', 'Draw a straight stair from its foot to its top': 'Tracez un escalier droit, du pied au palier',
  'Draw a ceiling by its corners': 'Tracez un plafond par ses angles', 'Place a column': 'Placer un poteau',
  'Draw a guardrail or handrail along a balcony, mezzanine, or stairwell edge': 'Tracez un garde-corps ou une main courante le long d\'un balcon, d\'une mezzanine ou d\'une trémie',
  'Draw a grid line; labels go A, B, C… and 1, 2, 3… by themselves': 'Tracez une ligne de trame : A, B, C… et 1, 2, 3… se numérotent seuls',
  'Draw a named line to snap to on this level': 'Tracez une ligne nommée d\'accrochage sur ce niveau',
  'Add a level (a storey) at an elevation you type or take from a roof or floor you click': 'Ajoutez un niveau à une altitude tapée, ou prise sur une toiture ou un plancher cliqué',
  'Draw a line from wall to wall across a room; the room keeps its name and area and gets sub-rooms under it': 'Tracez une ligne de mur à mur : la pièce garde son nom et sa surface et reçoit des sous-pièces',
  'Find every room the walls on this plan close that has no space yet; accept or reject each before anything is saved': 'Trouve chaque pièce fermée par les murs du plan et sans espace ; acceptez ou refusez chacune avant tout enregistrement',
  'Hover inside the walls of a room to see it and its area, then click to make it a space that follows its walls': 'Survolez l\'intérieur d\'une pièce pour voir sa surface, puis cliquez pour en faire un espace qui suit ses murs',
  // Annotation et modification
  'Dimension': 'Cote', 'Text': 'Texte', 'Tag': 'Étiquette', 'Detail line': 'Ligne de détail', 'Detail line: choose another': 'Ligne de détail : en choisir une autre',
  'Revision cloud': 'Nuage de révision', 'Region': 'Zone', 'Symbol': 'Symbole', 'Marker': 'Repère', 'Measure': 'Mesurer', 'Offset': 'Décaler', 'Split': 'Scinder',
  'Trim/Extend to Corner': 'Ajuster en angle', 'Trim/Extend to Corner: choose another': 'Ajuster en angle : en choisir un autre', 'Fillet arc': 'Raccord arrondi',
  'Fillet Arc': 'Raccord arrondi', 'Pin': 'Épingler', 'Pin: choose another': 'Épingler : en choisir un autre', 'Delete…': 'Supprimer…', 'Crop': 'Recadrer',
  'Edit': 'Modifier', 'Open': 'Ouvrir', 'Geometry': 'Géométrie', 'Graphics': 'Graphisme', 'Detail': 'Détail', 'Coordinates': 'Coordonnées', 'Design': 'Conception',
  // Vues et planches
  'Top-down plan': 'Vue en plan', '3D model': 'Maquette 3D', '3D view': 'Vue 3D', 'Floor plan for a level': 'Plan d\'un niveau', 'Ceiling plan': 'Plan de plafond',
  'Section (draw a cut line)': 'Coupe (tracer le trait de coupe)', 'Sections': 'Coupes', 'Elevation (draw view plane)': 'Élévation (tracer le plan de vue)',
  'Elevations': 'Élévations', 'Callouts & enlarged plans': 'Rappels et plans agrandis', 'Detail view (drawing-only)': 'Vue de détail (dessin seul)',
  'Sheet': 'Planche', 'New sheet': 'Nouvelle planche', 'New view': 'Nouvelle vue', 'New view or sheet': 'Nouvelle vue ou planche', 'Sheet placement': 'Mise en planche',
  'New schedule…': 'Nouvelle nomenclature…', 'Open a schedule': 'Ouvrir une nomenclature', 'Issue': 'Diffuser', 'Review': 'Revue', 'Versions & sign-off': 'Versions et visa',
  'Figures · open a sheet first': 'Figures · ouvrez d\'abord une planche', 'Make sheets, views and schedules with the agent…': 'Faire planches, vues et nomenclatures avec l\'agent…',
  'No schedules in this model yet. Make one with New schedule…': 'Aucune nomenclature pour l\'instant. Créez-en une avec Nouvelle nomenclature…',
  'List items from the model in a spreadsheet: choose what to list, then the columns': 'Listez des éléments du modèle dans un tableau : choisissez quoi lister, puis les colonnes',
  // Navigateur
  'Local demo': 'Projet local', 'Main': 'Principal', 'Browser': 'Navigateur', 'Browser sections': 'Sections du navigateur', 'Collapse Browser': 'Replier le navigateur',
  'Resize Browser': 'Redimensionner le navigateur', 'Drawings': 'Dessins', 'Project': 'Projet', 'Views and sheets': 'Vues et planches',
  'Search views and sheets': 'Chercher une vue ou une planche', 'By type': 'Par type', 'Open sheets and views': 'Ouvrir planches et vues',
  'Group and sort views, grouped by type': 'Grouper et trier les vues, groupées par type', 'Group views by': 'Grouper les vues par', 'Sort within group': 'Trier dans le groupe',
  'Name (A–Z)': 'Nom (A–Z)', 'Collapse all groups': 'Replier tous les groupes', 'Branches': 'Variantes', 'New branch…': 'Nouvelle variante…', 'No branches yet': 'Aucune variante',
  'Branch: Main. Change branch': 'Variante : Principal. Changer de variante', 'Compare': 'Comparer', 'Review queue': 'À valider',
  'No sheets yet. Use + to make one, then drag views onto it, or have the agent make the set.': 'Aucune planche pour l\'instant. Créez-en une avec +, glissez-y des vues, ou demandez à l\'agent de préparer le jeu.',
  'Make with the agent…': 'Faire avec l\'agent…', 'Make a floor plan for a level, draw a section in it, then put both on a sheet.': 'Faites le plan d\'un niveau, tracez-y une coupe, puis mettez les deux sur une planche.',
  'Not placed yet': 'Pas encore placé', 'Active': 'Actif', 'Unlocked': 'Déverrouillé',
  // Barre du bas
  'Group': 'Groupe', 'General': 'Général', 'Phase': 'Phase', 'New construction': 'Construction neuve', 'Angle:': 'Angle :', 'Snap:': 'Accrochage :',
  'Select:': 'Sélection :', 'Locked': 'Verrouillés', 'Links': 'Liens', 'Show locked': 'Montrer les verrouillés', 'Categories': 'Catégories',
  'Noon · Shaded': 'Midi · ombré', 'Library': 'Bibliothèque', 'Active group': 'Groupe actif', 'Active phase': 'Phase active', 'Active group and phase': 'Groupe et phase actifs',
  'Angle snap': 'Accrochage d\'angle', '45° (default)': '45° (par défaut)', '90° (orthogonal)': '90° (orthogonal)', 'Free (any angle)': 'Libre (tout angle)',
  'Snap increment': 'Pas d\'accrochage', 'Selection locks and snap grid': 'Verrous de sélection et accrochage', 'Lock categories (unselectable when Select: Locked is off)': 'Verrouiller des catégories',
  'Connected. All changes saved': 'Connecté. Tout est enregistré', 'Live editing: Connected. All changes saved. Show details': 'Édition en direct : connecté, tout est enregistré. Voir le détail',
  'Hold Alt while dragging for free move.': 'Maintenez Alt en glissant pour déplacer librement.',
  // 3D
  'Walk': 'Visite', 'Walk the model': 'Visiter la maquette', 'Persp': 'Persp.', 'Orthographic': 'Orthographique', 'Home view': 'Vue d\'accueil', 'Fit': 'Cadrer',
  'Fit everything in view': 'Tout cadrer', 'Look from below': 'Vue de dessous', 'Look from the top': 'Vue de dessus', 'Look from the north': 'Vue depuis le nord',
  'Look from the south': 'Vue depuis le sud', 'Look from the east': 'Vue depuis l\'est', 'Look from the west': 'Vue depuis l\'ouest', 'View orientation': 'Orientation de la vue',
  'Orientation options': 'Options d\'orientation', 'Lift the roof off': 'Soulever la toiture', 'Up': 'Haut', 'Perspective projection. Switch to orthographic': 'Perspective. Passer en orthographique',
  'Orientation ball. Click a dot to look from that side; drag the ball to orbit.': 'Boule d\'orientation : cliquez un point pour regarder de ce côté, glissez pour tourner.',
  'Compass. True north is 0° clockwise from plan north.': 'Boussole : le nord vrai est à 0° dans le sens horaire depuis le nord du plan.',
  'Works in the 3D model. Open it from the Views and sheets panel.': 'Fonctionne dans la maquette 3D. Ouvrez-la depuis Vues et planches.',
  'Works in 3D views. Plans, sections on paper and sheets are always orthographic.': 'Fonctionne dans les vues 3D. Plans, coupes et planches restent orthographiques.',
  // Gérer
  'Model settings': 'Réglages du modèle', 'Linked models': 'Modèles liés', 'Groups & phases': 'Groupes et phases', 'Coordination': 'Coordination', 'Performance': 'Performance',
  'Show origin & axes': 'Afficher l\'origine et les axes', 'Show frames per second and draw calls': 'Afficher les images par seconde',
  'Linked models aren\'t available here: this computer doesn\'t keep linked model files. You can model without one.': 'Les modèles liés ne sont pas disponibles ici. Vous pouvez modéliser sans.',
}

const MOTIFS: [RegExp, (...g: string[]) => string][] = [
  [/^Snap: (.+)$/, (_, v) => `Accrochage : ${v}`],
  [/^Snap grid: (.+)$/, (_, v) => `Accrochage : ${v}`],
  [/^Angle: (.+)$/, (_, v) => `Angle : ${v}`],
  [/^Angle snap: (.+?)\.?$/, (_, v) => `Accrochage d'angle : ${v}`],
  [/^Draw wall$/, () => 'Tracer un mur'],
  [/^Draw (.+)$/, (_, v) => `Tracer : ${v}`],
  [/^Snap grid increment: (.+?)\..*$/, (_, v) => `Pas d'accrochage : ${v}. Cliquez pour changer ; Alt en glissant pour un déplacement libre.`],
]

// Morceaux de phrases composées (barre d'état, notices) : remplacés là où ils apparaissent.
const MORCEAUX: [RegExp, string][] = [
  [/\bwalls (.+?) tall \(no level above to run up to\)/g, 'murs de $1 de haut (pas de niveau au-dessus)'],
  [/\bwalls up to (.+?) \((.+?)\), following it if it moves/g, 'murs jusqu\'à $1 ($2), qui le suivent s\'il bouge'],
  [/\bH: type a height\b/g, 'H : taper une hauteur'],
  [/\bU: a set height instead\b/g, 'U : une hauteur fixe'],
  [/\bLevel (\d+)\b/g, 'Niveau $1'],
  [/\bInterior partition\b/g, 'Cloison'],
  [/\bExterior wall\b/g, 'Mur extérieur'],
  [/^Plans and sheets are always orthographic\. Open the 3D model or a 3D view to switch projection\.$/g, 'Plans et planches sont toujours orthographiques. Ouvrez la maquette 3D pour changer de projection.'],
]

function traduire(texte: string): string | null {
  const t = texte.trim()
  if (!t) return null
  const direct = MOTS[t]
  if (direct !== undefined) return texte.replace(t, direct)
  for (const [motif, f] of MOTIFS) {
    const m = t.match(motif)
    if (m) return texte.replace(t, f(...m))
  }
  let r = texte
  for (const [motif, fr] of MORCEAUX) r = r.replace(motif, fr)
  return r === texte ? null : r
}

const ATTRIBUTS = ['aria-label', 'title', 'placeholder'] as const
// Pas de traduction dans ce que la personne tape ou dans le contenu du modèle dessiné.
const EXCLUS = 'input, textarea, [contenteditable="true"], canvas'

function traduireNoeud(n: Node): void {
  if (n.nodeType === Node.TEXT_NODE) {
    const parent = n.parentElement
    if (!parent || parent.closest(EXCLUS)) return
    const v = n.nodeValue ?? ''
    const fr = traduire(v)
    if (fr !== null && fr !== v) n.nodeValue = fr
    return
  }
  if (n.nodeType !== Node.ELEMENT_NODE) return
  const el = n as Element
  for (const a of ATTRIBUTS) {
    const v = el.getAttribute(a)
    if (v) {
      const fr = traduire(v)
      if (fr !== null && fr !== v) el.setAttribute(a, fr)
    }
  }
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  let c: Node | null = w.nextNode()
  while (c) {
    if (c.nodeType === Node.TEXT_NODE) traduireNoeud(c)
    else for (const a of ATTRIBUTS) {
      const e = c as Element
      const v = e.getAttribute(a)
      if (v) { const fr = traduire(v); if (fr !== null && fr !== v) e.setAttribute(a, fr) }
    }
    c = w.nextNode()
  }
}

/** Traduit l'interface en français, maintenant et à chaque changement de l'affichage. */
export function installerTraduction(racine: HTMLElement = document.body): void {
  document.documentElement.lang = 'fr'
  traduireNoeud(racine)
  new MutationObserver((changes) => {
    for (const c of changes) {
      if (c.type === 'characterData') traduireNoeud(c.target)
      else if (c.type === 'attributes') traduireNoeud(c.target)
      else c.addedNodes.forEach(traduireNoeud)
    }
  }).observe(racine, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRIBUTS] })
}
