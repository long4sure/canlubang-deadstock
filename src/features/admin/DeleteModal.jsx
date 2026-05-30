import { Modal } from '../../components/Modal';

export function DeleteModal({ onClose, onConfirm }) {
  return (
    <Modal size="modal-sm" onClose={onClose}>
      <div className="text-center p-4">
        <p className="delete-mark">CD</p>
        <h5 className="cd-modal-title mt-1">DELETE THIS?</h5>
        <p className="cd-section-sub mb-4">Can't be undone.</p>
        <div className="d-flex gap-2 justify-content-center">
          <button className="cd-btn-ghost" onClick={onClose}>CANCEL</button>
          <button className="cd-btn-danger" onClick={onConfirm}>DELETE</button>
        </div>
      </div>
    </Modal>
  );
}
