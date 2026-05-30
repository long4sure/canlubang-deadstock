export function Modal({ children, size = '', onClose }) {
  return (
    <div className="react-modal-backdrop" role="dialog" aria-modal="true">
      <div className={`modal-dialog modal-dialog-centered ${size}`}>
        <div className="modal-content cd-modal">
          {children}
        </div>
      </div>
      <button className="modal-click-catcher" aria-label="Close modal" onClick={onClose} />
    </div>
  );
}
