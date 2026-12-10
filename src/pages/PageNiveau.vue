<script setup lang="ts">
/**
 * Première page du MVP : le testeur choisit son niveau, puis une livraison
 * adaptée. Le niveau est dans l'adresse (`/?niveau=quotidien`) : « Accueil »
 * ou le nom de l'application ramènent ici, et le retour arrière du
 * navigateur retrouve le choix.
 */
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import type { Tournee } from '@/domaine/modele'
import { type Niveau, NIVEAUX, trouverNiveau } from '@/mvp-niveaux'
import { utiliserDepots } from '@/stores/depots'
import { textes } from '@/textes/fr'
import Icone from '@/composants/Icone.vue'

const t = textes.niveau
const route = useRoute()
const routeur = useRouter()
const depots = utiliserDepots()

const tournees = ref<Tournee[]>([])
onMounted(async () => {
  tournees.value = await depots.tournees.lister()
})

const choisi = computed(() => trouverNiveau(route.query.niveau))
const livraisons = computed(() =>
  (choisi.value?.livraisons ?? []).map((l) => ({
    ...l,
    tournee: tournees.value.find((tr) => tr.reference === l.reference) ?? null,
  })),
)

function choisir(niveau: Niveau) {
  routeur.replace({ query: { niveau } })
}
</script>

<template>
  <div class="niveau">
    <header class="niveau__entete">
      <h1 class="niveau__titre">{{ t.titre }}</h1>
      <p class="niveau__intro">{{ t.intro }}</p>
    </header>

    <fieldset class="niveau__choix">
      <legend class="visuellement-cache">{{ t.legende }}</legend>
      <button
        v-for="n in NIVEAUX"
        :key="n.niveau"
        type="button"
        class="niveau__option"
        :aria-pressed="choisi?.niveau === n.niveau"
        @click="choisir(n.niveau)"
      >
        <span class="niveau__option-titre">
          <Icone v-if="choisi?.niveau === n.niveau" nom="coche" :taille="20" />
          {{ n.titre }}
        </span>
        <span class="niveau__option-texte">{{ n.description }}</span>
      </button>
    </fieldset>

    <section v-if="choisi" class="niveau__livraisons" aria-labelledby="titre-livraisons">
      <h2 id="titre-livraisons" class="niveau__sous-titre">{{ t.livraisons }}</h2>
      <ul class="niveau__liste">
        <li v-for="l in livraisons" :key="l.reference" class="niveau__livraison">
          <div>
            <p class="niveau__livraison-titre">{{ l.titre }}</p>
            <p class="niveau__livraison-texte">{{ l.description }}</p>
            <p class="niveau__reference donnees">{{ l.reference }}</p>
          </div>
          <RouterLink
            v-if="l.tournee"
            :to="`/tournees/${l.tournee.id}/plan`"
            class="niveau__ouvrir"
            :aria-label="t.ouvrirLong(l.titre)"
          >
            {{ t.ouvrir }} <Icone nom="chevron-droite" :taille="20" />
          </RouterLink>
        </li>
      </ul>
    </section>

    <p class="niveau__toutes">
      <RouterLink to="/tournees">{{ t.toutes }}</RouterLink>
    </p>
  </div>
</template>

<style scoped>
.niveau {
  display: flex;
  flex-direction: column;
  gap: var(--espace-6);
  max-width: 960px;
}

.niveau__entete {
  display: flex;
  flex-direction: column;
  gap: var(--espace-2);
}

.niveau__titre {
  margin: 0;
  font: var(--typo-titre-page);
  letter-spacing: var(--typo-titre-page-interlettrage);
}

.niveau__intro {
  margin: 0;
  font: var(--typo-corps);
  color: var(--texte-doux);
}

.niveau__choix {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--espace-4);
  padding: 0;
  margin: 0;
  border: 0;
}

.niveau__option {
  display: flex;
  flex-direction: column;
  gap: var(--espace-2);
  align-items: flex-start;
  padding: var(--espace-5);
  text-align: left;
  cursor: pointer;
  background: var(--surface);
  border: 1px solid var(--bordure-controle);
  border-radius: var(--rayon-carte);
}

.niveau__option:hover {
  background: var(--surface-survol);
}

.niveau__option[aria-pressed='true'] {
  border: 2px solid var(--action);
  background: var(--info-fond);
}

.niveau__option-titre {
  display: inline-flex;
  gap: var(--espace-2);
  align-items: center;
  font: var(--typo-titre-section);
  color: var(--encre);
}

.niveau__option-texte {
  font: var(--typo-corps);
  color: var(--texte-fort);
}

.niveau__livraisons {
  display: flex;
  flex-direction: column;
  gap: var(--espace-4);
}

.niveau__sous-titre {
  margin: 0;
  font: var(--typo-titre-section);
}

.niveau__liste {
  display: flex;
  flex-direction: column;
  gap: var(--espace-3);
  padding: 0;
  margin: 0;
  list-style: none;
}

.niveau__livraison {
  display: flex;
  gap: var(--espace-5);
  align-items: center;
  justify-content: space-between;
  padding: var(--espace-4) var(--espace-5);
  background: var(--surface);
  border: 1px solid var(--bordure);
  border-radius: var(--rayon-carte);
}

.niveau__livraison p {
  margin: 0;
}

.niveau__livraison-titre {
  font: var(--typo-titre-article);
}

.niveau__livraison-texte {
  font: var(--typo-corps);
  color: var(--texte-fort);
}

.niveau__reference {
  font: var(--typo-donnees);
  color: var(--texte-doux);
}

.niveau__ouvrir {
  display: inline-flex;
  flex: none;
  gap: var(--espace-1);
  align-items: center;
  min-height: var(--cible-principale);
  padding: 0 var(--espace-4);
  font: var(--typo-bouton-principal);
  color: var(--surface);
  text-decoration: none;
  background: var(--encre);
  border-radius: var(--rayon-controle);
}

.niveau__ouvrir:hover {
  background: var(--encre-survol);
}

.niveau__toutes {
  margin: 0;
  font: var(--typo-corps);
}

.niveau__toutes a {
  color: var(--action);
}
</style>
