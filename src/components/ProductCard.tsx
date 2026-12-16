import type { Product } from '../data/catalog'
import { formatIDR } from '../lib/format'

type ProductCardProps = {
    product: Product
    onDetails: (product: Product) => void
    onPurchase: (product: Product) => void
}

const visualCodes: Record<string, string> = {
    'auto-farming-premium': 'AF+',
    'auto-leveling': 'XP',
    'world-scanner': 'WS',
    'collect-lock': 'WL',
    'auto-farm-basic': 'AF',
    'world-utility-pack': 'WU',
}

export function ProductCard({ product, onDetails, onPurchase }: ProductCardProps) {
    const inStock = product.stock > 0

    return (
        <article className="product-card">
            <div className={`product-art product-art-${product.category.toLowerCase().replaceAll(' ', '-')}`} aria-hidden="true">
                <span className="product-art-category">{product.category}</span>
                <span className="product-art-code">{visualCodes[product.id] ?? 'GT'}</span>
                {product.featured && <span className="featured-chip">Featured</span>}
            </div>

            <div className="product-card-content">
                <div className="product-title-line">
                    <h3>{product.name}</h3>
                    <span className={`stock-indicator${inStock ? ' is-available' : ' is-empty'}`} title={inStock ? 'Listed with stock in the repository snapshot' : 'Listed as out of stock in the repository snapshot'} />
                </div>
                <p className="product-description">{product.description}</p>

                <div className="product-data-row">
                    <div className="stock-copy">
                        <span className="data-label">Repository stock</span>
                        <span className={`stock-value${inStock ? '' : ' is-empty'}`}>
                            {inStock ? `${product.stock} units` : 'Out of stock'}
                        </span>
                    </div>
                    <div className="price-copy">
                        <span className="data-label">IDR reference</span>
                        <strong className="mono-price">{formatIDR(product.price)}</strong>
                    </div>
                </div>

                <div className="product-card-actions">
                    <button className="button button-secondary" onClick={() => onDetails(product)}>
                        Details
                    </button>
                    <button className="button button-primary" disabled={!inStock} onClick={() => onPurchase(product)}>
                        Purchase
                    </button>
                </div>
            </div>
        </article>
    )
}
