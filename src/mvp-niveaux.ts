// Choix du niveau, première page du MVP : chaque testeur arrive sur des
// livraisons à sa mesure (jeu de démonstration, supabase/seed-mvp.sql).

export type Niveau = 'decouverte' | 'occasionnel' | 'quotidien'

export interface LivraisonProposee {
  /** Référence de la tournée dans le jeu de démonstration. */
  reference: string
  titre: string
  description: string
}

export interface DefinitionNiveau {
  niveau: Niveau
  titre: string
  description: string
  livraisons: LivraisonProposee[]
}

export const NIVEAUX: readonly DefinitionNiveau[] = [
  {
    niveau: 'decouverte',
    titre: 'Je découvre',
    description: 'Vous n’avez jamais chargé de camion, ou rarement.',
    livraisons: [
      {
        reference: 'T-2026-203',
        titre: 'Une petite livraison',
        description:
          '3 commandes, des fenêtres, des plaques et une palette : pour comprendre le principe.',
      },
      {
        reference: 'T-2026-208',
        titre: 'À vous de finir',
        description:
          'Le camion est presque chargé : glissez les deux derniers articles à leur place.',
      },
    ],
  },
  {
    niveau: 'occasionnel',
    titre: 'Je charge de temps en temps',
    description: 'Vous connaissez le quai, sans en faire votre quotidien.',
    livraisons: [
      {
        reference: 'T-2026-201',
        titre: 'Sept commandes dans l’ordre',
        description: 'Ce qui est livré en premier doit sortir en premier.',
      },
      {
        reference: 'T-2026-207',
        titre: 'Douze articles bien rangés, un à placer',
        description:
          'Palettes, plaques, bottes et fenêtres de toit : trouvez la place de la dernière palette.',
      },
      {
        reference: 'T-2026-209',
        titre: 'Trois articles à caser',
        description:
          'Le camion est bien entamé : placez les trois articles de la première commande.',
      },
      {
        reference: 'T-2026-204',
        titre: 'Une livraison lourde',
        description: 'Parpaings, ciment, plaques : le poids compte.',
      },
    ],
  },
  {
    niveau: 'quotidien',
    titre: 'Je charge tous les jours',
    description: 'Le chargement, c’est votre métier.',
    livraisons: [
      {
        reference: 'T-2026-206',
        titre: 'Un camion plein',
        description: '4 commandes, 34 articles : il faut tout faire tenir.',
      },
      {
        reference: 'T-2026-205',
        titre: 'Une grosse tournée',
        description: '25 commandes dans la même journée.',
      },
      {
        reference: 'T-2026-202',
        titre: 'Ça ne rentre pas',
        description: 'Trop de marchandise : que reporter à la tournée suivante ?',
      },
    ],
  },
]

export function trouverNiveau(valeur: unknown): DefinitionNiveau | null {
  return NIVEAUX.find((n) => n.niveau === valeur) ?? null
}
