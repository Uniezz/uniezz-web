import { Copy } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { DailyQuests } from '@/@types';
import { UIButton, UIPanel } from '@/ui/components';
import { cn } from '@/ui/cn';

type RewardsPinnedBarProps = {
  inviteCode?: string;
  onInvitePress: () => void;
  onCopyPress: () => void;
  isInviteShown: boolean;
  quests?: DailyQuests;
  areQuestsShown: boolean;
};

/** Invite code and quest progress pinned under the tabs once their cards scroll away, as on mobile. */
export function RewardsPinnedBar({
  inviteCode,
  onInvitePress,
  onCopyPress,
  isInviteShown,
  quests,
  areQuestsShown,
}: RewardsPinnedBarProps) {
  const { t } = useTranslation();
  const questList = quests?.quests ?? [];
  const doneCount = questList.filter(({ done }) => done).length;
  const questRatio = questList.length ? doneCount / questList.length : 0;

  return (
    <div className="pointer-events-none flex flex-col gap-2">
      {inviteCode ? (
        <PinnedLine shown={isInviteShown}>
          <UIButton
            bg="coin"
            className="pointer-events-auto flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3.5 font-semibold"
            aria-label={`${t('rewards.inviteFriends')}: ${inviteCode}`}
            onClick={onInvitePress}
          >
            <span>{inviteCode}</span>
            <button
              type="button"
              aria-label={`${t('chat.copy')}: ${inviteCode}`}
              data-ph-capture-attribute-label="Copy invite code"
              className="rounded-full p-1 focus-visible:outline-2 focus-visible:outline-blue"
              onClick={(event) => {
                event.stopPropagation();
                onCopyPress();
              }}
            >
              <Copy size={18} aria-hidden="true" />
            </button>
          </UIButton>
        </PinnedLine>
      ) : null}
      {quests ? (
        <PinnedLine shown={areQuestsShown}>
          <UIPanel
            surface="tint"
            className="pointer-events-auto flex items-center gap-2.5 rounded-2xl px-4 py-3.5"
          >
            <span className="shrink-0 text-label font-semibold">{t('rewards.questsTitle')}</span>
            <span className="shrink-0 text-label text-secondary">
              {doneCount}/{questList.length}
            </span>
            <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white-10">
              <div
                className={cn(
                  'h-full rounded-full transition-[width] duration-300',
                  quests.completed ? 'bg-green' : 'bg-amber',
                )}
                style={{ width: `${questRatio * 100}%` }}
              />
            </div>
          </UIPanel>
        </PinnedLine>
      ) : null}
    </div>
  );
}

function PinnedLine({ shown, children }: { shown: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        'transition-[opacity,transform] duration-200',
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0',
      )}
    >
      {children}
    </div>
  );
}
