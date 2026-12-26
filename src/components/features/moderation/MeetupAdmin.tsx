import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { useMeetups } from '@/hooks';
import { UIButton, UIEmpty, UIQueryError, UISegmented, UISkeleton } from '@/ui/components';
import { cn } from '@/ui/cn';
import { dateFormatter } from '@/utils';
import { MeetupFormDialog } from './MeetupFormDialog';

const MeetupMap = lazy(() => import('./MeetupMap'));

const officialDot = <span aria-hidden className="size-2 shrink-0 rounded-full bg-[#ffc24d]" />;
const studentDot = <span aria-hidden className="size-2 shrink-0 rounded-full bg-[#a855f7]" />;

/** Every plan on the app's map, official and students', with a way to add an official one. */
export function MeetupAdmin() {
  const { t, i18n } = useTranslation();
  const { data = [], isPending, isError, refetch } = useMeetups();
  const [filter, setFilter] = useState<'all' | 'official' | 'students'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const labels = {
    all: t('meetups.all'),
    official: t('meetups.official'),
    students: t('meetups.students'),
  };
  const meetups = data.filter(
    ({ official }) => filter === 'all' || official === (filter === 'official'),
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <UISegmented
          label={t('meetups.title')}
          options={Object.values(labels)}
          value={labels[filter]}
          onChange={(label) =>
            setFilter(
              (['official', 'students'] as const).find((key) => labels[key] === label) ?? 'all',
            )
          }
          icons={{ [labels.official]: officialDot, [labels.students]: studentDot }}
        />
        <UIButton size="sm" leftIcon={Plus} onClick={() => setCreating(true)}>
          {t('meetups.new')}
        </UIButton>
      </div>
      {isPending ? (
        <div role="status" aria-label={t('apiState.loading')} className="min-h-0 flex-1">
          <UISkeleton className="h-full w-full" />
        </div>
      ) : isError && data.length === 0 ? (
        <UIQueryError retry={() => void refetch()} />
      ) : (
        <div className="flex min-h-0 flex-1 gap-4">
          <div className="min-w-0 flex-1">
            <Suspense fallback={<UISkeleton className="h-full w-full" />}>
              <MeetupMap
                meetups={meetups}
                selected={meetups.find(({ id }) => id === selectedId)}
                onSelect={setSelectedId}
              />
            </Suspense>
          </div>
          {meetups.length === 0 ? (
            <div className="w-72 shrink-0">
              <UIEmpty>
                <p>{t('meetups.empty')}</p>
              </UIEmpty>
            </div>
          ) : (
            <ul aria-label={t('meetups.title')} className="w-72 shrink-0 overflow-y-auto">
              {meetups.map((meetup) => (
                <li key={meetup.id} className="border-b border-border">
                  <button
                    type="button"
                    aria-pressed={meetup.id === selectedId}
                    data-ph-capture-attribute-label="Open plan from the list"
                    onClick={() => setSelectedId(meetup.id)}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-white-5',
                      meetup.id === selectedId && 'bg-white-5',
                    )}
                  >
                    {meetup.official ? officialDot : studentDot}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body font-medium">{meetup.goal}</span>
                      <span className="block truncate text-detail text-secondary">
                        {[
                          formatDate.format(new Date(meetup.startsAt)),
                          `${meetup.participantCount}/${meetup.capacity}`,
                        ].join(' · ')}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <MeetupFormDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
