import { useState } from 'react';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StudentSearchResults } from '@/components/features/connections';
import { useModerators } from '@/hooks';
import { UISearch } from '@/ui/components';
import { GrantModeratorButton } from './GrantModeratorButton';

/** The all-students search, submitted with Enter like the exams search, with the grant action on students who aren't moderators yet. */
export function ModeratorSearch() {
  const { t } = useTranslation();
  const form = useForm<{ search: string }>({ defaultValues: { search: '' } });
  const { search: text = '' } = useWatch({ control: form.control });
  // The submitted search; typing doesn't fetch until then, as on the exams page.
  const [query, setQuery] = useState('');
  const { data: moderatorPages } = useModerators();
  const moderatorIds = new Set(
    moderatorPages?.pages.flatMap((page) => page.items ?? []).map(({ userId }) => userId),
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
            moderatorIds.has(student.id) ? (
              <span
                role="img"
                aria-label={t('moderation.alreadyModerator')}
                title={t('moderation.alreadyModerator')}
                className="flex size-9.5 shrink-0 items-center justify-center text-secondary"
              >
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
            ) : (
              <GrantModeratorButton userId={student.id} icon={UserPlus} />
            )
          }
        />
      </div>
    </div>
  );
}
