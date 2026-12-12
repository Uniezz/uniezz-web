import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Virtuoso } from 'react-virtuoso';
import type { QueuedVerification } from '@/@types';
import {
  useDecideVerification,
  usePendingVerifications,
  useUniversitiesWithDocument,
} from '@/hooks';
import {
  UIButton,
  UIEmpty,
  UIQueryError,
  UISkeleton,
  UITooltip,
  UIImagePreview,
  type UIImagePreviewState,
} from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import {
  dateFormatter,
  moderationErrorMessage,
  toast,
  verificationDeclineReasonLabels,
} from '@/utils';
import { ConfirmActionButton } from './ConfirmActionButton';

/** Student ID photos waiting for a moderator to verify the student, oldest first. */
export function VerificationQueue() {
  const { t, i18n } = useTranslation();
  const [preview, setPreview] = useState<UIImagePreviewState | null>(null);
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    usePendingVerifications();
  const { mutateAsync: decide, isPending: isDeciding, variables } = useDecideVerification();
  const { data: universities = [] } = useUniversitiesWithDocument();
  const requests = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  async function approve(id: string) {
    try {
      await decide({ id, status: 'approved' });
      toast.success(t('moderation.verificationApproved'));
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('moderation.approveVerification'), t));
    }
  }

  const photos = (request: QueuedVerification) =>
    [request.photoUrl, request.backPhotoUrl].filter((url): url is string => !!url);
  const studentName = (request: QueuedVerification) =>
    [request.firstName, request.lastName].filter(Boolean).join(' ') ||
    t('moderation.verificationNoName');

  if (isPending) {
    return (
      <div role="status" aria-label={t('apiState.loading')} className="space-y-3">
        {[0, 1, 2].map((index) => (
          <UISkeleton key={index} className="h-60 w-full" />
        ))}
      </div>
    );
  }
  if (isError && requests.length === 0) return <UIQueryError retry={() => void refetch()} />;
  if (requests.length === 0) {
    return (
      <UIEmpty>
        <p>{t('moderation.noVerifications')}</p>
      </UIEmpty>
    );
  }

  return (
    <>
      <Virtuoso
        data={requests}
        computeItemKey={(_, request) => request.id}
        endReached={() => {
          if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
        }}
        components={listComponents}
        aria-label={t('moderation.verifications')}
        className="min-h-0 flex-1"
        itemContent={(_, request) => (
          <div role="listitem" className="pb-3">
            <article className="space-y-3 rounded-2xl bg-card p-4">
              <header className="flex items-start gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="truncate text-body font-semibold">{studentName(request)}</h3>
                  <p className="text-detail text-secondary">
                    {universities.find((university) => university.id === request.universityId)
                      ?.name ?? request.universityId}{' '}
                    · {formatDate.format(new Date(request.createdAt))}
                  </p>
                </div>
                <UITooltip content={t('moderation.approveVerification')}>
                  <UIButton
                    size="icon"
                    bg="plain"
                    aria-label={t('moderation.approveVerification')}
                    disabled={isDeciding && variables?.id === request.id}
                    onClick={() => void approve(request.id)}
                  >
                    <Check className="size-5" aria-hidden="true" />
                  </UIButton>
                </UITooltip>
                <ConfirmActionButton
                  label={t('moderation.declineVerification')}
                  description={t('moderation.declineVerificationDescription')}
                  success={t('moderation.verificationDeclined')}
                  subject={studentName(request)}
                  askGround
                  grounds={verificationDeclineReasonLabels}
                  noteHint={t('moderation.verificationNoteHint')}
                  onConfirm={(decision) =>
                    decide({ id: request.id, status: 'declined', ...decision })
                  }
                  icon={X}
                  danger
                />
              </header>
              {/* ph-no-capture keeps the student ID photos out of PostHog, should recording ever be turned on. */}
              <div className="ph-no-capture flex gap-3">
                {photos(request).map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() =>
                      setPreview({
                        images: photos(request).map((photo) => ({
                          url: photo,
                          name: t('moderation.studentIdPhoto'),
                        })),
                        index: photos(request).indexOf(url),
                      })
                    }
                    className="block w-60 cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
                    aria-label={t('moderation.openImage')}
                    data-ph-capture-attribute-label="Open student ID photo"
                  >
                    <img
                      src={url}
                      alt=""
                      className="aspect-[3/2] w-full bg-white-5 object-contain"
                    />
                  </button>
                ))}
              </div>
            </article>
          </div>
        )}
      />
      <UIImagePreview
        preview={preview}
        onIndexChange={(index) => setPreview((current) => current && { ...current, index })}
        onClose={() => setPreview(null)}
      />
    </>
  );
}
