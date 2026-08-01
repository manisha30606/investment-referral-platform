import { Modal } from './Modal';
import { Button } from './Button';

export function CancelInvestmentModal({ isOpen, isCancelling, onCancel, onConfirm }) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title="Cancel investment">
      <p className="font-sans text-sm text-muted">
        This stops future ROI from accruing on this investment. It can't be undone. ROI you've
        already earned stays in your wallet.
      </p>
      <div className="mt-6 flex gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Keep investment
        </Button>
        <Button
          type="button"
          variant="danger"
          isLoading={isCancelling}
          onClick={onConfirm}
          className="flex-1"
        >
          Cancel investment
        </Button>
      </div>
    </Modal>
  );
}
