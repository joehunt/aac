/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_HAS_ANTHROPIC_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
