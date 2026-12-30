type WindowProps = {
  open: boolean
  onToggle: () => void
}

export default function Window({ open, onToggle }: WindowProps) {
  return (
    <button className="window" onClick={onToggle} type="button">
      <span className="frame" aria-hidden="true">
        <span className="leaf left" />
        <span className="leaf right" />
      </span>
      <span className="label">{open ? 'Fechar a janela' : 'Abrir a janela'}</span>
    </button>
  )
}
