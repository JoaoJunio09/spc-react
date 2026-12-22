import * as Dialog from '@radix-ui/react-dialog';
import { useNavigate } from 'react-router-dom';
import FeedbackMessage, { type FeedbackVariant } from '../FeedbackMessage';
import './index.css';

type InfoDialogProps = {
  open: boolean;
  title: string;
  description: string;
  variant?: FeedbackVariant;
  buttonText?: string;
  path?: string;
  onOpenChange: (open: boolean) => void;
  onClose?: () => void;
};

function InfoDialog({
  open,
  title,
  description,
  variant = 'info',
  buttonText = 'Entendi',
  path = '/inicio',
  onOpenChange,
  onClose
}: InfoDialogProps) {
  const navigate = useNavigate();

  function handleClose() {
    onOpenChange(false);
    onClose?.();
    navigate(path);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="spc-info-dialog__overlay" />
        <Dialog.Content className="spc-info-dialog__content">
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Description className="sr-only">{description}</Dialog.Description>
          <FeedbackMessage variant={variant} title={title} message={description} />
          <div className="spc-info-dialog__actions">
            <button type="button" className="spc-info-dialog__button" onClick={handleClose}>
              {buttonText}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default InfoDialog;
