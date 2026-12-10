<script setup lang="ts">
/**
 * Bandeau d'accord pour la mesure d'audience (Microsoft Clarity) du MVP.
 * « Refuser » est aussi visible qu'« Accepter ». Une fois le choix fait, un
 * petit bouton « Cookies » en bas à gauche permet d'en changer.
 * Absent hors MVP (pas d'identifiant Clarity).
 */
import { nextTick, onMounted, ref, useId } from 'vue'
import { type ChoixMesure, appliquerChoix, lireChoix, lireIdClarity } from '@/donnees/mesure'
import { textes } from '@/textes/fr'
import Bouton from './Bouton.vue'

const t = textes.mesure
const id = lireIdClarity()
const titre = useId()
const ouvert = ref(false)
const bandeau = ref<HTMLElement | null>(null)

onMounted(() => {
  if (!id) return
  const choix = lireChoix()
  if (choix) appliquerChoix(choix, id)
  else ouvert.value = true
})

function choisir(choix: ChoixMesure) {
  if (!id) return
  appliquerChoix(choix, id)
  ouvert.value = false
}

async function rouvrir() {
  ouvert.value = true
  await nextTick()
  bandeau.value?.querySelector('button')?.focus()
}
</script>

<template>
  <template v-if="id">
    <section v-if="ouvert" ref="bandeau" class="mesure" :aria-labelledby="titre">
      <h2 :id="titre" class="mesure__titre">{{ t.titre }}</h2>
      <p class="mesure__texte">{{ t.texte }}</p>
      <div class="mesure__actions">
        <Bouton @click="choisir('refuse')">{{ t.refuser }}</Bouton>
        <Bouton @click="choisir('accepte')">{{ t.accepter }}</Bouton>
      </div>
    </section>
    <button v-else type="button" class="mesure__rouvrir" @click="rouvrir">
      {{ t.cookies }}
    </button>
  </template>
</template>

<style scoped>
.mesure {
  position: fixed;
  bottom: var(--espace-5);
  left: var(--espace-5);
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: var(--espace-3);
  width: min(440px, calc(100vw - 2 * var(--espace-5)));
  padding: var(--espace-5);
  background: var(--surface);
  border: 1px solid var(--bordure);
  border-radius: var(--rayon-carte);
  box-shadow: var(--ombre-flottant);
}

.mesure__titre {
  margin: 0;
  font: var(--typo-titre-section);
}

.mesure__texte {
  margin: 0;
  font: var(--typo-corps);
  color: var(--texte-fort);
}

.mesure__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--espace-3);
}

.mesure__rouvrir {
  position: fixed;
  bottom: var(--espace-2);
  left: var(--espace-2);
  z-index: 20;
  min-height: var(--espace-6);
  padding: 0 var(--espace-2);
  font: var(--typo-legende);
  color: var(--texte-doux);
  text-decoration: underline;
  cursor: pointer;
  background: var(--fond-page);
  border: 0;
  border-radius: var(--rayon-controle);
}
</style>
