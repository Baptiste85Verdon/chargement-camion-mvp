<script setup lang="ts">
/**
 * Mode quai (cahier fonctionnel 4.5, capture 05) : le chargement se déroule
 * étape par étape, sur une tablette près du camion.
 *
 * - En haut : la tournée, l'équilibre de la charge (RG-20) et l'avancement.
 * - À gauche : deux vues du camion à l'étape en cours (Arrière et Dessus par
 *   défaut, 5.8), l'article à charger en évidence.
 * - À droite : l'article, son emplacement en mots et en chiffres, puis
 *   « Valider l'étape » et « Étape précédente ».
 *
 * L'avancement est le statut de chaque placement enregistré (`aFaire`,
 * `charge`) : on peut quitter le mode quai et y revenir sans rien perdre.
 * La tournée garde son statut, pour que le plan reste ajustable dans le MVP.
 * Le signalement d'un problème (RG-12 à RG-16) viendra avec le prototype 4.
 */
import { computed, nextTick, onMounted, ref } from 'vue'
import { decrireEtape, repereArticle } from '@/domaine/contenu-vue'
import { mesurerEquilibre, type MesureEquilibre } from '@/domaine/equilibre'
import { boiteDe } from '@/domaine/geometrie'
import type { FicheArticle, ModeleCamion, StatutPlacement, Tournee } from '@/domaine/modele'
import { type Vue } from '@/domaine/projection'
import { derniereEtapeChargee, etapeEnCours, progression } from '@/domaine/quai'
import { lignesReportees, lirePlan } from '@/domaine/tournee'
import { MVP } from '@/mvp'
import type { CommandeAvecLignes, PlanAvecPlacements } from '@/donnees/depots'
import { ErreurDonnees } from '@/donnees/erreurs'
import { utiliserDepots } from '@/stores/depots'
import { textes } from '@/textes/fr'
import Bouton from '@/composants/Bouton.vue'
import CadreVue from '@/composants/CadreVue.vue'
import CodeCommande from '@/composants/CodeCommande.vue'
import Icone from '@/composants/Icone.vue'
import LienBouton from '@/composants/LienBouton.vue'
import {
  formaterDimensions,
  formaterJour,
  formaterMillimetres,
  formaterPoids,
} from '@/composants/format'
import type { InfoArticle } from '@/composants/info-article'

const props = defineProps<{ id: string }>()

const t = textes.quai
const tp = textes.plan
const depots = utiliserDepots()

const chargement = ref(true)
const erreurChargement = ref('')
const tournee = ref<Tournee | null>(null)
const camion = ref<ModeleCamion | null>(null)
const articles = ref<FicheArticle[]>([])
const commandes = ref<CommandeAvecLignes[]>([])
const enregistre = ref<PlanAvecPlacements | null>(null)
const reportees = ref<Set<string>>(new Set())
/** Statut de chaque placement enregistré, par unité : l'avancement du chargement. */
const statuts = ref<Map<string, { id: string; statut: StatutPlacement }>>(new Map())
const message = ref('')
const occupe = ref(false)
const titreEtape = ref<HTMLElement | null>(null)

onMounted(async () => {
  try {
    const [tr, catalogue, cmds, plan, elements] = await Promise.all([
      depots.tournees.obtenir(props.id),
      depots.articles.lister({ avecArchives: true }),
      depots.commandes.listerParTournee(props.id),
      depots.plans.obtenirDernier(props.id),
      depots.attente.lister(),
    ])
    if (!tr) {
      erreurChargement.value = tp.introuvable
      return
    }
    tournee.value = tr
    articles.value = catalogue
    commandes.value = cmds
    enregistre.value = plan
    reportees.value = lignesReportees(elements)
    camion.value = tr.modeleCamionId ? await depots.camions.obtenir(tr.modeleCamionId) : null
    statuts.value = new Map(
      (plan?.placements ?? []).map((p) => [
        `${p.ligneCommandeId}-${p.numeroUnite}`,
        { id: p.id, statut: p.statut },
      ]),
    )
  } catch (e) {
    erreurChargement.value = e instanceof ErreurDonnees ? e.message : textes.donnees.reseau
  } finally {
    chargement.value = false
  }
})

const lecture = computed(() =>
  enregistre.value
    ? lirePlan(commandes.value, articles.value, enregistre.value.placements, reportees.value)
    : { unites: [], placements: [], aPlacer: [] },
)
const placements = computed(() => lecture.value.placements)
const unites = computed(() => lecture.value.unites)
const total = computed(() => placements.value.length)

const etats = computed(() =>
  placements.value.map((p) => ({
    rang: p.rang,
    statut: statuts.value.get(p.uniteId)?.statut ?? ('aFaire' as StatutPlacement),
  })),
)
const etape = computed(() => etapeEnCours(etats.value))
const avancement = computed(() => progression(etats.value))
const termine = computed(() => total.value > 0 && etape.value === null)

const mesure = computed<MesureEquilibre>(() =>
  camion.value
    ? mesurerEquilibre(placements.value, unites.value, camion.value)
    : { etapes: [], statut: 'equilibre' },
)

/** Ce que les vues affichent de chaque article (comme sur la page du plan). */
const infos = computed(() => {
  const ligneVersArticle = new Map(
    commandes.value.flatMap((c) => c.lignes.map((l) => [l.id, l.articleId] as const)),
  )
  const parArticle = new Map(articles.value.map((a) => [a.id, a]))
  const parCommande = new Map(commandes.value.map((c) => [c.commande.id, c.commande]))
  const parUnite = new Map(unites.value.map((u) => [u.id, u]))
  const resultat = new Map<string, InfoArticle>()
  for (const p of placements.value) {
    const unite = parUnite.get(p.uniteId)
    if (!unite) continue
    const article = parArticle.get(ligneVersArticle.get(unite.ligneCommandeId) ?? '')
    const commande = parCommande.get(unite.commandeId)
    resultat.set(p.uniteId, {
      repere: repereArticle(p.rang),
      nom: article?.nom ?? '',
      code: commande?.rangLivraison ?? 0,
      destination: commande?.destination ?? '',
      forme: article?.forme ?? 'rectangulaire',
      fragile: unite.fragile,
      etape: p.rang,
      malCale: false,
    })
  }
  return resultat
})

/** L'article de l'étape en cours, avec tout ce que le cariste doit savoir. */
const courant = computed(() => {
  const cam = camion.value
  if (!cam || etape.value === null) return null
  const p = placements.value.find((x) => x.rang === etape.value)
  const info = p ? infos.value.get(p.uniteId) : undefined
  if (!p || !info) return null
  const unite = unites.value.find((u) => u.id === p.uniteId)
  if (!unite) return null
  const boite = boiteDe(p, unite)
  const d = decrireEtape(p, placements.value, unites.value, cam)
  const sur = d.poseSur.map((id) => infos.value.get(id)?.repere ?? id).join(', ')
  const commande = commandes.value.find((c) => c.commande.id === unite.commandeId)?.commande
  const consigne = [
    textes.orientations[d.orientation],
    d.pivote ? tp.description.pivote[d.orientation] : '',
    tp.description.distance(formaterMillimetres(d.distanceFond)),
    d.paroi ? tp.description.paroi[d.paroi] : '',
    sur ? tp.description.poseSur(sur) : tp.description.plancher,
  ]
    .filter(Boolean)
    .join(', ')
  return {
    placement: p,
    info,
    ville: commande?.ville ?? '',
    consigne: `${consigne}.`,
    distanceFond: formaterMillimetres(boite.x0),
    paroiGauche: formaterMillimetres(boite.y0),
    hauteur: formaterMillimetres(boite.z0),
    dimensions: formaterDimensions({
      l: boite.x1 - boite.x0,
      w: boite.y1 - boite.y0,
      h: boite.z1 - boite.z0,
    }),
    poids: formaterPoids(unite.poids),
    fragile: unite.fragile,
  }
})

const vue1 = ref<Vue>('arriere')
const vue2 = ref<Vue>('dessus')
const selection = computed(() => (courant.value ? [courant.value.placement.uniteId] : []))

const sousTitre = computed(() => {
  const tr = tournee.value
  if (!tr) return ''
  return [tr.reference, tr.date ? formaterJour(tr.date) : '', camion.value?.nom ?? '']
    .filter(Boolean)
    .join(' · ')
})

async function changerStatut(rang: number, statut: StatutPlacement) {
  const p = placements.value.find((x) => x.rang === rang)
  const enr = p ? statuts.value.get(p.uniteId) : undefined
  if (!p || !enr) return
  await depots.plans.changerStatutPlacement(enr.id, statut)
  const suivant = new Map(statuts.value)
  suivant.set(p.uniteId, { ...enr, statut })
  statuts.value = suivant
}

async function valider() {
  if (occupe.value || etape.value === null) return
  occupe.value = true
  const rang = etape.value
  try {
    await changerStatut(rang, 'charge')
    message.value =
      etape.value === null
        ? t.termine.titre
        : t.annonceValidee(repereArticle(rang), repereArticle(etape.value))
  } catch (e) {
    message.value = e instanceof ErreurDonnees ? e.message : textes.donnees.reseau
  } finally {
    occupe.value = false
  }
  await nextTick()
  titreEtape.value?.focus()
}

async function revenir() {
  const rang = derniereEtapeChargee(etats.value)
  if (occupe.value || rang === null) return
  occupe.value = true
  try {
    await changerStatut(rang, 'aFaire')
    message.value = t.annonceRetour(repereArticle(rang))
  } catch (e) {
    message.value = e instanceof ErreurDonnees ? e.message : textes.donnees.reseau
  } finally {
    occupe.value = false
  }
  await nextTick()
  titreEtape.value?.focus()
}

async function recommencer() {
  if (occupe.value) return
  occupe.value = true
  try {
    for (const e of etats.value) if (e.statut === 'charge') await changerStatut(e.rang, 'aFaire')
    message.value = t.etape(1, total.value)
  } finally {
    occupe.value = false
  }
  await nextTick()
  titreEtape.value?.focus()
}
</script>

<template>
  <div class="quai">
    <p v-if="chargement" class="quai__info">{{ textes.referentiels.chargement }}</p>
    <p v-else-if="erreurChargement" class="quai__info" role="alert">{{ erreurChargement }}</p>

    <template v-else-if="tournee && camion">
      <header class="quai__entete">
        <div class="quai__tournee">
          <h1 class="quai__titre">{{ t.titre }}</h1>
          <p class="quai__sous-titre donnees">{{ sousTitre }}</p>
        </div>
        <p v-if="!MVP && mesure.etapes.length" class="quai__equilibre">
          <Icone v-if="mesure.statut !== 'equilibre'" nom="alerte" :taille="24" />
          <Icone v-else nom="coche" :taille="24" />
          {{ t.equilibre }} <strong>{{ tp.equilibre.statuts[mesure.statut] }}</strong>
        </p>
        <div v-if="total" class="quai__progression">
          <p>{{ t.progression(avancement.charges, avancement.total) }}</p>
          <div
            class="quai__barre"
            role="progressbar"
            :aria-valuenow="avancement.charges"
            aria-valuemin="0"
            :aria-valuemax="avancement.total"
            :aria-label="t.progression(avancement.charges, avancement.total)"
          >
            <span
              class="quai__barre-remplie"
              :style="{ width: `${(100 * avancement.charges) / avancement.total}%` }"
            />
          </div>
        </div>
        <LienBouton :vers="`/tournees/${props.id}/plan`" taille="grande">{{
          t.quitter
        }}</LienBouton>
      </header>

      <div v-if="!total" class="quai__vide">
        <p>{{ t.sansPlan }}</p>
        <LienBouton :vers="`/tournees/${props.id}/plan`" variante="principal">{{
          t.allerAuPlan
        }}</LienBouton>
      </div>

      <div v-else class="quai__corps">
        <section class="quai__vues" :aria-label="t.vues">
          <CadreVue
            v-model:vue="vue1"
            :autre-vue="vue2"
            :camion="camion"
            :plan="placements"
            :unites="unites"
            :infos="infos"
            :etape="etape ?? total"
            :silhouettes="true"
            :selection="selection"
            :en-evidence="null"
          />
          <CadreVue
            v-model:vue="vue2"
            :autre-vue="vue1"
            :camion="camion"
            :plan="placements"
            :unites="unites"
            :infos="infos"
            :etape="etape ?? total"
            :silhouettes="true"
            :selection="selection"
            :en-evidence="null"
          />
        </section>

        <section class="quai__etape" aria-live="off">
          <template v-if="courant">
            <div class="quai__etape-entete">
              <h2 ref="titreEtape" class="quai__etape-titre" tabindex="-1">
                {{ t.etape(courant.placement.rang, total) }}
              </h2>
              <CodeCommande :numero="courant.info.code" />
            </div>
            <p class="quai__article">{{ courant.info.nom }}</p>
            <p class="quai__destination">
              <span class="donnees">{{ courant.info.repere }}</span> · {{ courant.info.destination
              }}<template v-if="courant.ville">, {{ courant.ville }}</template>
            </p>
            <p class="quai__consigne">{{ courant.consigne }}</p>
            <p v-if="courant.fragile" class="quai__fragile">
              <Icone nom="alerte" :taille="20" /> {{ t.fragile }}
            </p>
            <dl class="quai__mesures">
              <div>
                <dt>{{ t.distanceFond }}</dt>
                <dd class="donnees">{{ courant.distanceFond }} mm</dd>
              </div>
              <div>
                <dt>{{ t.paroiGauche }}</dt>
                <dd class="donnees">{{ courant.paroiGauche }} mm</dd>
              </div>
              <div>
                <dt>{{ t.hauteur }}</dt>
                <dd class="donnees">{{ courant.hauteur }} mm</dd>
              </div>
              <div>
                <dt>{{ t.dimensions }}</dt>
                <dd class="donnees">{{ courant.dimensions }}</dd>
              </div>
              <div>
                <dt>{{ t.poids }}</dt>
                <dd class="donnees">{{ courant.poids }}</dd>
              </div>
            </dl>
            <div class="quai__actions">
              <Bouton
                variante="principal"
                taille="grande"
                class="quai__bouton"
                :disabled="occupe"
                @click="valider"
              >
                <Icone nom="coche" :taille="24" /> {{ t.valider }}
              </Bouton>
              <Bouton
                taille="grande"
                class="quai__bouton"
                :disabled="occupe || avancement.charges === 0"
                @click="revenir"
              >
                <Icone nom="chevron-gauche" :taille="24" /> {{ t.precedente }}
              </Bouton>
            </div>
          </template>

          <template v-else-if="termine">
            <div class="quai__etape-entete">
              <h2 ref="titreEtape" class="quai__etape-titre" tabindex="-1">
                <Icone nom="coche" :taille="24" /> {{ t.termine.titre }}
              </h2>
            </div>
            <p class="quai__consigne">{{ t.termine.texte(total) }}</p>
            <div class="quai__actions">
              <LienBouton
                :vers="`/tournees/${props.id}/plan`"
                variante="principal"
                taille="grande"
                >{{ t.termine.retourPlan }}</LienBouton
              >
              <Bouton taille="grande" class="quai__bouton" :disabled="occupe" @click="recommencer">
                {{ t.termine.recommencer }}
              </Bouton>
              <Bouton taille="grande" class="quai__bouton" :disabled="occupe" @click="revenir">
                <Icone nom="chevron-gauche" :taille="24" /> {{ t.precedente }}
              </Bouton>
            </div>
          </template>
        </section>
      </div>

      <p class="visuellement-cache" role="status" aria-live="polite">{{ message }}</p>
    </template>
  </div>
</template>

<style scoped>
.quai {
  display: flex;
  flex-direction: column;
  gap: var(--espace-5);
}

.quai p,
.quai h1,
.quai h2 {
  margin: 0;
}

.quai__info {
  font: var(--typo-quai-corps);
}

.quai__entete {
  display: flex;
  flex-wrap: wrap;
  gap: var(--espace-4) var(--espace-6);
  align-items: center;
  padding: var(--espace-4) var(--espace-5);
  background: var(--surface);
  border: 1px solid var(--bordure);
  border-radius: var(--rayon-carte);
}

.quai__titre {
  font: var(--typo-quai-titre);
}

.quai__sous-titre {
  font: var(--typo-quai-donnees);
  color: var(--texte-doux);
}

.quai__equilibre {
  display: inline-flex;
  gap: var(--espace-2);
  align-items: center;
  padding-left: var(--espace-5);
  font: var(--typo-quai-corps);
  border-left: 1px solid var(--bordure);
}

.quai__progression {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--espace-2);
  min-width: 200px;
  font: var(--typo-quai-corps);
}

.quai__barre {
  height: var(--espace-3);
  overflow: hidden;
  background: var(--fond-page);
  border: 1px solid var(--bordure-controle);
  border-radius: var(--rayon-controle);
}

.quai__barre-remplie {
  display: block;
  height: 100%;
  background: var(--marque);
}

.quai__vide {
  display: flex;
  flex-direction: column;
  gap: var(--espace-4);
  align-items: flex-start;
  font: var(--typo-quai-corps);
}

.quai__corps {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(320px, 1fr);
  gap: var(--espace-5);
  align-items: start;
}

@media (width < 900px) {
  .quai__corps {
    grid-template-columns: minmax(0, 1fr);
  }

  .quai__etape {
    order: -1;
  }
}

.quai__vues {
  display: flex;
  flex-direction: column;
  gap: var(--espace-5);
}

.quai__etape {
  position: sticky;
  top: var(--espace-4);
  display: flex;
  flex-direction: column;
  gap: var(--espace-4);
  padding: var(--espace-6);
  background: var(--surface);
  border: 1px solid var(--bordure);
  border-radius: var(--rayon-carte);
}

.quai__etape-entete {
  display: flex;
  gap: var(--espace-4);
  align-items: center;
  justify-content: space-between;
}

.quai__etape-titre {
  display: inline-flex;
  gap: var(--espace-2);
  align-items: center;
  font: var(--typo-quai-titre);
}

.quai__article {
  font: var(--typo-quai-bouton);
}

.quai__destination {
  font: var(--typo-quai-corps);
  color: var(--texte-doux);
}

.quai__consigne {
  padding: var(--espace-4);
  font: var(--typo-quai-corps);
  color: var(--action-fonce);
  background: var(--info-fond);
  border: 1px solid var(--info-bordure);
  border-radius: var(--rayon-controle);
}

.quai__fragile {
  display: inline-flex;
  gap: var(--espace-2);
  align-items: center;
  font: var(--typo-quai-corps);
}

.quai__mesures {
  display: grid;
  gap: var(--espace-2);
  margin: 0;
  font: var(--typo-quai-corps);
}

.quai__mesures div {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: var(--espace-4);
}

.quai__mesures dd {
  margin: 0;
  font: var(--typo-quai-donnees);
}

.quai__actions {
  display: flex;
  flex-direction: column;
  gap: var(--espace-3);
  padding-top: var(--espace-4);
  border-top: 1px solid var(--bordure);
}

.quai__actions :deep(.bouton),
.quai__actions :deep(.lien-bouton) {
  justify-content: center;
  min-height: var(--cible-quai);
  font: var(--typo-quai-bouton);
}
</style>
