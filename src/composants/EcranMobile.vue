<script setup lang="ts">
/**
 * MVP : écran affiché à la place de l'application sur un téléphone (moins de
 * 768 px de large). Le plan de chargement demande un écran plus grand : on
 * propose la landing, ou de continuer quand même (redemandé à chaque ouverture).
 */
import { onMounted } from 'vue'
import LienBouton from '@/composants/LienBouton.vue'
import Bouton from '@/composants/Bouton.vue'
import LogoPilpoil from '@/composants/LogoPilpoil.vue'
import { textes } from '@/textes/fr'
import { suivre } from '@/donnees/mesure'

defineProps<{ landing: string }>()
const emit = defineEmits<{ continuer: [] }>()

onMounted(() => {
  suivre('mvp_ecran_telephone')
})

function continuer() {
  suivre('mvp_telephone_continue')
  emit('continuer')
}
</script>

<template>
  <main class="mobile">
    <div class="mobile__logo"><LogoPilpoil /></div>
    <h1 class="mobile__titre">{{ textes.landing.mobile.titre }}</h1>
    <p class="mobile__texte">{{ textes.landing.mobile.texte }}</p>
    <div class="mobile__actions">
      <LienBouton
        :vers="landing"
        externe
        variante="principal"
        taille="grande"
        @click="suivre('mvp_telephone_vers_landing')"
      >
        {{ textes.landing.mobile.aller }}
      </LienBouton>
      <Bouton variante="secondaire" taille="grande" @click="continuer">
        {{ textes.landing.mobile.continuer }}
      </Bouton>
    </div>
  </main>
</template>

<style scoped>
.mobile {
  display: flex;
  flex-direction: column;
  gap: var(--espace-5);
  min-height: 100dvh;
  padding: var(--espace-7) var(--espace-6);
  background: var(--fond-page);
}

.mobile__logo {
  display: flex;
  align-self: flex-start;
  padding: var(--espace-3) var(--espace-4);
  color: var(--surface);
  background: var(--marque);
  border-radius: var(--rayon-controle);
}

.mobile__titre {
  margin: 0;
  font: var(--typo-titre-page);
  color: var(--encre);
}

.mobile__texte {
  margin: 0;
  font: var(--typo-corps);
  color: var(--texte-fort);
}

.mobile__actions {
  display: flex;
  flex-direction: column;
  gap: var(--espace-3);
}

.mobile__actions > * {
  justify-content: center;
}
</style>
