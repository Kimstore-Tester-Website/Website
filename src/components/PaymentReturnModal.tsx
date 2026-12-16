import { useEffect, useState } from 'react'
import { Modal } from './Modal'
import { formatIDR } from '../lib/format'

type Props = { transactionId: string; onClose: () => void }
type StatusResult = { transaction_id: string; status: string; amount: number; currency: string; livemode: boolean; paid_at: string | null }

export function PaymentReturnModal({ transactionId, onClose }: Props) {
    const [result, setResult] = useState<StatusResult | null>(null)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    async function refresh() {
        const token = sessionStorage.getItem('kim-demo-status-token')
        if (!token) { setError('Status token is unavailable in this browser session.'); return }
        setBusy(true)
        setError('')
        try {
            const response = await fetch(`/api/demo/payment-status?id=${encodeURIComponent(transactionId)}`, {
                headers: { Authorization: `Bearer ${token}` },
                credentials: 'same-origin',
                cache: 'no-store',
            })
            const data = await response.json() as StatusResult & { error?: string }
            if (!response.ok) throw new Error(data.error || 'Unable to verify payment status.')
            setResult(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to verify payment status.')
        } finally { setBusy(false) }
    }

    useEffect(() => { void refresh() }, [transactionId])

    const paid = result?.status === 'succeeded'
    return (
        <Modal title="Payment status" eyebrow="FINTAR SANDBOX" labelledBy="payment-return-title" onClose={onClose}>
            <p className="modal-description">The return URL is not treated as proof of payment. This status is checked server-side with Fintar.</p>
            <div className="review-rows">
                <div><span>Transaction</span><strong>{transactionId}</strong></div>
                {result && <div><span>Amount</span><strong className="mono-price">{formatIDR(result.amount)}</strong></div>}
                <div><span>Verified status</span><strong>{busy ? 'Checking…' : result?.status ?? 'Unavailable'}</strong></div>
                {result && <div><span>Environment</span><strong>{result.livemode ? 'Live' : 'Sandbox'}</strong></div>}
            </div>
            {paid && <p className="integration-note" role="status">Payment confirmed by Fintar Sandbox.</p>}
            {result && !paid && <p className="integration-note integration-note-warning" role="status">Fintar has not reported a successful payment. You can refresh manually.</p>}
            {error && <p className="integration-note integration-note-warning" role="alert">{error}</p>}
            <div className="modal-actions">
                <button className="button button-secondary" onClick={onClose}>Close</button>
                <button className="button button-primary" onClick={() => void refresh()} disabled={busy}>Refresh status</button>
            </div>
        </Modal>
    )
}
