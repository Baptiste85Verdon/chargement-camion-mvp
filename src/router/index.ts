import { MVP, REDIRECTIONS_MVP, pageVisible } from '@/mvp'
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import PageAccueil from '@/pages/PageAccueil.vue'

/** Une route par page de l'arborescence (cahier fonctionnel). */
export const routes: RouteRecordRaw[] = [
  // MVP : l'accueil est le choix du niveau ; la liste des tournées passe à /tournees.
  {
    path: '/',
    name: 'accueil',
    component: MVP ? () => import('@/pages/PageNiveau.vue') : PageAccueil,
  },
  { path: '/tournees', name: 'tournees', component: PageAccueil },
  // Référentiels (étape 8) : chargés à la demande, au premier passage.
  { path: '/catalogue', name: 'catalogue', component: () => import('@/pages/PageCatalogue.vue') },
  {
    path: '/catalogue/nouveau',
    name: 'nouvel-article',
    component: () => import('@/pages/PageFicheArticle.vue'),
  },
  {
    path: '/catalogue/:id',
    name: 'fiche-article',
    component: () => import('@/pages/PageFicheArticle.vue'),
    props: true,
  },
  { path: '/camions', name: 'camions', component: () => import('@/pages/PageCamions.vue') },
  {
    path: '/camions/nouveau',
    name: 'nouveau-camion',
    component: () => import('@/pages/PageFicheCamion.vue'),
  },
  {
    path: '/camions/:id',
    name: 'fiche-camion',
    component: () => import('@/pages/PageFicheCamion.vue'),
    props: true,
  },
  // Tournées et commandes (étape 9).
  {
    path: '/tournees/:id',
    name: 'preparation',
    component: () => import('@/pages/PagePreparation.vue'),
    props: true,
  },
  // Plan de chargement (étape 10).
  {
    path: '/tournees/:id/plan',
    name: 'plan',
    component: () => import('@/pages/PagePlan.vue'),
    props: true,
  },
  // Mode quai (cahier fonctionnel 4.5).
  {
    path: '/tournees/:id/quai',
    name: 'quai',
    component: () => import('@/pages/PageQuai.vue'),
    props: true,
  },
  {
    path: '/tournees/:tourneeId/commandes/nouvelle',
    name: 'nouvelle-commande',
    component: () => import('@/pages/PageSaisieExpress.vue'),
    props: true,
  },
  {
    path: '/tournees/:tourneeId/commandes/:commandeId',
    name: 'commande',
    component: () => import('@/pages/PageSaisieExpress.vue'),
    props: true,
  },
  {
    path: '/attente',
    name: 'attente',
    component: () => import('@/pages/PageAttente.vue'),
    // `?tournee=<id>` : la tournée proposée d'avance pour l'affectation.
    props: (route) => ({
      tournee: typeof route.query.tournee === 'string' ? route.query.tournee : undefined,
    }),
  },
  // Vitrine des composants de base (étape 7), hors navigation ; chargée à la demande.
  { path: '/vitrine', name: 'vitrine', component: () => import('@/pages/PageVitrine.vue') },
]

/**
 * Section de la navigation principale d'un chemin : l'entrée à marquer
 * active. Les routes sont à plat (`/catalogue/:id` n'est pas une route
 * enfant de `/catalogue`) : Vue Router ne sait donc pas qu'une fiche
 * appartient au catalogue, on le déduit du chemin. Les tournées, leur
 * préparation, leurs commandes et leur plan relèvent de l'accueil (« / »).
 * `null` : page hors navigation (vitrine).
 */
export function sectionDe(chemin: string, mvp = MVP): string | null {
  // MVP : « / » est le choix du niveau ; les tournées ont leur propre onglet.
  if (mvp) {
    if (chemin === '/') return '/'
    if (chemin === '/tournees' || chemin.startsWith('/tournees/')) return '/tournees'
  }
  if (chemin === '/' || chemin === '/tournees' || chemin.startsWith('/tournees/')) return '/'
  const section = ['/catalogue', '/camions', '/attente'].find(
    (s) => chemin === s || chemin.startsWith(`${s}/`),
  )
  return section ?? null
}

export const routeur = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// MVP : une page masquée, saisie à la main, ramène à l'accueil (src/mvp.ts).
routeur.beforeEach((vers) => {
  if (!pageVisible(vers.name)) return { name: 'accueil' }
  const remplacee = MVP && typeof vers.name === 'string' ? REDIRECTIONS_MVP[vers.name] : undefined
  return remplacee ? { name: remplacee, params: vers.params } : true
})
