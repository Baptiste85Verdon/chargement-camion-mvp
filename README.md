# Plan de chargement — MVP du challenge Lean Startup

Version de démonstration, issue du projet personnel `chargement_camion`.
Elle ne garde que le parcours principal :

1. choisir les commandes d'une tournée (et en ajouter depuis la liste d'attente) ;
2. lancer le calcul du plan ;
3. l'ajuster : glisser-déposer, clavier, changement d'orientation, recalcul, report ;
4. le dérouler sur le quai, étape par étape (**mode quai**, pensé pour tablette).

Le catalogue, les camions et la saisie des commandes restent dans le code mais
sont masqués (`src/mvp.ts`), pour que les améliorations du projet personnel se
récupèrent par une simple fusion.

```
npm run build:mvp   # construction du MVP (fichier .env.mvp) dans dist/
```

Données : dépôts en mémoire remplis avec `supabase/seed-mvp.sql` (55 commandes
autour de Nantes : tournée bien chargée, débordement, peu chargée, très
chargée, grosse livraison de 25 commandes, camion bien rempli avec 4 commandes
et 34 articles, 5 commandes en liste d'attente). Aucune base à brancher ; chaque
visiteur repart du même jeu en rechargeant la page.

---

# Plan de chargement

Application web qui calcule et affiche le plan de chargement d'un camion de livraison à caisse fermée, puis guide le chargement étape par étape sur le quai. Projet personnel, développé avec Claude Code à partir des documents de `docs/`.

- Ce que fait l'application : `docs/cahier-fonctionnel.md`
- Comment elle est construite : `docs/cahier-technique.md`
- Maquette de référence : `docs/maquettes/`
- Mise en route du poste : `docs/installation.md`
- Avancement : `docs/sessions-claude-code.md`

Stack : Vue 3, TypeScript, Vite, Pinia, Supabase, Vitest, Playwright.
