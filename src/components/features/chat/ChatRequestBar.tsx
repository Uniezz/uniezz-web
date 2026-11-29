import { useTranslation } from 'react-i18next';

import { ReportButton } from '@/components/features/reports';
import type { ChatConversation } from '@/@types';
import { useAcceptChatRequest, useDeclineChatRequest } from '@/hooks';
import { UIButton } from '@/ui/components';
import { apiErrorKey, chatTitle, toast } from '@/utils';

/**
 * The mobile app's ChatRequestBar in place of the composer while a message request waits.
 * The recipient accepts or declines; the sender, having used their one message, waits.
 */
export function ChatRequestBar({
  conversation,
  onDeclined,
}: {
  conversation: ChatConversation;
  onDeclined: () => void;
}) {
  const { t } = useTranslation();
  const name = chatTitle(conversation, t('app.accountDeleted'));
  const { mutateAsync: accept, isPending: isAccepting } = useAcceptChatRequest(conversation.id);
  const { mutateAsync: decline, isPending: isDeclining } = useDeclineChatRequest(conversation.id);
  const isBusy = isAccepting || isDeclining;

  const handleAccept = async () => {
    try {
      await accept();
    } catch (error) {
      toast.error(t(apiErrorKey(error)));
    }
  };
  const handleDecline = async () => {
    try {
      await decline();
      toast.success(t('chat.requestDeclined'));
      onDeclined();
    } catch (error) {
      toast.error(t(apiErrorKey(error)));
    }
  };

  // Report as an outlined red pill next to Accept and Decline, as in frame 05g.
  function renderReport({ label, onOpen }: { label: string; onOpen: () => void }) {
    return (
      <UIButton
        size="pill"
        bg="ghost"
        className="border-danger/40 text-danger enabled:hover:border-danger enabled:hover:bg-danger-soft"
        aria-label={label}
        onClick={onOpen}
      >
        {t('report.action')}
      </UIButton>
    );
  }

  if (!conversation.incoming) {
    return (
      <div className="flex flex-col gap-1.5 rounded-2xl p-3.5 glass">
        <p className="text-center text-label text-secondary">
          {t('chat.requestWaiting', { name })}
        </p>
      </div>
    );
  }
  return (
    // frame 05g: one compact row, the buttons wrap under the text on a narrow screen
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl px-4 py-3 glass">
      <div className="min-w-48 flex-1">
        <p className="text-label font-semibold">{t('chat.requestFrom', { name })}</p>
        <p className="text-micro text-secondary">{t('chat.requestHint')}</p>
      </div>
      <div className="flex gap-2 max-sm:w-full max-sm:*:flex-1">
        <UIButton size="pill" disabled={isBusy} onClick={() => void handleAccept()}>
          {t('chat.accept')}
        </UIButton>
        <UIButton size="pill" bg="secondary" disabled={isBusy} onClick={() => void handleDecline()}>
          {t('chat.decline')}
        </UIButton>
        {conversation.lastMessage?.id && (
          <ReportButton
            targetType="message"
            targetId={conversation.lastMessage.id}
            placement="bottom"
            renderTrigger={renderReport}
          />
        )}
      </div>
    </div>
  );
}
