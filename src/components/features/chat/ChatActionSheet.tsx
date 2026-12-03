import type { ReactNode } from 'react';

import type { Option } from '@/@types';
import { UIDialog } from '@/ui/components';

/** The web stand-in for the app's native context menu: a bottom sheet of actions. */
export function ChatActionSheet({
  open,
  onOpenChange,
  title,
  options,
  onSelect,
  header,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  options: Option[];
  onSelect: (value: string) => void;
  /** Content above the actions, such as a row of reactions. */
  header?: ReactNode;
}) {
  return (
    <UIDialog
      open={open}
      onOpenChange={onOpenChange}
      placement="bottom"
      title={title}
      className="max-lg:rounded-t-feature max-lg:px-4 max-lg:[&>h2]:sr-only"
    >
      {header}
      <ul className="mt-2 flex flex-col overflow-hidden rounded-2xl border border-white-10 bg-white-5">
        {options.map(({ value, label, danger }) => (
          <li key={value} className="border-b border-white-5 last:border-b-0">
            <button
              type="button"
              data-ph-capture-attribute-label={`Message menu ${value}`}
              onClick={() => {
                onOpenChange(false);
                onSelect(value);
              }}
              className={`w-full px-4 py-3.5 text-left text-base font-medium focus-visible:outline-2 focus-visible:outline-blue active:bg-white-10 ${danger ? 'text-red' : 'text-white'}`}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </UIDialog>
  );
}
