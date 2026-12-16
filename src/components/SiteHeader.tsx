import { useState } from 'react'

type SiteView = 'catalog' | 'product' | 'account' | 'transactions'

type SiteHeaderProps = {
    view: SiteView
    onNavigate: (view: SiteView) => void
    onSignIn: () => void
}

export function SiteHeader({ view, onNavigate, onSignIn }: SiteHeaderProps) {
    const [menuOpen, setMenuOpen] = useState(false)

    function navigate(nextView: SiteView) {
        onNavigate(nextView)
        setMenuOpen(false)
    }

    return (
        <header className="site-header">
            <div className="header-inner">
                <button className="brand-button" onClick={() => navigate('catalog')} aria-label="Kim Store home">
                    <img className="brand-logo" src="/kimstore.jpg" alt="" />
                    <span className="brand-name">Kim Store</span>
                </button>

                <nav className={`primary-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
                    <button
                        className={view === 'catalog' || view === 'product' ? 'nav-link is-active' : 'nav-link'}
                        onClick={() => navigate('catalog')}
                    >
                        Catalog
                    </button>
                    <button
                        className={view === 'transactions' ? 'nav-link is-active' : 'nav-link'}
                        onClick={() => navigate('transactions')}
                    >
                        Transactions
                    </button>
                    <button
                        className={view === 'account' ? 'nav-link is-active' : 'nav-link'}
                        onClick={() => navigate('account')}
                    >
                        Account
                    </button>
                    <a className="nav-link nav-support" href="https://discord.gg/qNZUuvpJQK" target="_blank" rel="noreferrer">
                        Support
                    </a>
                </nav>

                <div className="header-actions">
                    <span className="header-session-label">Guest session</span>
                    <button className="button button-primary header-signin" onClick={onSignIn}>
                        Sign in
                    </button>
                    <button
                        className="menu-toggle"
                        type="button"
                        aria-expanded={menuOpen}
                        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        <span />
                        <span />
                    </button>
                </div>
            </div>
        </header>
    )
}
