import { useNavigate } from '@tanstack/react-router';
import { LogOut, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChatConversation } from '@/@types';
import { useChatMembers, useLeaveChatGroup, useRemoveChatMember } from '@/hooks';
import { MAX_GROUP_MEMBERS } from '@/schemas';
import { UIAvatar, UIButton, UIPanel, UIQueryError, UIRowGroup } from '@/ui/components';
import { apiErrorKey, chatTitle, initials, toast } from '@/utils';
import { ChatConfirm } from './ChatConfirm';
import { ChatRowSkeletons } from './ChatRowSkeletons';
import { GroupMember } from './GroupMember';
import { RenameGroupDialog } from './RenameGroupDialog';

export function GroupSettingsScreen({
  conversation,
  onClose,
}: {
  conversation: ChatConversation;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id, myRole, memberCount } = conversation;
  const { data, isPending, isError, refetch } = useChatMembers(id);
  const { mutate: remove, isPending: isRemoving } = useRemoveChatMember(id);
  const { mutate: leave, isPending: isLeaving } = useLeaveChatGroup(id);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [removing, setRemoving] = useState<{ userId: string; name: string } | null>(null);
  const members = data?.items ?? [];
  const title = chatTitle(conversation, t('app.accountDeleted'));
  const onError = (error: unknown) => toast.error(t(apiErrorKey(error)));

  return (
    <UIPanel
      data-hide-bottom-tabs
      className="flex h-full min-h-0 flex-col gap-5 overflow-y-auto p-5 max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:rounded-none max-lg:bg-ink max-lg:pt-[max(16px,env(safe-area-inset-top))] max-lg:pb-[max(16px,env(safe-area-inset-bottom))]"
    >
      <header className="flex items-center gap-2">
        <h1 className="flex-1 text-section font-semibold">{t('chat.groupInfo')}</h1>
        {myRole === 'owner' && (
          <UIButton
            bg="glass"
            data-ph-capture-attribute-label="Edit group name"
            onClick={() => setEditing(true)}
          >
            {t('app.edit')}
          </UIButton>
        )}
        <UIButton
          size="square"
          bg="transparent"
          aria-label={t('app.close')}
          data-ph-capture-attribute-label="Close group info"
          onClick={onClose}
        >
          <X size={18} />
        </UIButton>
      </header>
      <div className="flex flex-col items-center gap-2 text-center">
        <UIAvatar size="lg" className="[&>div]:size-18" avatarSymbols={initials(title)} alt="" />
        <h2 className="max-w-full text-card-title font-semibold wrap-anywhere">{title}</h2>
        <p className="text-detail text-secondary">
          {t('chat.members', { count: memberCount ?? members.length })}
        </p>
        <UIButton
          bg="glass"
          leftIcon={Plus}
          disabled={memberCount == null || memberCount >= MAX_GROUP_MEMBERS}
          onClick={() => void navigate({ to: '/chat/new-group', search: { groupId: id } })}
        >
          {t('app.addPeople')}
        </UIButton>
      </div>
      <section className="flex flex-col gap-2">
        <h2 className="text-label font-semibold">{t('chat.groupMembers')}</h2>
        {isError ? (
          <UIQueryError retry={() => void refetch()} />
        ) : isPending ? (
          <ChatRowSkeletons count={4} />
        ) : (
          <UIRowGroup label={t('chat.groupMembers')}>
            {(expanded ? members : members.slice(0, 5)).map((member) => (
              <GroupMember
                key={member.student.id ?? member.joinedAt}
                member={member}
                canRemove={
                  myRole === 'owner' && member.role !== 'owner' && Boolean(member.student.id)
                }
                onRemove={setRemoving}
              />
            ))}
          </UIRowGroup>
        )}
        {!isError && !expanded && members.length > 5 && (
          <UIButton
            bg="transparent"
            data-ph-capture-attribute-label="Show all group members"
            onClick={() => setExpanded(true)}
          >
            {t('chat.showAllMembers', { total: members.length })}
          </UIButton>
        )}
      </section>
      <UIButton
        className="mt-auto shrink-0 text-red"
        bg="glass"
        leftIcon={LogOut}
        onClick={() => setLeaving(true)}
      >
        {t('chat.leaveGroup')}
      </UIButton>
      {editing && myRole === 'owner' && (
        <RenameGroupDialog
          conversationId={id}
          name={conversation.name ?? ''}
          onClose={() => setEditing(false)}
        />
      )}
      <ChatConfirm
        open={!!removing}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
        title={t('chat.removeMemberTitle', { name: removing?.name ?? '' })}
        confirmLabel={t('app.remove')}
        isPending={isRemoving}
        onConfirm={() => {
          if (removing) remove(removing.userId, { onSuccess: () => setRemoving(null), onError });
        }}
      />
      <ChatConfirm
        open={leaving}
        onOpenChange={setLeaving}
        title={t('chat.leaveGroupTitle')}
        description={t('chat.leaveGroupDescription')}
        confirmLabel={t('chat.leaveGroup')}
        isPending={isLeaving}
        onConfirm={() =>
          leave(undefined, {
            onSuccess: () =>
              void navigate({
                to: '/chat',
                search: { conversationId: undefined, userId: undefined },
                replace: true,
              }),
            onError,
          })
        }
      />
    </UIPanel>
  );
}
