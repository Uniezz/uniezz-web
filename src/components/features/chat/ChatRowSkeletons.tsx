import { useTranslation } from 'react-i18next';

/** The mobile app's UISkeletonRow with large avatars. */
export function ChatRowSkeletons({ count = 8 }: { count?: number }) {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t('apiState.loading')} className="flex flex-col">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="flex items-center gap-3 py-2.5">
          <span className="size-12 shrink-0 animate-pulse rounded-full bg-white-10" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-3.5 w-1/2 animate-pulse rounded-full bg-white-10" />
            <span className="h-3 w-3/4 animate-pulse rounded-full bg-white-10" />
          </span>
        </div>
      ))}
    </div>
  );
}
