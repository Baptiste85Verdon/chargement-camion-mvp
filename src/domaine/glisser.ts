// Glisser-déposer d'un article dans une vue du plan (cahier technique 5.1, 5.2).
//
// Le glisser n'est qu'une autre façon de proposer une position : comme les
// flèches du clavier, il agit sur les deux axes que montre la vue, puis la
// position est aimantée, posée au plus bas en vue de dessus, et contrôlée par
// le validateur au lâcher (`deplacer`). Rien ici ne dit si la position est
// permise.
import { type Axe, aimanter, flecheVersPas } from './aimantation'
import { type Pose, type Position, poserAuPlusBas } from './ajustement'
import { boiteDe, recouvrement, trouverUnite } from './geometrie'
import { projeterBoite, type Vue } from './projection'
import type { Camion, Placement, Unite } from './types'

/** Les deux axes que montre une vue, avec le sens d'un mouvement vers la droite et vers le haut de l'écran. */
export function axesVue(vue: Vue): {
  horizontal: { axe: Axe; sens: 1 | -1 }
  vertical: { axe: Axe; sens: 1 | -1 }
} {
  // `flecheVersPas` connaît déjà le sens de chaque vue (tableau de 5.8).
  const horizontal = flecheVersPas(vue, 'ArrowRight')
  const vertical = flecheVersPas(vue, 'ArrowUp')
  if (!horizontal || !vertical) throw new Error(`Vue inconnue : ${vue}`)
  return { horizontal, vertical }
}

/**
 * La position où un glisser amène l'article, sans aimantation :
 * `dx` et `dy` sont le chemin parcouru à l'écran depuis le début du geste,
 * en millimètres de la vue (vers la droite et vers le bas de l'écran, comme
 * les coordonnées du pointeur). Arrondie au millimètre entier.
 */
export function positionGlissee(depart: Position, vue: Vue, dx: number, dy: number): Position {
  const { horizontal, vertical } = axesVue(vue)
  const position: Position = { x: depart.x, y: depart.y, z: depart.z }
  position[horizontal.axe] = Math.round(depart[horizontal.axe] + horizontal.sens * dx)
  // L'écran descend quand dy grandit : vers le haut, c'est -dy.
  position[vertical.axe] = Math.round(depart[vertical.axe] - vertical.sens * dy)
  return position
}

/** Dimensions de l'article dans son orientation, sur x, y et z. */
function encombrement(
  uniteId: string,
  pose: Pick<Pose, 'orientation' | 'pivote'>,
  unites: Unite[],
) {
  const b = boiteDe(
    { uniteId, x: 0, y: 0, z: 0, orientation: pose.orientation, pivote: pose.pivote, rang: 0 },
    trouverUnite(uniteId, unites),
  )
  return { x: b.x1, y: b.y1, z: b.z1 }
}

/**
 * MVP : l'article glissé reste dans la caisse. Tiré contre une paroi, il
 * s'y arrête au lieu d'être refusé « hors de la caisse ».
 */
export function garderDansLaCaisse(
  position: Position,
  dims: { x: number; y: number; z: number },
  camion: Camion,
): Position {
  const borner = (v: number, max: number) => Math.min(Math.max(v, 0), Math.max(0, max))
  return {
    x: borner(position.x, camion.longueur - dims.x),
    y: borner(position.y, camion.largeur - dims.y),
    z: borner(position.z, camion.hauteur - dims.z),
  }
}

/**
 * MVP : dans une vue de côté, l'article lâché en l'air retombe sur le
 * support le plus haut qui se trouve sous lui, sans dépasser la hauteur où
 * on le tient (plus un seuil, pour le poser sur un colis visé de près).
 * Ainsi, monter une caisse sur un autre colis se fait d'un seul geste.
 */
export function poserSousLePointeur(
  plan: Placement[],
  uniteId: string,
  position: Position,
  orientation: Pose['orientation'],
  seuil: number,
  unites: Unite[],
  pivote = false,
): number {
  const emprise = boiteDe(
    { uniteId, ...position, z: 0, orientation, pivote, rang: 0 },
    trouverUnite(uniteId, unites),
  )
  let z = 0
  for (const autre of plan) {
    if (autre.uniteId === uniteId) continue
    const b = boiteDe(autre, trouverUnite(autre.uniteId, unites))
    const dessous =
      recouvrement(emprise.x0, emprise.x1, b.x0, b.x1) > 0 &&
      recouvrement(emprise.y0, emprise.y1, b.y0, b.y1) > 0
    if (dessous && b.z1 <= position.z + seuil) z = Math.max(z, b.z1)
  }
  return z
}

/**
 * La pose proposée pendant le glisser (5.2) : la position glissée, aimantée
 * sur les deux axes de la vue si l'aimantation est active (seuil en mm), puis
 * posée au plus bas en vue de dessus (décision 2 du prototype 2).
 */
export function poseGlissee(
  plan: Placement[],
  uniteId: string,
  depart: Pose,
  vue: Vue,
  dx: number,
  dy: number,
  aimantation: { active: boolean; seuil: number },
  unites: Unite[],
  camion: Camion,
): Pose {
  const { horizontal, vertical } = axesVue(vue)
  const dims = encombrement(uniteId, depart, unites)
  let position = garderDansLaCaisse(positionGlissee(depart, vue, dx, dy), dims, camion)
  if (aimantation.active) {
    position = aimanter(
      plan,
      uniteId,
      { ...position, orientation: depart.orientation, pivote: depart.pivote },
      [horizontal.axe, vertical.axe],
      aimantation.seuil,
      unites,
      camion,
    )
  }
  if (vue === 'dessus') {
    position = {
      ...position,
      z: poserAuPlusBas(plan, uniteId, position, depart.orientation, unites, depart.pivote),
    }
  } else {
    // Vues de côté : l'article retombe sur ce qui est sous lui (MVP).
    position = {
      ...position,
      z: poserSousLePointeur(
        plan,
        uniteId,
        position,
        depart.orientation,
        Math.max(aimantation.seuil, dims.z / 2),
        unites,
        depart.pivote,
      ),
    }
  }
  return {
    ...position,
    orientation: depart.orientation,
    ...(depart.pivote ? { pivote: true } : {}),
  }
}

/**
 * La pose d'un article de la zone « Articles à placer » glissé dans une vue
 * (5.7) : centré sous le pointeur (`point`, en mm de la vue, depuis son coin
 * en haut à gauche), gardé dans la caisse, aimanté, puis posé au plus bas en
 * vue de dessus ou retombé sur ce qui est dessous dans les vues de côté —
 * comme un glisser depuis le camion. Rien ici ne dit si la pose est permise.
 */
export function poseDepuisLaZone(
  plan: Placement[],
  uniteId: string,
  depart: Pick<Pose, 'orientation' | 'pivote'>,
  vue: Vue,
  point: { x: number; y: number },
  aimantation: { active: boolean; seuil: number },
  unites: Unite[],
  camion: Camion,
): Pose {
  const origine: Pose = {
    x: 0,
    y: 0,
    z: 0,
    orientation: depart.orientation,
    ...(depart.pivote ? { pivote: true } : {}),
  }
  const unite = trouverUnite(uniteId, unites)
  const { rect } = projeterBoite(boiteDe({ uniteId, ...origine, rang: 0 }, unite), camion, vue)
  const dx = point.x - (rect.x + rect.largeur / 2)
  const dy = point.y - (rect.y + rect.hauteur / 2)
  return poseGlissee(plan, uniteId, origine, vue, dx, dy, aimantation, unites, camion)
}
