import { useFeatureFlagEnabled } from '@posthog/react';
import { useNavigate } from '@tanstack/react-router';
import { Mars, MessageCircle, ShieldPlus, Venus } from 'lucide-react';
import { BlockStudentButton } from '@/components/features/connections';
import { useTranslation } from 'react-i18next';
import type { PublicProfileProps } from '@/@types';
import { useMyProfile, useOpenDirectChat, useUniversities } from '@/hooks';
import {
  UIButton,
  UICopyLink,
  UIPanel,
  UITags,
  UIUniversityLogo,
  UIStaffBadge,
} from '@/ui/components';
import { ReportButton } from '@/components/features/reports';
import { BanButton, GrantModeratorButton } from '@/components/features/moderation';
import { authorName, isAdmin, isStaff, profileUrl } from '@/utils';
import { cn } from '@/ui/cn';
import { FollowButton } from './FollowButton';
import { ProfileFollows } from './ProfileFollows';

export function PublicProfile({ profile }: PublicProfileProps) {
  const { t } = useTranslation();
  const isChatEnabled = useFeatureFlagEnabled('chat') === true;
  const { openChat, isPending } = useOpenDirectChat();
  const navigate = useNavigate();
  const { data: me } = useMyProfile();
  const { data: universities } = useUniversities();
  const university =
    universities?.find((item) => item.id === profile.universityId)?.name ??
    profile.universityId.toUpperCase();
  const isMe = me?.id === profile.id;
  // Avatar first; the avatar alone adds nothing.
  const photos = profile.photos && profile.photos.length > 1 ? profile.photos : [];
  const hasPersonalDetails = Boolean(
    profile.bio || profile.interests?.length || profile.songUrl || photos.length,
  );
  const hasStudyDetails = Boolean(profile.programmes?.length);

  return (
    <UIPanel className="profile-page overflow-hidden p-2">
      <div className="relative isolate overflow-hidden rounded-2xl">
        {/* One banner runs down to the divider, lightly blurred as in the app; scaled so the blur leaves no pale edge. */}
        {profile.bannerUrl && (
          <img
            src={profile.bannerUrl}
            alt=""
            className="absolute inset-0 -z-10 size-full scale-105 object-cover blur-md"
          />
        )}
        <div
          className={cn(
            'relative h-40 overflow-hidden rounded-2xl sm:h-52',
            !profile.bannerUrl && 'profile-cover',
          )}
        >
          {!profile.bannerUrl && (
            <>
              <div className="profile-cover-orbit" />
              <div className="profile-cover-glass pointer-events-none absolute inset-0 rounded-2xl border border-white-10 bg-white-5 backdrop-blur-sm" />
            </>
          )}
          <img
            src="/favicon.png"
            alt=""
            aria-hidden="true"
            className="absolute top-3 right-3 size-12 rounded-xl object-contain max-lg:hidden sm:top-4 sm:right-4"
          />
          <UICopyLink
            url={profileUrl(profile.id)}
            analyticsLabel="Copy profile link"
            iconOnly
            className="absolute top-3 left-3 z-10 size-10 justify-center rounded-full border border-white-10 bg-surface/75 text-white backdrop-blur-md enabled:hover:bg-surface sm:top-4 sm:left-4"
          />
          {me && !isMe && (
            <div className="absolute right-2 bottom-2 z-10 flex flex-col items-end gap-2 rounded-xl border border-white-10 bg-surface/75 px-3 py-2 backdrop-blur-md max-lg:top-3 max-lg:right-3 max-lg:bottom-auto lg:right-3 lg:bottom-3">
              <ReportButton targetType="user" targetId={profile.id} danger />
              {isStaff(me) && <BanButton userId={profile.id} inline />}
              {isAdmin(me) && <GrantModeratorButton userId={profile.id} icon={ShieldPlus} inline />}
              <BlockStudentButton
                studentId={profile.id}
                onBlocked={() =>
                  void navigate({
                    to: '/connections/students',
                    search: { studentSearch: undefined },
                  })
                }
              />
            </div>
          )}
        </div>
        <div
          className={cn(
            profile.bannerUrl ? 'p-2' : 'px-4 pb-8 sm:px-8',
            // the app's shadow for text over the photo
            profile.bannerUrl && 'text-shadow-[0_1px_8px_rgb(12_13_20/0.5)]',
          )}
        >
          {/* On a phone the avatar and name centre under the cover, as in the app's profile hero. */}
          <div
            className={cn(
              'relative grid grid-cols-[auto_minmax(0,1fr)] items-end gap-x-5 max-lg:grid-cols-1 max-lg:justify-items-center lg:gap-x-6',
              // a darker glass card under the avatar and name keeps them readable on a light photo
              profile.bannerUrl &&
                'rounded-2xl border border-white-10 bg-black/40 px-4 py-5 backdrop-blur-xl sm:px-6',
            )}
          >
            <div
              className={cn(
                'rounded-full lg:row-span-2',
                // inside the glass card the avatar sits whole; without a banner it overlaps the cover
                profile.bannerUrl
                  ? 'self-center'
                  : '-mt-10 self-start max-lg:-mt-14 max-lg:self-center lg:-mt-12',
              )}
            >
              <img
                src={profile.avatarUrl ?? '/app/avatar.png'}
                alt=""
                className="size-24 rounded-full bg-surface object-cover max-lg:size-28 lg:size-32"
              />
            </div>
            <div
              className={cn(
                'col-span-2 mt-4 min-w-0 space-y-3 max-lg:col-span-1 max-lg:w-full max-lg:text-center lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:mt-2',
              )}
            >
              <h1
                title={authorName(profile) || undefined}
                className="line-clamp-2 text-xxl leading-tight font-semibold tracking-tight wrap-anywhere lg:text-4xl"
              >
                {authorName(profile) || t('apiState.student')}
                {profile.age !== null && (
                  <span className="font-normal text-secondary">, {profile.age}</span>
                )}
              </h1>
              <UIStaffBadge roles={profile.roles} size="lg" />
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label leading-relaxed text-white-80 max-lg:justify-center">
                <UIUniversityLogo universityId={profile.universityId} className="shrink-0" />
                <span className="min-w-0 wrap-anywhere">{university}</span>
                {profile.gender && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1.5">
                      {profile.gender === 'female' ? (
                        <Venus className="size-4 text-pink" aria-hidden="true" />
                      ) : (
                        <Mars className="size-4 text-blue" aria-hidden="true" />
                      )}
                      {t(
                        profile.gender === 'female'
                          ? 'students.genderFemale'
                          : 'students.genderMale',
                      )}
                    </span>
                  </>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1 max-lg:justify-between max-lg:text-left">
                <ProfileFollows
                  profileId={profile.id}
                  name={authorName(profile) || t('apiState.student')}
                  followersCount={profile.followersCount}
                  followingCount={profile.followingCount}
                  // On a phone each count sits on one line with its label, as in the app.
                  className="max-lg:gap-4 max-lg:[&>button]:flex max-lg:[&>button]:items-baseline max-lg:[&>button]:gap-1 max-lg:[&>button>span:first-child]:text-sm"
                />
                {me && !isMe && (
                  <div className="flex flex-col items-stretch gap-2">
                    <FollowButton profile={profile} />
                    {isChatEnabled && (
                      <UIButton
                        size="sm"
                        bg="secondary"
                        leftIcon={MessageCircle}
                        disabled={isPending}
                        className="h-9 min-h-9 px-4 py-0 text-detail max-lg:h-[31px] max-lg:min-h-[31px] max-lg:px-3.5"
                        onClick={() => void openChat(profile.id)}
                      >
                        {t('app.writeMessage')}
                      </UIButton>
                    )}
                  </div>
                )}
              </div>
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-block max-w-full rounded-sm text-detail wrap-anywhere text-secondary hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-sky"
                >
                  {profile.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 pb-6 sm:px-8 sm:pb-8">
        {(hasPersonalDetails || hasStudyDetails) && (
          <div
            className={cn(
              'grid gap-8 border-t border-white-10 pt-8',
              hasPersonalDetails &&
                hasStudyDetails &&
                'md:grid-cols-[minmax(0,1fr)_minmax(240px,0.8fr)]',
            )}
          >
            {hasPersonalDetails && (
              <div className="min-w-0 space-y-8">
                {photos.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="text-label font-semibold">{t('students.photosTitle')}</h2>
                    <ul className="scrollbar-hidden flex gap-3 overflow-x-auto">
                      {photos.map((url) => (
                        <li key={url} className="shrink-0">
                          <img src={url} alt="" className="size-48 rounded-2xl object-cover" />
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {profile.bio && (
                  <section className="space-y-4">
                    <h2 className="text-label font-semibold">{t('students.bio')}</h2>
                    <p className="max-w-prose text-body leading-relaxed wrap-anywhere whitespace-pre-wrap text-white-80">
                      {profile.bio}
                    </p>
                  </section>
                )}
                {profile.interests && profile.interests.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="text-label font-semibold">{t('students.interests')}</h2>
                    <UITags tags={profile.interests} label={t('students.interests')} />
                  </section>
                )}
                {profile.songUrl && (
                  <section className="space-y-4">
                    <h2 className="text-label font-semibold">{t('students.song')}</h2>
                    <a
                      href={profile.songUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-ph-capture-attribute-label="Open song"
                      className="inline-block max-w-full truncate rounded-sm text-detail text-secondary hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-blue"
                    >
                      {profile.songUrl}
                    </a>
                  </section>
                )}
              </div>
            )}
            {hasStudyDetails && (
              <div
                className={cn(
                  'min-w-0 space-y-8',
                  hasPersonalDetails &&
                    'border-t border-white-10 pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-8',
                )}
              >
                {profile.programmes && profile.programmes.length > 0 && (
                  <section className="space-y-5">
                    <h2 className="text-label font-semibold">{t('app.studyProgrammes')}</h2>
                    <ul className="max-h-120 divide-y divide-white-10 overflow-y-auto pr-2">
                      {profile.programmes.map((programme, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-4 py-5 first:pt-0 last:pb-0"
                        >
                          <UIUniversityLogo
                            universityId={profile.universityId}
                            size="md"
                            className="mt-1"
                          />
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <h3 className="text-md leading-snug font-medium wrap-anywhere">
                              {programme.programme}
                            </h3>
                            <div className="space-y-2 text-detail leading-relaxed text-secondary">
                              {programme.faculty &&
                                programme.faculty.trim() !== programme.programme.trim() && (
                                  <p className="wrap-anywhere">{programme.faculty}</p>
                                )}
                              <div className="flex flex-wrap gap-x-4 gap-y-1">
                                {programme.yearOfStudy != null && (
                                  <span>{t('app.studyYear', { year: programme.yearOfStudy })}</span>
                                )}
                                {programme.isPrimary && (profile.programmes?.length ?? 0) > 1 && (
                                  <span className="text-white-80">{t('app.primary')}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </UIPanel>
  );
}
