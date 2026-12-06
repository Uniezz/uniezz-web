import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Skeleton } from 'skullet/react';

import { myProfileQueryOptions } from '@/hooks';
import { UIQueryError } from '@/ui/components';
import { ProfileEditor } from '@/components/features/profile';
import { sampleProfile } from '@/utils';

export const Route = createFileRoute('/_app/profile')({
  loader: ({ context }) => context.queryClient.ensureQueryData(myProfileQueryOptions()),
  pendingComponent: ProfileSkeleton,
  errorComponent: ProfileError,
  component: ProfilePage,
});

function ProfileSkeleton() {
  const { t } = useTranslation();
  // on a phone, the mobile app's header over its hero skeleton

  return (
    <Skeleton loading label={t('apiState.loading')}>
      <div inert>
        <ProfileEditor profile={sampleProfile} showPosts={false} />
      </div>
    </Skeleton>
  );
}

function ProfileError() {
  const router = useRouter();
  const handleRetry = () => void router.invalidate();
  return <UIQueryError retry={handleRetry} />;
}

function ProfilePage() {
  const loaded = Route.useLoaderData();
  return <ProfileEditor profile={loaded} />;
}
