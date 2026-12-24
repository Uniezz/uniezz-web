import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { useCancelMeetup, useOfficialMeetups } from '@/hooks';
import { UIButton, UIEmpty, UIQueryError, UISkeleton } from '@/ui/components';
import { dateFormatter } from '@/utils';
import { ConfirmActionButton } from './ConfirmActionButton';
import { MeetupFormDialog } from './MeetupFormDialog';

/** Official plans that are on the app's map, with a way to add one and cancel your own. */
export function MeetupAdmin() {
  const { t, i18n } = useTranslation();
  const { data: meetups = [], isPending, isError, refetch } = useOfficialMeetups();
  const { mutateAsync: cancel } = useCancelMeetup();
  const [creating, setCreating] = useState(false);
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex justify-end">
        <UIButton size="sm" leftIcon={Plus} onClick={() => setCreating(true)}>
          {t('meetups.new')}
        </UIButton>
      </div>
      {isPending ? (
        <div role="status" aria-label={t('apiState.loading')} className="space-y-2">
          {[0, 1, 2].map((index) => (
            <UISkeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : isError && meetups.length === 0 ? (
        <UIQueryError retry={() => void refetch()} />
      ) : meetups.length === 0 ? (
        <UIEmpty>
          <p>{t('meetups.empty')}</p>
        </UIEmpty>
      ) : (
        <ul aria-label={t('meetups.title')} className="min-h-0 flex-1 overflow-y-auto">
          {meetups.map((meetup) => (
            <li
              key={meetup.id}
              className="flex items-center gap-4 border-b border-border px-1 py-3"
            >
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-body font-medium">{meetup.goal}</h3>
                <p className="truncate text-detail text-secondary">
                  {[
                    formatDate.format(new Date(meetup.startsAt)),
                    t('meetups.going', {
                      total: meetup.participantCount,
                      capacity: meetup.capacity,
                    }),
                  ].join(' · ')}
                </p>
              </div>
              {/* The API lets only the author cancel. */}
              {meetup.mine && (
                <ConfirmActionButton
                  label={t('meetups.cancel')}
                  description={t('meetups.cancelDescription')}
                  success={t('meetups.canceled')}
                  subject={meetup.goal}
                  onConfirm={() => cancel(meetup.id)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      <MeetupFormDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
