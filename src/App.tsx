import { useMemo, useState } from 'react'

type Product = {
    id: string
    name: string
    category: string
    description: string
    price: number
    stock: number
    featured?: boolean
}

const products: Product[] = [
    {
        id: 'auto-farming-premium',
        name: 'Auto Farming Premium',
        category: 'Auto Farming',
        description: 'Automation tool for farming in Growtopia.',
        price: 35000,
        stock: 24,
        featured: true,
    },
    {
        id: 'auto-leveling',
        name: 'Auto Leveling',
        category: 'Auto Farming',
        description: 'Automated leveling tool for Growtopia.',
        price: 25000,
        stock: 12,
    },
    {
        id: 'world-scanner',
        name: 'World Scanner',
        category: 'Tools',
        description: 'Utility tool for scanning Growtopia worlds.',
        price: 15000,
        stock: 8,
    },
    {
        id: 'collect-lock',
        name: 'Collect Lock',
        category: 'Currency',
        description: 'Growtopia lock collection service.',
        price: 10000,
        stock: 150,
    },
    {
        id: 'auto-farm-basic',
        name: 'Auto Farm Basic',
        category: 'Auto Farming',
        description: 'Basic automation tool for Growtopia farming.',
        price: 20000,
        stock: 0,
    },
    {
        id: 'world-utility-pack',
        name: 'World Utility Pack',
        category: 'World Services',
        description: 'Utility tools for managing Growtopia worlds.',
        price: 45000,
        stock: 5,
    },
]

const money = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount)

function App() {
    const [category, setCategory] = useState('All products')
    const [search, setSearch] = useState('')
    const [user, setUser] = useState<{
        provider: 'Google' | 'Discord'
        name: string
    } | null>(null)
    const [modal, setModal] = useState<'login' | 'confirm' | null>(null)
    const [selected, setSelected] = useState<Product | null>(null)
    const [notice, setNotice] = useState('')

    const categories = useMemo(
        () => ['All products', ...Array.from(new Set(products.map((product) => product.category)))],
        [],
    )

    const visibleProducts = useMemo(() => {
        const term = search.trim().toLowerCase()
        const filtered = products.filter(
            (product) =>
                (category === 'All products' || product.category === category) &&
                (!term ||
                    `${product.name} ${product.description} ${product.category}`
                        .toLowerCase()
                        .includes(term)),
        )

        return [...filtered].sort(
            (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
        )
    }, [category, search])

    function scrollToSection(id: string) {
        const section = document.getElementById(id)

        if (!section) return

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        const targetPosition = section.getBoundingClientRect().top + window.scrollY - 24

        window.scrollTo({
            top: targetPosition,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
        })
    }

    function buy(product: Product) {
        if (product.stock < 1) return

        setSelected(product)
        setModal(user ? 'confirm' : 'login')
    }

    function demoLogin(provider: 'Google' | 'Discord') {
        setUser({
            provider,
            name: provider === 'Google' ? 'Google Demo User' : 'Discord Demo User',
        })
        setModal(null)
        setNotice(`Demo login via ${provider}. Authentication is not connected yet.`)
    }

    function confirmDemo() {
        setModal(null)
        setNotice('Prototype only. No order was created and no payment or stock was processed.')
    }

    return (
        <div className="app-shell">
            <header className="topbar">
                <div className="brand">
                    <img className="brand-logo" src="/kimstore.jpg" alt="Kim Store" />
                </div>

                <nav className="nav-links" aria-label="Main navigation">
                    <a
                        className="active"
                        href="#products"
                        onClick={(event) => {
                            event.preventDefault()
                            scrollToSection('products')
                        }}
                    >
                        Products
                    </a>
                    <a
                        href="#support"
                        onClick={(event) => {
                            event.preventDefault()
                            scrollToSection('support')
                        }}
                    >
                        Support
                    </a>
                </nav>

                <div className="account-area">
                    {user ? (
                        <button
                            className="account-button"
                            onClick={() => setNotice(`${user.name} · Demo account`)}
                        >
                            <span className="avatar">{user.provider === 'Google' ? 'G' : 'D'}</span>
                            <span>{user.name}</span>
                        </button>
                    ) : (
                        <button className="login-button" onClick={() => setModal('login')}>
                            Login
                        </button>
                    )}
                </div>
            </header>

            <main>
                <section className="hero">
                    <div className="hero-copy">
                        <p className="eyebrow">GROWTOPIA FARMING</p>
                        <h1>
                            Growtopia
                            <br />
                            <span>Farming Products</span>
                        </h1>
                        <p className="hero-description">
                            Tools and products for farming in Growtopia.
                        </p>
                        <a
                            className="hero-link"
                            href="#products"
                            onClick={(event) => {
                                event.preventDefault()
                                scrollToSection('products')
                            }}
                        >
                            Browse products <span aria-hidden="true">↗</span>
                        </a>
                    </div>

                    <div className="hero-side" aria-hidden="true">
                        <div className="hero-orbit orbit-one" />
                        <div className="hero-orbit orbit-two" />
                        <div className="hero-monogram">
                            K<span>.</span>
                        </div>
                    </div>
                </section>

                <section className="catalog-section" id="products">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">THE CATALOG</p>
                            <h2>Explore products</h2>
                        </div>
                        <span className="product-count">{visibleProducts.length} products</span>
                    </div>

                    <div className="catalog-tools">
                        <label className="search-box">
                            <span className="search-icon" aria-hidden="true">
                                ⌕
                            </span>
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Find a product..."
                                aria-label="Search products"
                            />
                            {search && (
                                <button
                                    className="clear-search"
                                    onClick={() => setSearch('')}
                                    aria-label="Clear search"
                                >
                                    ×
                                </button>
                            )}
                        </label>

                        <label className="category-select-wrap">
                            <span>Category</span>
                            <select
                                value={category}
                                onChange={(event) => setCategory(event.target.value)}
                                aria-label="Filter products by category"
                            >
                                {categories.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                            <span className="select-chevron" aria-hidden="true">
                                ⌄
                            </span>
                        </label>
                    </div>

                    {visibleProducts.length ? (
                        <div className="product-grid">
                            {visibleProducts.map((product, index) => (
                                <article
                                    className="product-card"
                                    key={product.id}
                                    style={{ animationDelay: `${index * 65}ms` }}
                                >
                                    <div className="product-art">
                                        <span className="product-category">{product.category}</span>
                                        <span className="product-symbol">
                                            {product.name.slice(0, 1).toUpperCase()}
                                        </span>
                                        {product.featured && (
                                            <span className="featured-label">FEATURED</span>
                                        )}
                                    </div>

                                    <div className="product-info">
                                        <div className="product-title-row">
                                            <h3>{product.name}</h3>
                                            <span
                                                className={`stock-dot ${product.stock ? '' : 'empty'}`}
                                                title={product.stock ? 'In stock' : 'Out of stock'}
                                            />
                                        </div>

                                        <p className="product-description">{product.description}</p>

                                        <div className="product-meta">
                                            <span>
                                                {product.stock > 0
                                                    ? `${product.stock} in stock`
                                                    : 'Out of stock'}
                                            </span>
                                            <strong>{money(product.price)}</strong>
                                        </div>

                                        <button
                                            className="purchase-button"
                                            disabled={!product.stock}
                                            onClick={() => buy(product)}
                                        >
                                            {product.stock ? 'Purchase' : 'Unavailable'}
                                            <span aria-hidden="true">↗</span>
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <h3>No products found</h3>
                            <p>Try another keyword or category.</p>
                        </div>
                    )}
                </section>

                <section className="support-strip" id="support">
                    <div>
                        <h2>Need support?</h2>
                        <p>Contact Kim Store support for product or purchase questions.</p>
                    </div>

                    <a href="https://discord.gg/qNZUuvpJQK" target="_blank" rel="noreferrer">
                        Contact support
                        <span aria-hidden="true">↗</span>
                    </a>
                </section>
            </main>

            {notice && (
                <div className="notice" role="status">
                    <span>{notice}</span>
                    <button onClick={() => setNotice('')} aria-label="Dismiss notice">
                        ×
                    </button>
                </div>
            )}

            {modal && (
                <div
                    className="modal-backdrop"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setModal(null)
                    }}
                >
                    <section
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="modal-title"
                    >
                        <button
                            className="modal-close"
                            onClick={() => setModal(null)}
                            aria-label="Close"
                        >
                            ×
                        </button>

                        {modal === 'login' ? (
                            <>
                                <p className="eyebrow">WELCOME TO KIM STORE</p>
                                <h2 id="modal-title">Sign in to continue</h2>
                                <p className="modal-description">
                                    You can browse the store without an account. Sign in when you're
                                    ready to purchase.
                                </p>
                                <button
                                    className="provider-button"
                                    onClick={() => demoLogin('Google')}
                                >
                                    <span className="google-logo">G</span>
                                    Continue with Google
                                </button>
                                <button
                                    className="provider-button"
                                    onClick={() => demoLogin('Discord')}
                                >
                                    <span className="discord-logo">◉</span>
                                    Continue with Discord
                                </button>
                                <p className="demo-caption">
                                    Prototype only. Provider authentication is not connected.
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="eyebrow">ORDER PREVIEW</p>
                                <h2 id="modal-title">Confirm your selection</h2>
                                <p className="modal-description">
                                    Review the product details below before continuing.
                                </p>
                                {selected && (
                                    <div className="confirm-product">
                                        <span>{selected.name}</span>
                                        <strong>{money(selected.price)}</strong>
                                    </div>
                                )}
                                <button
                                    className="purchase-button modal-action"
                                    onClick={confirmDemo}
                                >
                                    Confirm selection
                                    <span aria-hidden="true">↗</span>
                                </button>
                                <p className="demo-caption">
                                    This prototype will not create an order, charge you, reserve
                                    stock, or deliver a product.
                                </p>
                            </>
                        )}
                    </section>
                </div>
            )}
        </div>
    )
}

export default App
