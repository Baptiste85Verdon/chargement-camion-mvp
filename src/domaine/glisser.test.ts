import { describe, expect, it } from 'vitest'
import { axesVue, garderDansLaCaisse, poseGlissee, positionGlissee } from './glisser'
import type { Camion, Placement, Unite } from './types'

const camion: Camion = { longueur: 7200, largeur: 2400, hauteur: 2500 }

function colis(id: string): Unite {
  return {
    id,
    commandeRang: 1,
    dims: { l: 1200, w: 1000, h: 1000 },
    poids: 500,
    fragile: false,
    porteur: true,
    orientations: ['aPlat'],
  }
}

const poser = (uniteId: string, x: number, y: number, z: number, rang = 1): Placement => ({
  uniteId,
  x,
  y,
  z,
  orientation: 'aPlat',
  rang,
})

const unites = [colis('P1'), colis('Q')]
/** P1 au fond, contre la paroi gauche ; Q est l'article qu'on glisse. */
const plan = [poser('P1', 0, 0, 0, 1), poser('Q', 3000, 1000, 0, 2)]
const departQ = { x: 3000, y: 1000, z: 0, orientation: 'aPlat' as const }
const sansAimant = { active: false, seuil: 0 }

describe('glisser-déposer (cahier technique 5.1, 5.2)', () => {
  it('suit les mêmes axes et sens que les flèches du clavier', () => {
    expect(axesVue('dessus')).toEqual({
      horizontal: { axe: 'x', sens: 1 },
      vertical: { axe: 'y', sens: 1 },
    })
    // Vue droite : le fond est à droite, la droite de l'écran rapproche du fond.
    expect(axesVue('droite').horizontal).toEqual({ axe: 'x', sens: -1 })
    expect(axesVue('gauche').vertical).toEqual({ axe: 'z', sens: 1 })
  })

  it('déplace sur les deux axes de la vue et laisse le troisième', () => {
    // Vue de côté gauche : x à l'horizontale, z vers le haut. Monter à l'écran = dy négatif.
    expect(positionGlissee({ x: 100, y: 200, z: 0 }, 'gauche', 500, -300)).toEqual({
      x: 600,
      y: 200,
      z: 300,
    })
  })

  it('arrondit au millimètre entier', () => {
    expect(positionGlissee({ x: 0, y: 0, z: 0 }, 'dessus', 10.6, 3.2)).toEqual({
      x: 11,
      y: -3,
      z: 0,
    })
  })

  it('aimante sur les axes de la vue quand l’aimantation est active', () => {
    // Q glissé à 15 mm de la paroi gauche (y = 15) : il s'y colle.
    const pose = poseGlissee(
      plan,
      'Q',
      departQ,
      'dessus',
      0,
      985,
      { active: true, seuil: 30 },
      unites,
      camion,
    )
    expect(pose).toEqual({ x: 3000, y: 0, z: 0, orientation: 'aPlat' })
  })

  it('ne colle rien quand l’aimantation est coupée', () => {
    const pose = poseGlissee(plan, 'Q', departQ, 'dessus', 0, 985, sansAimant, unites, camion)
    expect(pose.y).toBe(15)
  })

  it('pose l’article au plus bas en vue de dessus (décision 2)', () => {
    // Q glissé au-dessus de P1 : il se pose sur son dessus, à 1 000 mm.
    const pose = poseGlissee(plan, 'Q', departQ, 'dessus', -3000, 1000, sansAimant, unites, camion)
    expect(pose).toEqual({ x: 0, y: 0, z: 1000, orientation: 'aPlat' })
  })

  it('garde l’orientation de départ', () => {
    const pose = poseGlissee(plan, 'Q', departQ, 'gauche', 100, 0, sansAimant, unites, camion)
    expect(pose.orientation).toBe('aPlat')
  })

  it('MVP : tiré contre une paroi, l’article s’y arrête au lieu de sortir de la caisse', () => {
    expect(
      garderDansLaCaisse({ x: -300, y: 2000, z: 0 }, { x: 1200, y: 1000, z: 1000 }, camion),
    ).toEqual({ x: 0, y: 1400, z: 0 })
    // Q glissé bien au-delà de la paroi gauche (y négatif) : il reste collé à y = 0.
    const pose = poseGlissee(plan, 'Q', departQ, 'dessus', 0, 3000, sansAimant, unites, camion)
    expect(pose.y).toBe(0)
  })

  it('MVP : en vue de côté, Q monté au-dessus de P1 se pose dessus, d’un seul geste', () => {
    // Vue gauche : x à l'horizontale, z vers le haut. Q part de x = 3000 au plancher,
    // on le tire au-dessus de P1 (x = 0) et un peu plus haut que son dessus (1 000 mm).
    // Q est déjà à y = 1000 et P1 couvre y de 0 à 1000 : on le met d'abord en face.
    const enFace = { ...departQ, y: 0 }
    const pose = poseGlissee(plan, 'Q', enFace, 'gauche', -3000, -1100, sansAimant, unites, camion)
    expect(pose).toEqual({ x: 0, y: 0, z: 1000, orientation: 'aPlat' })
  })

  it('MVP : en vue de côté, lâché en l’air sans rien dessous, l’article retombe au plancher', () => {
    const pose = poseGlissee(plan, 'Q', departQ, 'gauche', 500, -800, sansAimant, unites, camion)
    expect(pose.z).toBe(0)
  })
})
