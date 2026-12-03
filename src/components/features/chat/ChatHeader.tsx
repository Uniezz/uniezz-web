import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { UIAvatar, UIButton } from '@/ui/components';
import { initials } from '@/utils';

export function ChatHeader({
  title,
  avatarUrl,
  onBack,
  status,
  children,
}: {
  title: string;
  /** A line under the title, such as who is typing. */
  status?: React.ReactNode;
  avatarUrl?: string;
  onBack: () => void;
  children?: React.ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-3 border-b border-white-5 px-5 py-4 max-lg:gap-2.5 max-lg:border-b-0 max-lg:px-4 max-lg:py-2">
      <UIButton
        bg="transparent"
        size="icon"
        className="lg:hidden"
        aria-label={t('app.back')}
        onClick={onBack}
      >
        <ArrowLeft size={18} />
      </UIButton>
      <UIAvatar imgSrc={avatarUrl} avatarSymbols={initials(title)} className="max-lg:*:size-8" />
      <div className="flex min-w-0 flex-col">
        <h2 className="text-section font-semibold max-lg:min-w-0 max-lg:truncate max-lg:text-base">
          {title}
        </h2>
        {status}
      </div>
      {children}
    </div>
  );
}
