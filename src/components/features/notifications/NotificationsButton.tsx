import { useState } from 'react';

import { UINotificationsButton, type UINotificationsButtonProps } from '@/ui/components';
import { NotificationsDialog } from './NotificationsDialog';

/** The bell, and the notifications panel it opens on the right. */
export function NotificationsButton({
  appearance,
}: Pick<UINotificationsButtonProps, 'appearance'>) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <UINotificationsButton appearance={appearance} onClick={() => setIsOpen(true)} />
      <NotificationsDialog open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
