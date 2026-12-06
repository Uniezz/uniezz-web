import { UITabs, UITabsList, UITabsTrigger } from '../UITabs';
import { type ReactNode } from 'react';

export type UISegmentedProps = {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  /** Icons shown before an option's label, keyed by the option. */
  icons?: Partial<Record<string, ReactNode>>;
};

/** One choice among a few, as beUI's segmented tabs. Picking the chosen option again still calls `onChange`, so a caller may clear it. */
export const UISegmented = ({ options, value, onChange, label, icons }: UISegmentedProps) => (
  <UITabs value={value} onValueChange={onChange} variant="segment">
    <UITabsList aria-label={label} className="max-w-full flex-wrap">
      {options.map((option) => (
        <UITabsTrigger
          key={option}
          value={option}
          data-ph-capture-attribute-label={`Choose ${label}`}
          className="gap-1.5"
        >
          {icons?.[option]}
          {option}
        </UITabsTrigger>
      ))}
    </UITabsList>
  </UITabs>
);
