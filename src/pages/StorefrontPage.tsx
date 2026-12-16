import { useMemo, useState } from 'react'
import { ProductCard } from '../components/ProductCard'
import { SupportPanel } from '../components/SupportPanel'
import { categories, type Product } from '../data/catalog'

type StorefrontPageProps = {
    products: readonly Product[]
    onDetails: (product: Product) => void
    onPurchase: (product: Product) => void
}

export function StorefrontPage({ products, onDetails, onPurchase }: StorefrontPageProps) {
    const [category, setCategory] = useState<string>('All products')
    const [search, setSearch] = useState('')

    const visibleProducts = useMemo(() => {
        const term = search.trim().toLowerCase()
        return [...products]
            .filter((product) => category === 'All products' || product.category === category)
            .filter((product) => !term || `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(term))
            .sort((first, second) => Number(Boolean(second.featured)) - Number(Boolean(first.featured)))
    }, [category, products, search])

    return (
        <>
            <main className="page-container">
                <section className="hero-section">
                    <div className="hero-copy">
                        <span className="eyebrow">GROWTOPIA DIGITAL STOREFRONT</span>
                        <h1>Farming automation <span>&amp; world utilities</span> for Growtopia.</h1>
                        <p>Browse the catalog and inspect the project&apos;s listed IDR prices and stock. Sign in with Google or Discord when you are ready to purchase.</p>
                        <div className="hero-actions">
                            <a className="button button-primary hero-cta" href="#catalog">Browse catalog</a>
                            <a className="hero-support-link" href="https://discord.gg/qNZUuvpJQK" target="_blank" rel="noreferrer">Discord support</a>
                        </div>
                    </div>

                    <aside className="store-overview" aria-label="Catalog data status">
                        <div className="overview-heading">
                            <span className="eyebrow">CATALOG STATUS</span>
                            <span className="status-tag status-pending"><i /> Snapshot</span>
                        </div>
                        <div className="overview-metrics">
                            <div>
                                <span className="data-label">Listed items</span>
                                <strong className="overview-number">{products.length.toString().padStart(2, '0')}</strong>
                            </div>
                            <div>
                                <span className="data-label">Price base</span>
                                <strong className="overview-text">IDR</strong>
                            </div>
                        </div>
                        <div className="overview-divider" />
                        <p className="overview-sync">Live catalog and stock sync are not connected.</p>
                    </aside>
                </section>

                <section className="catalog-section" id="catalog">
                    <div className="section-heading">
                        <div>
                            <span className="eyebrow">STORE CATALOG</span>
                            <h2>Product catalog</h2>
                            <p>Select a tool or world service to inspect its details.</p>
                        </div>
                        <span className="count-chip">{visibleProducts.length} items</span>
                    </div>

                    <div className="catalog-controls">
                        <label className="search-field">
                            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products..." aria-label="Search products" />
                            {search && <button type="button" className="search-clear" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
                        </label>
                        <div className="category-filters" aria-label="Filter catalog by category">
                            {categories.map((item) => (
                                <button key={item} className={`filter-chip${category === item ? ' is-selected' : ''}`} onClick={() => setCategory(item)} aria-pressed={category === item}>
                                    {item === 'All products' ? 'All' : item}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="catalog-data-notice">
                        <span className="note-mark" aria-hidden="true">i</span>
                        <p>Prices and stock below are the values currently stored in this project&apos;s original catalog. They are not live inventory and must be replaced by the shared backend feed before production.</p>
                    </div>

                    {visibleProducts.length > 0 ? (
                        <div className="product-grid">
                            {visibleProducts.map((product) => <ProductCard key={product.id} product={product} onDetails={onDetails} onPurchase={onPurchase} />)}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <h3>No products found</h3>
                            <p>Try another search term or category.</p>
                            <button className="button button-secondary" onClick={() => { setSearch(''); setCategory('All products') }}>Clear filters</button>
                        </div>
                    )}
                </section>

                <SupportPanel />
            </main>
        </>
    )
}
