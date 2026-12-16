import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { AuthModal } from './components/AuthModal'
import { PurchaseConfirmation } from './components/PurchaseConfirmation'
import { PaymentReturnModal } from './components/PaymentReturnModal'
import { SiteHeader } from './components/SiteHeader'
import { AccountPage } from './pages/AccountPage'
import { ProductDetailsPage } from './pages/ProductDetailsPage'
import { StorefrontPage } from './pages/StorefrontPage'
import { TransactionsPage } from './pages/TransactionsPage'
import { catalogSnapshot, type Product } from './data/catalog'

type View = 'catalog' | 'product' | 'account' | 'transactions'
type ActiveModal = 'auth' | 'purchase' | null

function App() {
    const [view, setView] = useState<View>('catalog')
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
    const [activeModal, setActiveModal] = useState<ActiveModal>(null)
    const [returnedTransactionId, setReturnedTransactionId] = useState<string | null>(null)

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const transactionId = params.get('id')
        if (transactionId?.startsWith('payreq_') && params.has('status')) {
            setReturnedTransactionId(transactionId)
            window.history.replaceState({}, document.title, window.location.pathname)
        }
    }, [])

    const navigate = useCallback((nextView: View) => {
        setView(nextView)
        window.scrollTo({ top: 0, behavior: 'auto' })
    }, [])

    useLayoutEffect(() => {
        const pageTitle = view === 'account'
            ? 'Account & Balance'
            : view === 'transactions'
                ? 'Transactions'
                : view === 'product' && selectedProduct
                    ? selectedProduct.name
                    : 'Catalog'

        const pageDescription = view === 'account'
            ? 'Kim Store account and balance.'
            : view === 'transactions'
                ? 'Kim Store transaction history.'
                : view === 'product' && selectedProduct
                    ? `${selectedProduct.name} product details at Kim Store.`
                    : 'Browse Growtopia farming products and tools at Kim Store.'

        document.title = `${pageTitle} | Kim Store`
        const descriptionTag = document.querySelector<HTMLMetaElement>('meta[name="description"]')
        if (descriptionTag) descriptionTag.content = pageDescription
    }, [selectedProduct, view])

    function showDetails(product: Product) {
        setSelectedProduct(product)
        navigate('product')
    }

    function beginPurchase(product: Product) {
        if (product.stock < 1) return
        setSelectedProduct(product)

        // Demo checkout is intentionally guest-accessible; Fintar collects payment.
        setActiveModal('purchase')
    }

    return (
        <div className="app-shell">
            <SiteHeader view={view} onNavigate={navigate} onSignIn={() => setActiveModal('auth')} />

            {view === 'catalog' && (
                <StorefrontPage products={catalogSnapshot} onDetails={showDetails} onPurchase={beginPurchase} />
            )}
            {view === 'product' && selectedProduct && (
                <ProductDetailsPage product={selectedProduct} onBack={() => navigate('catalog')} onPurchase={beginPurchase} />
            )}
            {view === 'account' && (
                <AccountPage onSignIn={() => setActiveModal('auth')} onTransactions={() => navigate('transactions')} />
            )}
            {view === 'transactions' && <TransactionsPage />}

            {activeModal === 'auth' && <AuthModal onClose={() => setActiveModal(null)} />}
            {activeModal === 'purchase' && selectedProduct && (
                <PurchaseConfirmation product={selectedProduct} onClose={() => setActiveModal(null)} />
            )}
            {returnedTransactionId && (
                <PaymentReturnModal transactionId={returnedTransactionId} onClose={() => setReturnedTransactionId(null)} />
            )}
        </div>
    )
}

export default App
