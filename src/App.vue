<script setup lang="ts">
import LogoPilpoil from '@/composants/LogoPilpoil.vue'
import EcranMobile from '@/composants/EcranMobile.vue'
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import BandeauMesure from '@/composants/BandeauMesure.vue'
import ModuleRetour from '@/composants/ModuleRetour.vue'
import { lireConfigRetours } from '@/donnees/retours'
import { MVP } from '@/mvp'
import { sectionDe } from '@/router'
import { useAttente } from '@/stores/attente'
import { utiliserDepots } from '@/stores/depots'
import { textes } from '@/textes/fr'
import Badge from '@/composants/Badge.vue'

/**
 * Entrées de la navigation principale (captures 01, 07, 09). La liste
 * d'attente porte le nombre de ses éléments (badge).
 */
// MVP : un seul onglet, le choix du niveau ; tournées et liste d'attente restent dans le code.
// MVP : lien vers la landing, et écran d'accueil propre au téléphone (< 768 px).
const landing = MVP ? (import.meta.env.VITE_LANDING_URL ?? '') : ''
// Pas de mémoire du choix : la question revient à chaque ouverture ou rechargement,
// et à chaque retour au choix du niveau (voir plus bas).
const continuerSurTelephone = ref(false)
const telephone =
  typeof window !== 'undefined' && window.matchMedia?.('(max-width: 767px)').matches === true
function continuer() {
  continuerSurTelephone.value = true
}
const ecranMobile = computed(() => Boolean(landing) && telephone && !continuerSurTelephone.value)

const entrees: { libelle: string; vers: string; badge?: boolean }[] = MVP
  ? [{ libelle: textes.niveau.navigation, vers: '/' }]
  : [
      { libelle: textes.navigation.tournees, vers: '/' },
      { libelle: textes.navigation.catalogue, vers: '/catalogue' },
      { libelle: textes.navigation.camions, vers: '/camions' },
      { libelle: textes.navigation.attente, vers: '/attente', badge: true },
    ]

/**
 * L'onglet de la section reste actif sur ses sous-pages. aria-current vaut
 * « page » sur la page de l'onglet elle-même, « true » sur une sous-page :
 * le lien mène à la section où l'on se trouve, pas à la page affichée.
 */
const routeCourante = useRoute()
// MVP sur téléphone : revenir au choix du niveau repose la question.
watch(
  () => routeCourante.path,
  (chemin, avant) => {
    if (telephone && chemin === '/' && avant !== undefined && avant !== '/') {
      continuerSurTelephone.value = false
    }
  },
)
const section = computed(() => sectionDe(routeCourante.path))
const ariaCurrent = (vers: string) =>
  routeCourante.path === vers ? 'page' : section.value === vers ? 'true' : undefined

const depots = utiliserDepots()
const attente = useAttente()
onMounted(() => attente.actualiser(depots))

const retoursActifs = lireConfigRetours() !== null
</script>

<template>
  <template v-if="ecranMobile">
    <EcranMobile :landing="landing" @continuer="continuer" />
    <BandeauMesure />
  </template>
  <template v-else>
    <header class="entete">
      <RouterLink to="/" class="entete__nom" :aria-label="textes.application.nom">
        <LogoPilpoil />
      </RouterLink>
      <nav class="entete__navigation" :aria-label="textes.navigation.nom">
        <ul class="navigation">
          <li v-for="entree in entrees" :key="entree.vers">
            <RouterLink
              :to="entree.vers"
              class="navigation__lien"
              :class="{ 'navigation__lien--active': section === entree.vers }"
              active-class=""
              exact-active-class=""
              :aria-current="ariaCurrent(entree.vers)"
            >
              {{ entree.libelle }}
              <Badge v-if="entree.badge && attente.nombre">
                <span aria-hidden="true">{{ attente.nombre }}</span>
                <span class="visuellement-cache">{{
                  textes.navigation.attenteNombre(attente.nombre)
                }}</span>
              </Badge>
            </RouterLink>
          </li>
        </ul>
        <a v-if="landing" :href="landing" class="navigation__lien navigation__lien--landing">
          {{ textes.landing.lien }}
        </a>
      </nav>
      <span v-if="!MVP" class="entete__societe">{{ textes.application.societe }}</span>
    </header>
    <main class="contenu" :class="{ 'contenu--retours': retoursActifs }">
      <!--
      La clé recrée la page quand le chemin change : passer de « Nouvel
      article » à la fiche enregistrée repart d'un état propre.
    -->
      <RouterView v-slot="{ Component, route }">
        <component :is="Component" :key="route.path" />
      </RouterView>
    </main>
    <ModuleRetour />
    <BandeauMesure />
  </template>
</template>

<style scoped>
.entete {
  display: flex;
  gap: var(--espace-7);
  align-items: stretch;
  min-height: var(--cible-principale);
  padding: 0 var(--espace-7);
  background: var(--marque);
}

/* En-tête bleu du logo, comme la landing : logo blanc, liens clairs. */
.entete__nom {
  display: flex;
  align-self: center;
  padding: var(--espace-2) 0;
  color: var(--surface);
}

.entete__navigation {
  display: flex;
  flex: 1;
}

.navigation {
  display: flex;
  gap: var(--espace-2);
  padding: 0;
  margin: 0;
  list-style: none;
}

.navigation li {
  display: flex;
}

/* Lien actif : texte appuyé et trait `encre` en bas, pas seulement une couleur. */
.navigation__lien {
  display: flex;
  gap: var(--espace-2);
  align-items: center;
  padding: var(--espace-3) var(--espace-3);
  font: var(--typo-bouton);
  color: var(--marque-texte);
  text-decoration: none;
  border-bottom: 3px solid transparent;
}

.navigation__lien:hover {
  color: var(--surface);
  background: var(--marque-survol);
}

/* Lien actif : texte blanc et barre orange en bas, pas seulement une couleur. */
.navigation__lien--landing {
  margin-left: auto;
}

.navigation__lien--active {
  color: var(--surface);
  border-bottom-color: var(--principal);
}

.entete__nom:focus-visible,
.navigation__lien:focus-visible {
  outline: var(--focus) solid var(--surface);
  outline-offset: var(--focus);
}

.entete__societe {
  align-self: center;
  font: var(--typo-legende);
  color: var(--marque-texte);
}

.contenu {
  padding: var(--espace-6) var(--espace-7);
}

/* Place pour le bouton « Signaler » fixé en bas à droite : il ne cache rien en fin de page. */
.contenu--retours {
  padding-bottom: calc(var(--cible-principale) + 2 * var(--espace-7));
}
</style>
