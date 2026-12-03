import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { UIAvatar, UIButton, UIStaffName } from '@/ui/components';
import { initials } from '@/utils';

export function ChatHeader({
  title,
  roles,
  avatarUrl,
  onBack,
  onOpenProfile,
  status,
  children,
}: {
  title: string;
  /** A direct chat's peer's staff roles, for the badge beside the name. */
  roles?: string[] | null;
  /** A line under the title, such as who is typing. */
  status?: React.ReactNode;
  avatarUrl?: string;
  onBack: () => void;
  /** A direct chat: open the other student's profile. */
  onOpenProfile?: () => void;
  children?: React.ReactNode;
}) {
  const { t } = useTranslation();
  const identity = (
    <>
      <UIAvatar imgSrc={avatarUrl} avatarSymbols={initials(title)} className="max-lg:*:size-8" />
      <div className="flex min-w-0 flex-col">
        <h2 className="min-w-0 text-section font-semibold max-lg:text-base">
          <UIStaffName roles={roles}>{title}</UIStaffName>
        </h2>
        {status}
      </div>
    </>
  );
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
      {onOpenProfile ? (
        <button
          type="button"
          onClick={onOpenProfile}
          data-ph-capture-attribute-label="Open chat profile"
          className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-blue max-lg:gap-2.5"
        >
          {identity}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3 max-lg:gap-2.5">{identity}</div>
      )}
      {children}
    </div>
  );
}
