import { TrashOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

import './DisableButton.scss'

type DisableButtonProps = {
  canDisable?: boolean
  disabled?: boolean
  loading?: boolean
  label?: string
  ariaLabel?: string
  className?: string
  onClick?: () => void
}

export function DisableButton({
  canDisable = true,
  disabled = false,
  loading = false,
  label = 'Отключить',
  ariaLabel = label,
  className,
  onClick,
}: DisableButtonProps) {
  const isDisabled = disabled || loading || !canDisable
  const rootClassName = [
    'disable-button',
    canDisable ? 'disable-button--available' : '',
    loading ? 'disable-button--loading' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={rootClassName}
      disabled={isDisabled}
      aria-label={ariaLabel}
      title={label}
      onClick={onClick}
    >
      <span className="disable-button__label">{loading ? 'Отключаем' : label}</span>
      <span className="disable-button__icon" aria-hidden="true">
        <TrashOutlinedSize16 hex="currentColor" />
      </span>
    </button>
  )
}
