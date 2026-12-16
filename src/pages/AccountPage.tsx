import { SupportPanel } from '../components/SupportPanel'

type AccountPageProps = { onSignIn: () => void; onTransactions: () => void }

export function AccountPage({ onSignIn, onTransactions }: AccountPageProps) {
    return (
        <main className="page-container page-container-narrow">
            <section className="page-heading">
                <span className="eyebrow">YOUR STORE ACCOUNT</span>
                <h1>Account &amp; Balance</h1>
                <p>Account details and balance are intended to sync with the same Kim Store backend used by the Discord bot.</p>
            </section>

            <section className="balance-panel">
                <div>
                    <span className="data-label">Available store balance</span>
                    <strong className="balance-placeholder">Unavailable</strong>
                    <span className="balance-unavailable"><i /> Shared balance service not connected</span>
                </div>
                <div className="balance-actions">
                    <button className="button button-primary" onClick={onSignIn}>Sign in to account</button>
                    <button className="button button-secondary" onClick={onTransactions}>View transactions</button>
                    <a className="button button-secondary" href="https://discord.gg/qNZUuvpJQK" target="_blank" rel="noreferrer">Balance support</a>
                </div>
            </section>

            <section className="account-card">
                <div className="section-heading compact-heading">
                    <div><span className="eyebrow">ACCOUNT DETAILS</span><h2>Profile &amp; provider</h2></div>
                    <span className="status-tag status-pending">Not connected</span>
                </div>
                <div className="profile-row">
                    <div className="profile-avatar" aria-hidden="true">?</div>
                    <div className="profile-copy"><strong>Guest account</strong><span>No active sign-in session</span></div>
                </div>
                <div className="provider-grid">
                    <div className="provider-info"><span>Google</span><strong>Not connected</strong></div>
                    <div className="provider-info"><span>Discord</span><strong>Not connected</strong></div>
                </div>
                <div className="integration-note" role="status">
                    <span className="note-mark" aria-hidden="true">i</span>
                    <p>Profile, provider links, balance, and top-up records will be loaded from the shared account service. This page does not store a separate website balance.</p>
                </div>
            </section>

            <SupportPanel />
        </main>
    )
}
