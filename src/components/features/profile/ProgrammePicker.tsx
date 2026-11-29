import { GraduationCap } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCatalogueProgrammes, useDropdown } from '@/hooks';
import { UIMenu } from '@/ui/components';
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
  /** The picked programme's name, shown in the field until the student types. */
  name: string;
  onPick: (programmeId: string) => void;
  invalid?: boolean;
};

/** A search field over the university's programmes in the POL-on catalogue; picking one sets its id. */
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
  const { ref, isOpen, toggle, close } = useDropdown();
  const { data: programmes = [] } = useCatalogueProgrammes(
    { universityId, ...(q && { q }) },
    isOpen,
  );
  const options = programmes.map((programme) => ({
    value: programme.id,
    label: [programme.name, t(LEVEL_LABELS[programme.level]), programme.faculty]
      .filter(Boolean)
      .join(' · '),
    Icon: GraduationCap,
  }));
  const handleOpen = () => !isOpen && toggle();
  const handleSelect = (id: string) => {
    const programme = programmes.find((item) => item.id === id);
    if (!programme) return;
    setText(programme.name);
    onPick(programme.id);
    close();
  };

  return (
    <div
      className="relative"
      ref={ref}
      data-dropdown-open={isOpen || undefined}
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
    >
      <input
        autoComplete="off"
        className="app-control"
        value={text}
        placeholder={t('app.pickProgramme')}
        aria-invalid={invalid}
        aria-expanded={isOpen}
        onFocus={handleOpen}
        onChange={(event) => {
          setText(event.target.value);
          handleOpen();
        }}
      />
      {isOpen && options.length > 0 && (
        <UIMenu
          options={options}
          value={programmeId}
          className="left-0 max-h-60 w-full overflow-y-auto"
          onSelect={handleSelect}
        />
      )}
    </div>
  );
}
