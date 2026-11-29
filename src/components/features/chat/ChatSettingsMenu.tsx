import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { WhoCanMessage } from '@/@types';
import { useDropdown, useMyChatSettings, useUpdateMyChatSettings } from '@/hooks';
import { UIButton, UISelect } from '@/ui/components';
import { apiErrorKey, toast, WHO_CAN_MESSAGE } from '@/utils';

/** Desktop: who may send the student a message request, picked in a menu and saved at once. */
export function ChatSettingsMenu() {
  const { t } = useTranslation();
  const { ref, isOpen, toggle } = useDropdown();
  const { data: settings } = useMyChatSettings();
  const { mutate: updateSettings, isPending } = useUpdateMyChatSettings();

  const handleSelect = (whoCanMessage: string) =>
    updateSettings(
      { whoCanMessage: whoCanMessage as WhoCanMessage },
      {
        onSuccess: () => toast.success(t('app.saved')),
        onError: (error) => toast.error(t(apiErrorKey(error))),
      },
    );

  return (
    <div className="relative mr-2 ml-auto" ref={ref} data-dropdown-open={isOpen || undefined}>
      <UIButton
        size="icon"
        bg="secondary"
        aria-label={t('chat.whoCanMessage')}
        aria-expanded={isOpen}
        onClick={toggle}
      >
        <Settings size={17} />
      </UIButton>
      {isOpen && (
        <div
          role="group"
          aria-label={t('chat.whoCanMessage')}
          className="absolute top-full right-0 z-10 mt-2 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-1.5 rounded-2xl border border-white-10 bg-surface-60 p-3 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-[48px]"
        >
          <span className="text-detail font-semibold text-secondary">
            {t('chat.whoCanMessage')}
          </span>
          <UISelect
            label={t('chat.whoCanMessage')}
            value={settings?.whoCanMessage ?? ''}
            options={WHO_CAN_MESSAGE.map(([value, label]) => ({ value, label: t(label) }))}
            disabled={!settings || isPending}
            onChange={handleSelect}
            className="h-10 rounded-full border border-white-10 bg-white-5 px-3.5 text-detail font-semibold text-white transition-colors hover:bg-white-10"
          />
          <p className="text-detail text-secondary">{t('chat.whoCanMessageHint')}</p>
        </div>
      )}
    </div>
  );
}
