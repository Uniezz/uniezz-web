import { Link, useLocation } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import type { MeetupCardProps } from '@/@types';
import { useCancelMeetup, useMeetup, useMyProfile, useRemoveContent } from '@/hooks';
import { can, dateFormatter } from '@/utils';
import { ConfirmActionButton } from './ConfirmActionButton';
import { ModerationStudent } from './ModerationStudent';

/** A plan opened on the map: what, when, where, who organizes it, and the way to take it down. */
export function MeetupCard({ meetup }: MeetupCardProps) {
  const { t, i18n } = useTranslation();
  const { data: me } = useMyProfile();
  const { data: details } = useMeetup(meetup.id);
  const { mutateAsync: cancel } = useCancelMeetup();
  const { mutateAsync: removeContent } = useRemoveContent();
  const href = useLocation({ select: (location) => location.href });
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const formatTime = dateFormatter(i18n.resolvedLanguage, { timeStyle: 'short' });

  return (
    <div className="space-y-2 font-sans">
      <h3 className="pr-4 text-body font-semibold wrap-anywhere">{meetup.goal}</h3>
      <div className="text-detail text-secondary">
        <p>
          {formatDate.format(new Date(meetup.startsAt))} –{' '}
          {formatTime.format(new Date(meetup.endsAt))}
        </p>
        <p>{t('meetups.going', { total: meetup.participantCount, capacity: meetup.capacity })}</p>
        {details && <p className="wrap-anywhere">{details.place ?? t('meetups.placeApprox')}</p>}
      </div>
      {details && (
        <Link
          to="/connections/students/$profileId"
          params={{ profileId: details.author.id }}
          search={{ studentSearch: undefined, from: href }}
          data-ph-capture-attribute-label="Open the plan's organizer"
          className="flex text-detail"
        >
          <ModerationStudent userId={details.author.id} />
        </Link>
      )}
      {/* The API lets only the author cancel; others' plans are removed with a reason. */}
      {meetup.mine ? (
        <ConfirmActionButton
          label={t('meetups.cancel')}
          description={t('meetups.cancelDescription')}
          success={t('meetups.canceled')}
          subject={meetup.goal}
          onConfirm={() => cancel(meetup.id)}
        />
      ) : (
        can(me, 'reports') && (
          <ConfirmActionButton
            label={t('moderation.remove')}
            description={t('moderation.removeDescription')}
            success={t('moderation.removed')}
            subject={meetup.goal}
            askGround
            onConfirm={(decision) => removeContent({ type: 'meetup', id: meetup.id, ...decision })}
            icon={Trash2}
            inline
            danger
          />
        )
      )}
    </div>
  );
}
