/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
  /** « memoire » : dépôts en mémoire, avec la base d'exemple (tests de bout en bout). */
  readonly VITE_DONNEES?: string
  readonly VITE_MVP?: string
  readonly VITE_RETOURS_URL?: string
  readonly VITE_RETOURS_CLE?: string
  readonly VITE_CLARITY_ID?: string
  readonly VITE_LANDING_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
