import { type ReactNode } from 'react';
import { type LucideIcon } from 'lucide-react';
import { cn } from '../../cn';
import { UIButton } from '../UIButton';
import { UISearch } from '../UISearch';
export type UITopbarProps = {
  title: string;
  subtitle?: string;
  action?: { label: string; icon: LucideIcon; onClick?: () => void };
  search?: { value: string; onChange: (value: string) => void; label: string };
  /** Round icon buttons on the title line; `danger` paints the icon red. */
  actions?: { label: string; icon: LucideIcon; onClick: () => void; danger?: boolean }[];
  children?: ReactNode;
  sticky?: boolean;
};
export function UITopbar({
  title,
  subtitle,
  action,
  search,
  actions,
  children,
  sticky,
}: UITopbarProps) {
  return (
    <header
      className={cn(
        'mb-6 flex flex-wrap items-end gap-3',
        // Bleeds over <main> padding so content scrolls under the blurred bar.
        sticky && 'scroll-blur sticky top-0 z-30 -mx-10 -mt-7 px-10 pt-7 pb-4',
      )}
    >
      <div className="min-w-0 flex-1">
        {subtitle && (
          <p className="mb-1.5 text-body leading-[1.2] font-medium text-secondary">{subtitle}</p>
        )}
        <h1 className="text-page-title leading-none font-bold tracking-[-1.4px]">{title}</h1>
      </div>
      {search && (
        <div className="w-75">
          <UISearch
            {...search}
            className="gap-2.5 px-4 text-body backdrop-blur-[40px] [&_svg]:size-4.25"
          />
        </div>
      )}
      {children && <div className="contents">{children}</div>}
      {action && (
        <UIButton
          size="sm"
          leftIcon={action.icon}
          onClick={action.onClick}
          aria-label={action.label}
        >
          {action.label}
        </UIButton>
      )}
      {actions?.map(({ label, icon: Icon, onClick, danger }) => (
        <UIButton
          key={label}
          size="icon"
          bg="secondary"
          onClick={onClick}
          aria-label={label}
          className={cn('shrink-0', danger && 'text-red')}
        >
          <Icon size={18} />
        </UIButton>
      ))}
    </header>
  );
}
