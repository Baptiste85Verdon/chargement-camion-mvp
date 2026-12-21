// MVP : plans dessinés à la main pour certaines livraisons de démonstration.
// À la première ouverture (et à « Relancer le calcul »), ces livraisons
// reçoivent ce plan au lieu du calcul automatique : un exemple propre, sans
// trou, comme celui de la landing. Les dimensions des articles sont celles des
// lignes de commande (dimensions propres, supabase/seed-mvp.sql).
// Une unité absente du dessin attend dans la zone « Articles à placer » : le
// testeur la place lui-même, en la glissant dans le camion (5.7).

/** Une unité placée : commande (rang de livraison), ligne (1 = première), unité. */
export interface PlacementDessine {
  commande: number
  ligne: number
  unite: number
  x: number
  y: number
  rang: number
}

export const PLANS_DESSINES: Readonly<Record<string, readonly PlacementDessine[]>> = {
  // Douze articles bien rangés (niveau « de temps en temps »), camion 7 200 × 2 400.
  // Numéros = ordre de chargement, du fond vers les portes. y = 0 contre la paroi gauche.
  'T-2026-207': [
    { rang: 1, commande: 4, ligne: 1, unite: 1, x: 0, y: 1200 }, // palette de parpaings
    { rang: 2, commande: 4, ligne: 1, unite: 2, x: 0, y: 0 }, // palette de parpaings
    { rang: 3, commande: 4, ligne: 2, unite: 1, x: 1050, y: 0 }, // palette de ciment
    { rang: 4, commande: 3, ligne: 1, unite: 1, x: 1050, y: 1775 }, // panneaux OSB
    { rang: 5, commande: 3, ligne: 1, unite: 2, x: 1050, y: 1150 }, // panneaux OSB
    { rang: 6, commande: 3, ligne: 2, unite: 1, x: 2100, y: 575 }, // planches de douglas
    { rang: 7, commande: 3, ligne: 2, unite: 2, x: 2100, y: 0 }, // planches de douglas
    { rang: 8, commande: 2, ligne: 1, unite: 1, x: 3200, y: 2150 }, // chevrons
    { rang: 9, commande: 2, ligne: 1, unite: 2, x: 3200, y: 1900 }, // chevrons
    { rang: 10, commande: 2, ligne: 2, unite: 1, x: 3200, y: 1150 }, // fenêtre de toit
    { rang: 11, commande: 1, ligne: 1, unite: 1, x: 4500, y: 1150 }, // fenêtre de toit
    { rang: 12, commande: 1, ligne: 2, unite: 1, x: 5100, y: 0 }, // palette de tuiles
    // À placer : la palette de ciment de C1 (ligne 3), place libre côté portes.
  ],
  // À vous de finir (niveau débutant) : 6 articles rangés, 2 à placer (C1).
  'T-2026-208': [
    { rang: 1, commande: 3, ligne: 1, unite: 1, x: 0, y: 1200 }, // palette de parpaings
    { rang: 2, commande: 3, ligne: 1, unite: 2, x: 0, y: 0 }, // palette de parpaings
    { rang: 3, commande: 2, ligne: 1, unite: 1, x: 1050, y: 1775 }, // panneaux OSB
    { rang: 4, commande: 2, ligne: 1, unite: 2, x: 1050, y: 1150 }, // panneaux OSB
    { rang: 5, commande: 2, ligne: 2, unite: 1, x: 1050, y: 575 }, // planches de douglas
    { rang: 6, commande: 2, ligne: 2, unite: 2, x: 1050, y: 0 }, // planches de douglas
    // À placer : la fenêtre de toit et la palette de tuiles de C1.
  ],
  // Trois articles à caser (niveau « de temps en temps ») : 9 rangés, 3 à placer (C1).
  'T-2026-209': [
    { rang: 1, commande: 4, ligne: 1, unite: 1, x: 0, y: 1200 }, // palette de parpaings
    { rang: 2, commande: 4, ligne: 1, unite: 2, x: 0, y: 0 }, // palette de parpaings
    { rang: 3, commande: 3, ligne: 1, unite: 1, x: 1050, y: 1775 }, // panneaux OSB
    { rang: 4, commande: 3, ligne: 1, unite: 2, x: 1050, y: 1150 }, // panneaux OSB
    { rang: 5, commande: 3, ligne: 2, unite: 1, x: 1050, y: 575 }, // planches de douglas
    { rang: 6, commande: 3, ligne: 2, unite: 2, x: 1050, y: 0 }, // planches de douglas
    { rang: 7, commande: 2, ligne: 1, unite: 1, x: 3200, y: 2150 }, // chevrons
    { rang: 8, commande: 2, ligne: 1, unite: 2, x: 3200, y: 1900 }, // chevrons
    { rang: 9, commande: 2, ligne: 2, unite: 1, x: 3200, y: 1150 }, // fenêtre de toit
    // À placer : la fenêtre de toit, la palette de tuiles et la palette de ciment de C1.
  ],
}
