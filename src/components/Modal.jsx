export default function Modal({ title, onClose, children }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header><h3>{title}</h3><button className="btn ghost" onClick={onClose} aria-label="Fechar">✕</button></header>
        {children}
      </div>
    </div>
  );
}
