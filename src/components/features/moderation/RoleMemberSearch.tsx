import { useState } from 'react';
import { Check } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { RoleMemberSearchProps } from '@/@types';
import { StudentSearchResults } from '@/components/features/connections';
import { useRoleMembers } from '@/hooks';
import { UISearch } from '@/ui/components';
import { AssignRoleButton } from './AssignRoleButton';

/** The all-students search, submitted with Enter like the exams search, with the assign action on students outside the role. */
export function RoleMemberSearch({ role }: RoleMemberSearchProps) {
  const { t } = useTranslation();
  const form = useForm<{ search: string }>({ defaultValues: { search: '' } });
  const { search: text = '' } = useWatch({ control: form.control });
  // The submitted search; typing doesn't fetch until then, as on the exams page.
  const [query, setQuery] = useState('');
  const { data: memberPages } = useRoleMembers(role.id);
  const memberIds = new Set(
    memberPages?.pages.flatMap((page) => page.items ?? []).map(({ userId }) => userId),
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <form
        role="search"
        className="shrink-0"
        onSubmit={form.handleSubmit(({ search }) => setQuery(search.trim()))}
      >
        <UISearch
          value={text}
          onChange={(value) => {
            const next = value.slice(0, 120);
            form.setValue('search', next);
            if (!next.trim()) setQuery('');
          }}
          label={t('students.search')}
        />
      </form>
      <div className="min-h-0 flex-1">
        <StudentSearchResults
          search={query}
          name={query}
          action={(student) =>
            memberIds.has(student.id) ? (
              <span
                role="img"
                aria-label={t('roles.alreadyMember')}
                title={t('roles.alreadyMember')}
                className="flex size-9.5 shrink-0 items-center justify-center text-secondary"
              >
                <Check className="size-5" aria-hidden="true" />
              </span>
            ) : (
              <AssignRoleButton role={role} userId={student.id} />
            )
          }
        />
      </div>
    </div>
  );
}
