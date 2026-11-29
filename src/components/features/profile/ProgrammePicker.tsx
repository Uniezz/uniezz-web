import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCatalogueProgrammes } from '@/hooks';
import { rowstyles } from '@/ui/components/UIRow/variants';
import { profileSearchQuery } from '@/utils';

const LEVEL_LABELS = {
  first_cycle: 'app.studyLevelFirstCycle',
  second_cycle: 'app.studyLevelSecondCycle',
  long_cycle: 'app.studyLevelLongCycle',
} as const;

export type ProgrammePickerProps = {
  universityId: string;
  /** The picked programme's id; empty until one is picked. */
  programmeId: string;
  /** The picked programme's name, the starting search. */
  name: string;
  onPick: (programmeId: string) => void;
  invalid?: boolean;
};

/** A search field over the university's programmes in the POL-on catalogue, with the matches listed under it. */
export function ProgrammePicker({
  universityId,
  programmeId,
  name,
  onPick,
  invalid,
}: ProgrammePickerProps) {
  const { t } = useTranslation();
  const [text, setText] = useState(name);
  const q = profileSearchQuery(useDeferredValue(text));
  const { data: programmes = [], isPending } = useCatalogueProgrammes({
    universityId,
    ...(q && { q }),
  });

  return (
    <div className="flex flex-col gap-2">
      <input
        type="search"
        autoComplete="off"
        className="app-control"
        value={text}
        placeholder={t('app.pickProgramme')}
        aria-invalid={invalid}
        onChange={(event) => setText(event.target.value)}
      />
      <div
        role="listbox"
        aria-label={t('app.programme')}
        className="scrollbar-hidden flex max-h-[min(60vh,32rem)] flex-col gap-1 overflow-y-auto"
      >
        {programmes.map((programme) => {
          const selected = programme.id === programmeId;
          return (
            <button
              key={programme.id}
              type="button"
              role="option"
              aria-selected={selected}
              data-ph-capture-attribute-label="Pick study programme"
              onClick={() => onPick(programme.id)}
              className={rowstyles({ appearance: 'default', selected })}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-body font-semibold wrap-anywhere text-white">
                  {programme.name}
                </span>
                <span className="text-detail wrap-anywhere text-secondary">
                  {[t(LEVEL_LABELS[programme.level]), programme.faculty]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </span>
            </button>
          );
        })}
        {!isPending && programmes.length === 0 && (
          <p className="px-3.5 py-2.5 text-detail text-secondary">{t('app.empty')}</p>
        )}
      </div>
    </div>
  );
}
