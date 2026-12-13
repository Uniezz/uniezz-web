import type { WithRoles } from '@/@types';
import { UIAvatar, UIStaffName } from '@/ui/components';
import { initials } from '@/utils';

export function ChatHeader({
  title,
  staff,
  avatarUrl,
  onOpenProfile,
  status,
  children,
}: {
  title: string;
  /** A direct chat's peer, for the staff badge beside the name. */
  staff?: WithRoles;
  /** A line under the title, such as who is typing. */
  status?: React.ReactNode;
  avatarUrl?: string;
  onBack: () => void;
  /** A direct chat: open the other student's profile. */
  onOpenProfile?: () => void;
  children?: React.ReactNode;
}) {
  const identity = (
    <>
      <UIAvatar imgSrc={avatarUrl} avatarSymbols={initials(title)} className="" />
      <div className="flex min-w-0 flex-col">
        <h2 className="min-w-0 text-section font-semibold">
          <UIStaffName staff={staff}>{title}</UIStaffName>
        </h2>
        {status}
      </div>
    </>
  );
  return (
    <div className="flex items-center gap-3 border-b border-white-5 px-5 py-4">
      {onOpenProfile ? (
        <button
          type="button"
          onClick={onOpenProfile}
          data-ph-capture-attribute-label="Open chat profile"
          className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-blue"
        >
          {identity}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">{identity}</div>
      )}
      {children}
    </div>
  );
}
