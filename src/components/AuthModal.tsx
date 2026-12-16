import { beginOAuth, getOAuthStartUrl } from '../lib/oauth'
import { Modal } from './Modal'

type AuthModalProps = { onClose: () => void }

export function AuthModal({ onClose }: AuthModalProps) {
    const googleUrl = getOAuthStartUrl('google')
    const discordUrl = getOAuthStartUrl('discord')
    const hasOAuthStartUrl = Boolean(googleUrl || discordUrl)

    return (
        <Modal title="Sign in to purchase" eyebrow="KIM STORE ACCOUNT" labelledBy="auth-modal-title" onClose={onClose}>
            <p className="modal-description">
                Sign in with your Google or Discord account. Authentication must be completed by the shared Kim Store backend.
            </p>

            <div className="provider-options">
                <button className="provider-button" type="button" disabled={!googleUrl} onClick={() => beginOAuth('google')}>
                    <span className="provider-mark google-mark" aria-hidden="true">G</span>
                    <span>Continue with Google</span>
                    <span className="provider-status">{googleUrl ? 'Configured' : 'Setup required'}</span>
                </button>
                <button className="provider-button" type="button" disabled={!discordUrl} onClick={() => beginOAuth('discord')}>
                    <span className="provider-mark discord-mark" aria-hidden="true">D</span>
                    <span>Continue with Discord</span>
                    <span className="provider-status">{discordUrl ? 'Configured' : 'Setup required'}</span>
                </button>
            </div>

            <div className="integration-note" role="status">
                <span className="note-mark" aria-hidden="true">i</span>
                <p>
                    {hasOAuthStartUrl
                        ? 'The configured provider URL will start authentication on the shared backend. The backend must validate the callback and establish the shared session. This frontend does not create a local login session.'
                        : 'OAuth is not connected yet. Add the actual Google and Discord OAuth start URLs supplied by the shared backend in your local environment configuration.'}
                </p>
            </div>
            <a className="modal-support-link" href="https://discord.gg/qNZUuvpJQK" target="_blank" rel="noreferrer">
                Contact Kim Store on Discord
            </a>
        </Modal>
    )
}
