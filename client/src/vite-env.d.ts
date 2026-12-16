/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API origin or full base URL; `/api` is appended for origin-only values. Leave unset in development to use the Vite proxy. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
