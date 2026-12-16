import { SupportPanel } from '../components/SupportPanel'

export function TransactionsPage() {
    return (
        <main className="page-container page-container-narrow">
            <section className="page-heading">
                <span className="eyebrow">ACCOUNT ACTIVITY</span>
                <h1>Transaction History</h1>
                <p>Orders and balance activity recorded across the Kim Store website and Discord bot.</p>
            </section>

            <section className="transactions-panel">
                <div className="transactions-panel-heading">
                    <div><span className="eyebrow">ALL ACTIVITY</span><h2>Transactions</h2></div>
                    <span className="count-chip">Shared records</span>
                </div>
                <div className="transaction-table-wrap">
                    <table className="transaction-table">
                        <thead><tr><th>Order ID</th><th>Item / Action</th><th>Date</th><th>Status</th><th className="amount-heading">Amount</th></tr></thead>
                        <tbody><tr><td colSpan={5}><div className="transactions-empty">
                            <span className="empty-activity-icon" aria-hidden="true" />
                            <strong>Transaction data is unavailable</strong>
                            <p>The shared order and balance service is not connected. No sample transactions are shown as real account activity.</p>
                        </div></td></tr></tbody>
                    </table>
                </div>
            </section>

            <SupportPanel />
        </main>
    )
}
