import { useState, type FormEvent } from 'react'
import type { Product } from '../data/catalog'
import { formatIDR } from '../lib/format'
import { Modal } from './Modal'

type PurchaseConfirmationProps = {
    product: Product
    onClose: () => void
}

type Prepared = { snapshot: string }
type CheckoutResult = { transaction_id: string; checkout_url: string; status_token: string }

export function PurchaseConfirmation({ product, onClose }: PurchaseConfirmationProps) {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [quantity, setQuantity] = useState(1)
    const [snapshot, setSnapshot] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)
    const [message, setMessage] = useState('')
    const [retryMode, setRetryMode] = useState(false)

    async function startCheckout(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (busy) return
        setBusy(true)
        setMessage('')
        try {
            let activeSnapshot = snapshot
            if (!activeSnapshot) {
                const attemptId = crypto.randomUUID()
                const prepareResponse = await fetch('/api/demo/prepare-checkout', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        attempt_id: attemptId,
                        product_id: product.id,
                        quantity,
                        customer: { name, email },
                    }),
                })
                const prepared = await prepareResponse.json() as Prepared & { error?: string }
                if (!prepareResponse.ok || !prepared.snapshot) throw new Error(prepared.error || 'Could not prepare checkout.')
                activeSnapshot = prepared.snapshot
                sessionStorage.setItem('kim-demo-checkout-snapshot', activeSnapshot)
                setSnapshot(activeSnapshot)
            }

            const checkoutResponse = await fetch('/api/demo/checkout', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ snapshot: activeSnapshot }),
            })
            const checkout = await checkoutResponse.json() as CheckoutResult & { error?: string }
            if (!checkoutResponse.ok || !checkout.checkout_url) {
                setRetryMode(true)
                throw new Error(checkout.error || 'Checkout could not be created. Retry using the same attempt.')
            }
            sessionStorage.setItem('kim-demo-status-token', checkout.status_token)
            sessionStorage.setItem('kim-demo-transaction-id', checkout.transaction_id)
            sessionStorage.removeItem('kim-demo-checkout-snapshot')
            window.location.assign(checkout.checkout_url)
        } catch (error) {
            if (snapshot) setRetryMode(true)
            setMessage(error instanceof Error ? error.message : 'Unexpected checkout error.')
        } finally {
            setBusy(false)
        }
    }

    return (
        <Modal title="Confirm your purchase" eyebrow="FINTAR SANDBOX CHECKOUT" labelledBy="purchase-modal-title" onClose={onClose}>
            <p className="modal-description">Review your demo order. You will continue to Fintar&apos;s hosted Sandbox payment page.</p>
            <div className="review-product">
                <div>
                    <span className="data-label">{product.category}</span>
                    <strong>{product.name}</strong>
                    <code>{product.id}</code>
                </div>
                <strong className="mono-price">{formatIDR(product.price)}</strong>
            </div>
            <form onSubmit={startCheckout}>
                <div className="review-rows">
                    <label className="checkout-field">
                        <span>Customer name</span>
                        <input required minLength={2} maxLength={120} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} disabled={busy || retryMode} />
                    </label>
                    <label className="checkout-field">
                        <span>Email address</span>
                        <input required type="email" maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy || retryMode} />
                    </label>
                    <label className="checkout-field">
                        <span>Quantity</span>
                        <input required type="number" min={1} max={5} value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} disabled={busy || retryMode} />
                    </label>
                    <div><span>Order total</span><strong className="mono-price">{formatIDR(product.price * quantity)}</strong></div>
                    <div><span>Payment environment</span><strong>Fintar Sandbox</strong></div>
                </div>
                {message && <p className="integration-note integration-note-warning" role="alert">{message}</p>}
                <div className="modal-actions">
                    <button className="button button-secondary" type="button" onClick={onClose} disabled={busy}>Back</button>
                    <button className="button button-primary" type="submit" disabled={busy}>
                        {busy ? 'Connecting to Fintar…' : retryMode ? 'Retry same checkout' : 'Continue to payment'}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
