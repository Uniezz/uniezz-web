import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { PostComposer } from '@/components/features/feed';
import { useFeedPost, useGoBack, useMyProfile, useUpdateFeedPost } from '@/hooks';
import { UIDialog, UIEmpty, UIQueryError } from '@/ui/components';
import { postFormDefaults, toast } from '@/utils';

export const Route = createFileRoute('/_app/feed/post/$postId/edit')({
  remountDeps: ({ params }) => params.postId,
  component: EditPostPage,
});

function EditPostPage() {
  const { postId } = Route.useParams();
  const goBack = useGoBack();
  const { t } = useTranslation();
  const {
    data: post,
    isPending: isLoadingPost,
    isError: postError,
    refetch: refetchPost,
  } = useFeedPost(postId);
  const { data: profile, isPending: isLoadingProfile, refetch: refetchProfile } = useMyProfile();
  const { mutateAsync: updatePost, isPending } = useUpdateFeedPost();

  // Back to the post, so Back afterwards can't reopen the form.
  function backToPost(ignoreBlocker = false) {
    goBack({ to: '/feed/post/$postId', params: { postId } }, ignoreBlocker);
  }

  if (isLoadingPost || isLoadingProfile || !post || !profile || profile.id !== post.author.id) {
    // On a phone, the mobile app's edit screen frame: its header over a placeholder or the error.

    return (
      <UIDialog
        open
        placement="right"
        onOpenChange={(open) => {
          if (!open) backToPost();
        }}
        title={t('apiState.editPost')}
        description={t('postComposer.subtitle')}
      >
        {isLoadingPost || isLoadingProfile ? (
          <p role="status">{t('apiState.loading')}</p>
        ) : !post || !profile ? (
          <UIQueryError retry={() => void (postError ? refetchPost() : refetchProfile())} />
        ) : (
          <UIEmpty />
        )}
      </UIDialog>
    );
  }

  return (
    <PostComposer
      post={post}
      isPending={isPending}
      onCancel={() => backToPost()}
      onSubmit={async (values) => {
        const original = postFormDefaults(post);
        await updatePost({
          id: postId,
          body: {
            title: values.title,
            content: values.body,
            tags: values.tags,
            ...(post.type === 'event' &&
            (values.date !== original.date || values.time !== original.time)
              ? { eventDate: new Date(`${values.date}T${values.time}`).toISOString() }
              : {}),
          },
        });
        toast.success(t('app.saved'));
        backToPost(true);
      }}
    />
  );
}
