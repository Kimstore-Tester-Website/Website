export type OAuthProvider = 'google' | 'discord'

function readStartUrl(value: string | undefined): string | null {
    const candidate = value?.trim()
    if (!candidate) return null

    try {
        const url = new URL(candidate)
        const isLocalDevelopment = url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)
        if (url.protocol !== 'https:' && !isLocalDevelopment) return null
        return url.toString()
    } catch {
        return null
    }
}

const providerStartUrls: Record<OAuthProvider, string | null> = {
    google: readStartUrl(import.meta.env.VITE_OAUTH_GOOGLE_START_URL),
    discord: readStartUrl(import.meta.env.VITE_OAUTH_DISCORD_START_URL),
}

export function getOAuthStartUrl(provider: OAuthProvider): string | null {
    return providerStartUrls[provider]
}

export function beginOAuth(provider: OAuthProvider): void {
    const url = getOAuthStartUrl(provider)
    if (url) window.location.assign(url)
}
