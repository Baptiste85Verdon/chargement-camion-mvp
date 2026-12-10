<script setup lang="ts">
/**
 * Module « Signaler » du MVP, présent sur toutes les pages : un bouton fixe
 * en bas à droite ouvre une fenêtre (`<dialog>` natif) pour envoyer un bug,
 * un problème ou un commentaire. La page en cours est jointe au retour.
 *
 * Exception assumée à RG-22 (fenêtre seulement avant une action
 * irréversible) : c'est un outil de test du challenge, pas une fonction de
 * l'application, et il ne doit pas changer la page en cours.
 *
 * Absent quand la configuration manque (développement et tests).
 */
import { computed, nextTick, ref, useId } from 'vue'
import { useRoute } from 'vue-router'
import { type ErreursRetour, type TypeRetour, validerRetour } from '@/domaine/retour'
import { envoyerRetour, lireConfigRetours } from '@/donnees/retours'
import { textes } from '@/textes/fr'
import Bouton from './Bouton.vue'
import Icone from './Icone.vue'

const t = textes.retour
const config = lireConfigRetours()
const route = useRoute()

const fenetre = ref<HTMLDialogElement | null>(null)
const champMessage = ref<HTMLTextAreaElement | null>(null)
const ouvreur = ref<HTMLButtonElement | null>(null)
const id = useId()

const type = ref<TypeRetour>('bug')
const message = ref('')
const email = ref('')
const erreurs = ref<ErreursRetour>({})
const envoi = ref(false)
const etat = ref<'saisie' | 'envoye'>('saisie')
const echec = ref('')

const types = Object.entries(t.types) as [TypeRetour, string][]
const erreurMessage = computed(() =>
  erreurs.value.message ? t.erreurs.message[erreurs.value.message as 'vide' | 'tropLong'] : '',
)
const erreurEmail = computed(() => (erreurs.value.email ? t.erreurs.email.format : ''))

async function ouvrir() {
  etat.value = 'saisie'
  echec.value = ''
  erreurs.value = {}
  fenetre.value?.showModal()
  await nextTick()
  champMessage.value?.focus()
}

function fermer() {
  fenetre.value?.close()
}

function surFermeture() {
  if (etat.value === 'envoye') {
    message.value = ''
    email.value = ''
    type.value = 'bug'
  }
  ouvreur.value?.focus()
}

async function envoyer() {
  if (!config || envoi.value) return
  const retour = {
    type: type.value,
    message: message.value,
    email: email.value,
    page: route.fullPath,
  }
  erreurs.value = validerRetour(retour)
  if (erreurs.value.message) {
    champMessage.value?.focus()
    return
  }
  if (erreurs.value.email) {
    document.getElementById(`${id}-email`)?.focus()
    return
  }
  envoi.value = true
  echec.value = ''
  try {
    await envoyerRetour(retour, config)
    etat.value = 'envoye'
  } catch {
    echec.value = t.echec
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <template v-if="config">
    <button
      ref="ouvreur"
      type="button"
      class="retour__ouvrir"
      :aria-label="t.ouvrirLong"
      @click="ouvrir"
    >
      <Icone nom="info" :taille="20" />
      <span>{{ t.ouvrir }}</span>
    </button>

    <dialog ref="fenetre" class="retour" :aria-labelledby="`${id}-titre`" @close="surFermeture">
      <div class="retour__entete">
        <h2 :id="`${id}-titre`" class="retour__titre">{{ t.titre }}</h2>
        <button type="button" class="retour__fermer" :aria-label="t.fermer" @click="fermer">
          <Icone nom="fermer" :taille="20" />
        </button>
      </div>

      <template v-if="etat === 'envoye'">
        <p class="retour__merci" role="status"><Icone nom="coche" :taille="20" /> {{ t.merci }}</p>
        <div class="retour__actions">
          <Bouton variante="principal" @click="fermer">{{ t.fermer }}</Bouton>
        </div>
      </template>

      <form v-else class="retour__formulaire" novalidate @submit.prevent="envoyer">
        <p class="retour__intro">{{ t.intro }}</p>

        <fieldset class="retour__types">
          <legend class="retour__libelle">{{ t.type }}</legend>
          <label v-for="[valeur, libelle] in types" :key="valeur" class="retour__type">
            <input v-model="type" type="radio" :name="`${id}-type`" :value="valeur" />
            {{ libelle }}
          </label>
        </fieldset>

        <div class="retour__champ">
          <label :for="`${id}-message`" class="retour__libelle">{{ t.message }}</label>
          <p :id="`${id}-aide-message`" class="retour__aide">{{ t.aideMessage }}</p>
          <textarea
            :id="`${id}-message`"
            ref="champMessage"
            v-model="message"
            rows="5"
            maxlength="2000"
            :aria-invalid="erreurMessage ? 'true' : undefined"
            :aria-describedby="
              erreurMessage ? `${id}-aide-message ${id}-erreur-message` : `${id}-aide-message`
            "
          />
          <p v-if="erreurMessage" :id="`${id}-erreur-message`" class="retour__erreur">
            <Icone nom="erreur" :taille="16" /> {{ erreurMessage }}
          </p>
        </div>

        <div class="retour__champ">
          <label :for="`${id}-email`" class="retour__libelle">{{ t.email }}</label>
          <p :id="`${id}-aide-email`" class="retour__aide">{{ t.aideEmail }}</p>
          <input
            :id="`${id}-email`"
            v-model="email"
            type="email"
            autocomplete="email"
            :aria-invalid="erreurEmail ? 'true' : undefined"
            :aria-describedby="
              erreurEmail ? `${id}-aide-email ${id}-erreur-email` : `${id}-aide-email`
            "
          />
          <p v-if="erreurEmail" :id="`${id}-erreur-email`" class="retour__erreur">
            <Icone nom="erreur" :taille="16" /> {{ erreurEmail }}
          </p>
        </div>

        <p v-if="echec" class="retour__erreur" role="alert">
          <Icone nom="erreur" :taille="16" /> {{ echec }}
        </p>

        <div class="retour__actions">
          <Bouton type="button" @click="fermer">{{ t.annuler }}</Bouton>
          <Bouton type="submit" variante="principal" :disabled="envoi">
            {{ envoi ? t.envoi : t.envoyer }}
          </Bouton>
        </div>
      </form>
    </dialog>
  </template>
</template>

<style scoped>
.retour__ouvrir {
  position: fixed;
  right: var(--espace-5);
  bottom: var(--espace-5);
  z-index: 20;
  display: inline-flex;
  gap: var(--espace-2);
  align-items: center;
  min-height: var(--cible-principale);
  padding: 0 var(--espace-4);
  font: var(--typo-bouton);
  color: var(--surface);
  cursor: pointer;
  background: var(--marque);
  border: 0;
  border-radius: var(--rayon-controle);
  box-shadow: var(--ombre-flottant);
}

.retour__ouvrir:hover {
  background: var(--marque-survol);
}

.retour {
  width: min(520px, calc(100vw - 2 * var(--espace-5)));
  padding: var(--espace-6);
  color: var(--encre);
  background: var(--surface);
  border: 1px solid var(--bordure);
  border-radius: var(--rayon-carte);
  box-shadow: var(--ombre-flottant);
}

.retour::backdrop {
  background: var(--voile);
}

.retour__entete {
  display: flex;
  gap: var(--espace-4);
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: var(--espace-4);
}

.retour__titre {
  margin: 0;
  font: var(--typo-titre-section);
}

.retour__fermer {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: var(--cible-principale);
  height: var(--cible-principale);
  color: var(--encre);
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: var(--rayon-controle);
}

.retour__formulaire {
  display: flex;
  flex-direction: column;
  gap: var(--espace-5);
}

.retour__intro,
.retour__aide {
  margin: 0;
  font: var(--typo-legende);
  color: var(--texte-doux);
}

.retour__types {
  display: flex;
  flex-wrap: wrap;
  gap: var(--espace-2) var(--espace-5);
  padding: 0;
  margin: 0;
  border: 0;
}

.retour__libelle {
  display: block;
  padding: 0;
  margin-bottom: var(--espace-2);
  font: var(--typo-interface);
}

.retour__types .retour__libelle {
  width: 100%;
}

.retour__type {
  display: inline-flex;
  gap: var(--espace-2);
  align-items: center;
  min-height: var(--cible-principale);
  font: var(--typo-corps);
  cursor: pointer;
}

.retour__type input {
  width: var(--espace-5);
  height: var(--espace-5);
  accent-color: var(--action);
}

.retour__champ {
  display: flex;
  flex-direction: column;
  gap: var(--espace-1);
}

.retour__champ textarea,
.retour__champ input {
  width: 100%;
  min-height: var(--cible-principale);
  padding: var(--espace-2) var(--espace-3);
  font: var(--typo-corps);
  color: var(--encre);
  background: var(--surface);
  border: 1px solid var(--bordure-controle);
  border-radius: var(--rayon-controle);
}

.retour__champ textarea {
  resize: vertical;
}

.retour__champ [aria-invalid='true'] {
  border: 2px solid var(--erreur);
}

.retour__erreur {
  display: inline-flex;
  gap: var(--espace-1);
  align-items: center;
  margin: 0;
  font: var(--typo-legende);
  color: var(--erreur-texte);
}

.retour__merci {
  display: inline-flex;
  gap: var(--espace-2);
  align-items: center;
  margin: 0 0 var(--espace-5);
  font: var(--typo-corps);
}

.retour__actions {
  display: flex;
  gap: var(--espace-3);
  justify-content: flex-end;
}
</style>
