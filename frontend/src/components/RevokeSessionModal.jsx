import { Modal } from './Modal';
import { Button } from './Button';

export function RevokeSessionModal({ isOpen, deviceName, isRevoking, onCancel, onConfirm }) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title="Revoke session">
      <p className="font-sans text-sm text-muted">
        {deviceName ?? 'This device'} will be signed out immediately and will need to log in again.
      </p>
      <div className="mt-6 flex gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          isLoading={isRevoking}
          onClick={onConfirm}
          className="flex-1"
        >
          Revoke
        </Button>
      </div>
    </Modal>
  );
}
