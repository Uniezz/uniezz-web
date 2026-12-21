import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useUnsubscribeFromEmailNews } from '@/hooks';
import { optionalSearchStringSchema } from '@/schemas';
import { UIButton, UIText, UIWordmark } from '@/ui/components';
import { unsubscribeRouteHead } from '@/utils/routeHead';

// The link in campaign emails. A button and not the visit itself: mail scanners open every link.
export const Route = createFileRoute('/unsubscribe')({
  validateSearch: (search: Record<string, unknown>) => ({
    id: optionalSearchStringSchema.parse(search.id),
  }),
  head: () => unsubscribeRouteHead(),
  component: UnsubscribePage,
});

function UnsubscribePage() {
  const { t } = useTranslation();
  const { id } = Route.useSearch();
  const { mutate: unsubscribe, isPending, isSuccess, isError } = useUnsubscribeFromEmailNews();

  return (
    <main className="bg-app mx-auto flex min-h-svh max-w-md flex-col justify-center gap-6 px-8 text-white">
      <UIWordmark className="text-xl font-semibold tracking-tight" />
      <h1 className="text-4xl font-semibold tracking-tight">{t('unsubscribe.title')}</h1>
      <UIText color="gray">{t('unsubscribe.description')}</UIText>
      {isSuccess ? (
        <UIText role="status">{t('unsubscribe.done')}</UIText>
      ) : (
        <>
          <UIButton disabled={!id || isPending} onClick={() => id && unsubscribe(id)}>
            {t('unsubscribe.submit')}
          </UIButton>
          {(isError || !id) && <UIText role="alert">{t('unsubscribe.failed')}</UIText>}
        </>
      )}
    </main>
  );
}
