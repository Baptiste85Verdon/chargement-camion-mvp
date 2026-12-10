// Glisser-déposer d'un article dans une vue du plan (cahier technique 5.1, 5.2).
//
// Le glisser n'est qu'une autre façon de proposer une position : comme les
// flèches du clavier, il agit sur les deux axes que montre la vue, puis la
// position est aimantée, posée au plus bas en vue de dessus, et contrôlée par
// le validateur au lâcher (`deplacer`). Rien ici ne dit si la position est
// permise.
import { type Axe, aimanter, flecheVersPas } from './aimantation'
import { type Pose, type Position, poserAuPlusBas } from './ajustement'
import type { Vue } from './projection'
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
  let position = positionGlissee(depart, vue, dx, dy)
  if (aimantation.active) {
    position = aimanter(
      plan,
      uniteId,
      { ...position, orientation: depart.orientation },
      [horizontal.axe, vertical.axe],
      aimantation.seuil,
      unites,
      camion,
    )
  }
  if (vue === 'dessus') {
    position = {
      ...position,
      z: poserAuPlusBas(plan, uniteId, position, depart.orientation, unites),
    }
  }
  return { ...position, orientation: depart.orientation }
}
