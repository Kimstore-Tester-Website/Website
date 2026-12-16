import type { ReactNode } from 'react'
import { useEffect } from 'react'

type ModalProps = {
    title: string
    eyebrow?: string
    children: ReactNode
    onClose: () => void
    labelledBy: string
}

export function Modal({ title: _title, eyebrow, children, onClose, labelledBy }: ModalProps) {
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [onClose])

    return (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
        }}>
            <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
                <button className="modal-close" onClick={onClose} aria-label="Close dialog">×</button>
                {eyebrow && <span className="eyebrow">{eyebrow}</span>}
                <h2 id={labelledBy}>{_title}</h2>
                {children}
            </section>
        </div>
    )
}
