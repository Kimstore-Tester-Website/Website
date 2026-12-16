/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_BASE_URL?: string
    readonly VITE_OAUTH_GOOGLE_START_URL?: string
    readonly VITE_OAUTH_DISCORD_START_URL?: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
