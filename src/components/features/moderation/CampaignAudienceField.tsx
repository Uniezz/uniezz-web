import { useTranslation } from 'react-i18next';
import type { CampaignAudienceFieldProps } from '@/@types';
import { useUniversities } from '@/hooks';
import { UICheckbox, UIField } from '@/ui/components';

/** Universities grouped by city, where a city ticks all of its own; none ticked means everyone. */
export function CampaignAudienceField({ value, onChange }: CampaignAudienceFieldProps) {
  const { t } = useTranslation();
  const { data: universities = [] } = useUniversities();
  const cities = [...new Set(universities.map(({ city }) => city))].sort();

  const toggle = (ids: string[], checked: boolean) => {
    const others = value.filter((id) => !ids.includes(id));
    onChange(checked ? [...others, ...ids] : others);
  };

  return (
    <UIField labelAs="div" label={t('campaigns.audience')} hint={t('campaigns.audienceHint')}>
      <div className="flex flex-col gap-4">
        {cities.map((city) => {
          const ids = universities
            .filter((university) => university.city === city)
            .map(({ id }) => id);
          const picked = ids.filter((id) => value.includes(id)).length;
          return (
            <div key={city} role="group" aria-label={city} className="flex flex-col gap-3">
              <UICheckbox
                label={city}
                checked={picked === ids.length}
                indeterminate={picked > 0 && picked < ids.length}
                onCheckedChange={(checked) => toggle(ids, checked)}
              />
              {universities
                .filter((university) => university.city === city)
                .map(({ id, name }) => (
                  <UICheckbox
                    key={id}
                    className="ml-6"
                    label={name}
                    checked={value.includes(id)}
                    onCheckedChange={(checked) => toggle([id], checked)}
                  />
                ))}
            </div>
          );
        })}
      </div>
    </UIField>
  );
}
