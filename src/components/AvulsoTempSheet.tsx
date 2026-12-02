import { useId, useState } from 'react'
import { X } from '@phosphor-icons/react'
import { TEMP_AVULSO_NAME_MAX } from '../lib/tempAvulso'

// Bottom sheet "Adicionar Avulso Temporário" — mesmo componente na home e na Escalação.
// Monte só quando estiver aberto: o nome digitado zera ao fechar.
export default function AvulsoTempSheet({ onClose, onSubmit, isPending }: {
  onClose: () => void
  onSubmit: (name: string) => void
  isPending: boolean
}) {
  const [name, setName] = useState('')
  const inputId = useId()
  const canSubmit = name.trim().length > 0 && !isPending

  return (
    <>
      <div onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 60 }} />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${inputId}-title`}
        onSubmit={e => { e.preventDefault(); if (canSubmit) onSubmit(name.trim()) }}
        style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 70,
          background: 'var(--color-bg)', borderRadius: '24px 24px 0 0',
          padding: '24px 24px calc(32px + env(safe-area-inset-bottom))',
          display: 'flex', flexDirection: 'column', gap: 24
        }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <p id={`${inputId}-title`} style={{ fontFamily: 'var(--font-primary)', fontWeight: 600, fontSize: 16, color: 'var(--color-fg-primary)' }}>
            Adicionar Avulso Temporário
          </p>
          <button type="button" onClick={onClose} aria-label="Fechar"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center' }}>
            <X size={20} color="var(--color-fg-secondary)" />
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label htmlFor={inputId}
            style={{ fontFamily: 'var(--font-primary)', fontSize: 'var(--font-size-14)', color: 'var(--color-fg-secondary)', paddingInline: 8 }}>
            Nome do jogador
          </label>
          <input
            id={inputId}
            type="text"
            autoFocus
            autoComplete="off"
            enterKeyHint="done"
            maxLength={TEMP_AVULSO_NAME_MAX}
            placeholder="Ex: João (amigo do Pedro)"
            value={name}
            onChange={e => setName(e.target.value)}
            style={{
              width: '100%', height: 56, borderRadius: 9999,
              background: 'var(--color-surface-primary)', border: 'none',
              padding: '0 24px', fontFamily: 'var(--font-primary)', fontSize: 16,
              color: 'var(--color-fg-primary)', outline: 'none', boxSizing: 'border-box'
            }}
          />
        </div>
        <button
          type="submit"
          disabled={!canSubmit}
          className="transition-all active:scale-95 disabled:opacity-40"
          style={{
            width: '100%', height: 56, borderRadius: 9999,
            background: name.trim() ? 'var(--btn-primary-bg)' : 'var(--color-surface-secondary)',
            color: name.trim() ? 'var(--btn-primary-fg)' : 'var(--color-fg-secondary)',
            fontFamily: 'var(--font-primary)', fontWeight: 500, fontSize: 16,
            border: 'none', cursor: canSubmit ? 'pointer' : 'default'
          }}>
          {isPending ? 'Adicionando...' : 'Adicionar'}
        </button>
      </form>
    </>
  )
}
