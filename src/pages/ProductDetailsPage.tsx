import type { Product } from '../data/catalog'
import { formatIDR } from '../lib/format'
import { SupportPanel } from '../components/SupportPanel'

type ProductDetailsPageProps = {
    product: Product
    onBack: () => void
    onPurchase: (product: Product) => void
}

export function ProductDetailsPage({ product, onBack, onPurchase }: ProductDetailsPageProps) {
    const availableInSnapshot = product.stock > 0

    return (
        <main className="page-container page-container-narrow">
            <button className="back-link" onClick={onBack}>Back to catalog</button>

            <section className="details-layout">
                <div className="details-main">
                    <div className="details-heading">
                        <div className="details-tags">
                            <span className="category-tag">{product.category}</span>
                            {product.featured && <span className="featured-chip">Featured</span>}
                        </div>
                        <h1>{product.name}</h1>
                        <p className="details-description">{product.description}</p>
                        <code className="product-id">PRODUCT ID / {product.id}</code>
                    </div>

                    <section className="detail-section">
                        <span className="eyebrow">PRODUCT INFORMATION</span>
                        <h2>Overview</h2>
                        <p>{product.description}</p>
                    </section>

                    <section className="detail-section detail-fulfillment">
                        <span className="eyebrow">DELIVERY &amp; COMPATIBILITY</span>
                        <h2>Fulfillment details</h2>
                        <p>Delivery method, compatibility requirements, and post-purchase instructions are not defined in the current frontend source. These details should be supplied by the shared Kim Store product service.</p>
                        <div className="detail-info-row"><span>Ask the Kim Store team for product-specific setup information.</span></div>
                    </section>
                </div>

                <aside className="purchase-summary">
                    <span className="eyebrow">PRODUCT SUMMARY</span>
                    <div className="summary-price-block">
                        <span className="data-label">IDR reference price</span>
                        <strong className="summary-price">{formatIDR(product.price)}</strong>
                    </div>
                    <div className="summary-row">
                        <span>Repository stock</span>
                        <strong className={availableInSnapshot ? 'stock-positive' : 'stock-negative'}>{availableInSnapshot ? `${product.stock} units` : 'Out of stock'}</strong>
                    </div>
                    <div className="summary-row">
                        <span>Pricing source</span>
                        <strong>IDR</strong>
                    </div>
                    <div className="summary-row">
                        <span>Live availability</span>
                        <strong className="not-connected">Not connected</strong>
                    </div>
                    <button className="button button-primary purchase-main-button" disabled={!availableInSnapshot} onClick={() => onPurchase(product)}>
                        Purchase
                    </button>
                    <p className="summary-footnote">Sign-in and checkout require the shared backend connection. No stock is reserved from this page.</p>
                </aside>
            </section>
            <SupportPanel />
        </main>
    )
}
