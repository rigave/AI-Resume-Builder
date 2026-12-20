/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API origin or full base URL; `/api` is appended for origin-only values. Leave unset in development to use the Vite proxy. */
  readonly VITE_API_URL?: string;
  /** Google Identity Services OAuth client ID. When unset the Google button is hidden. */
  readonly VITE_GOOGLE_CLIENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
