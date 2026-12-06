import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../cn';
import { UIButton } from '../UIButton';
import {
  dialogOverlayStyles,
  dialogStyles,
  dialogTitleStyles,
  dialogDescriptionStyles,
  dialogCloseStyles,
} from './variants';

export type UIDialogProps = {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  dismissible?: boolean;
  placement?: 'center' | 'right';
  className?: string;
};
export const UIDialog = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  dismissible = true,
  placement = 'center',
  className,
}: UIDialogProps) => {
  const { t } = useTranslation();
  const opener = useRef<HTMLElement | null>(null);
  const content = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root open={open} onOpenChange={dismissible ? onOpenChange : undefined}>
      <Dialog.Portal>
        <Dialog.Overlay className={dialogOverlayStyles()} />
        <Dialog.Content
          ref={content}
          {...(description ? {} : { 'aria-describedby': undefined })}
          onOpenAutoFocus={(event) => {
            opener.current =
              document.activeElement instanceof HTMLElement ? document.activeElement : null;
            // Radix would focus the first tabbable, the close button, and ring it on open; the dialog itself takes focus instead.
            event.preventDefault();
            content.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            if (opener.current?.isConnected) {
              event.preventDefault();
              opener.current.focus();
            }
          }}
          onEscapeKeyDown={(e) => {
            if (!dismissible) e.preventDefault();
          }}
          onPointerDownOutside={(e) => {
            if (!dismissible) e.preventDefault();
          }}
          className={cn(
            dialogStyles({ placement }),
            placement === 'right' && footer && 'bg-surface',
            className,
          )}
        >
          <Dialog.Title className={cn(dialogTitleStyles(), !description && 'mb-6')}>
            {title}
          </Dialog.Title>
          {description && (
            <Dialog.Description className={dialogDescriptionStyles()}>
              {description}
            </Dialog.Description>
          )}
          {dismissible && (
            <Dialog.Close asChild>
              <UIButton
                bg="transparent"
                size="icon"
                className={dialogCloseStyles()}
                aria-label={t('app.close')}
              >
                <X size={18} />
              </UIButton>
            </Dialog.Close>
          )}
          <div
            className={
              placement === 'right'
                ? `scrollbar-hidden flex min-h-0 flex-1 flex-col ${footer ? 'overflow-hidden' : 'overflow-y-auto'}`
                : undefined
            }
          >
            {children}
          </div>
          {footer}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
