// Marque Jumo pour l'éditeur MutinyBIM.
// Les planches imprimées restent noir sur blanc (le moteur ne lit pas le thème pour elles).
import type { MutinyThemeOverrides } from '@permitzip/bim-ui'

const ICONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#141512"/><text x="32" y="44" text-anchor="middle" font-family="Geist, Arial, sans-serif" font-size="34" font-weight="700" fill="#F5F6EE">J</text></svg>`
const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 80"><circle cx="40" cy="40" r="34" fill="#141512"/><text x="40" y="54" text-anchor="middle" font-family="Geist, Arial, sans-serif" font-size="40" font-weight="700" fill="#F5F6EE">J</text><text x="90" y="55" font-family="Geist, Arial, sans-serif" font-size="44" font-weight="700" fill="#141512">Jumo</text></svg>`
const enDonnees = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

// L'interface garde exactement le look de MutinyBIM (couleurs, polices) : seule la marque change,
// car le nom, le logo et l'icône MUTINY ne peuvent pas être repris par un fork.
export const JUMO_THEME: MutinyThemeOverrides = {
  id: 'jumo',
  brand: { productName: 'Jumo', iconUrl: enDonnees(ICONE), logoUrl: enDonnees(LOGO) },
}
