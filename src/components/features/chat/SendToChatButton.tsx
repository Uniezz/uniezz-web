import { Send } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ChatCardRequest } from '@/@types';
import { UIButton } from '@/ui/components';
import { cn } from '@/ui/cn';
import { ChatShareDialog } from './ChatShareDialog';

/** Sends a card of a post, course or notes to a chat the student picks, as the app's ShareToChatSheet. */
export function SendToChatButton({
  card,
  isGlass = false,
  className,
}: {
  card: ChatCardRequest;
  /** the phone header's glass square, beside its other actions */
  isGlass?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <UIButton
        bg={isGlass ? 'glass' : 'transparent'}
        size={isGlass ? 'square' : 'pill'}
        aria-label={t('chat.sendToChat')}
        className={cn(
          !isGlass && 'min-h-0 border-0 p-0 enabled:hover:bg-transparent max-lg:text-white-60',
          className,
        )}
        onClick={() => setIsOpen(true)}
      >
        <Send
          size={isGlass ? 18 : 16}
          className={cn(!isGlass && 'max-lg:size-3.5')}
          aria-hidden="true"
        />
      </UIButton>
      <ChatShareDialog content={{ card }} open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
