export function Toast({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="toast-container position-fixed bottom-0 end-0 p-3 toast-visible">
      <div className="toast cd-toast show" role="alert">
        <div className="d-flex align-items-center px-3 py-2">
          <div className="toast-body cd-toast-body">{message}</div>
          <button className="cd-toast-close ms-auto" onClick={onClose}>x</button>
        </div>
      </div>
    </div>
  );
}
