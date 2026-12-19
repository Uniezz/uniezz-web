import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import type { University } from '@/@types/auth';
import { useUniversitiesWithDocument } from '@/hooks';
import { UIButton, UIEmpty, UIQueryError, UISkeleton, UIUniversityLogo } from '@/ui/components';
import { UNIVERSITY_AUTH_METHODS } from '@/utils';
import { UniversityFormDialog } from './UniversityFormDialog';

/** The universities students can log in to, DOCUMENT ones included, with add and edit. */
export function UniversityAdmin() {
  const { t } = useTranslation();
  const { data: universities = [], isPending, isError, refetch } = useUniversitiesWithDocument();
  // `null`: the dialog adds a new university.
  const [editing, setEditing] = useState<University | null | undefined>(undefined);
  const authLabel = (method: string) => {
    const labelKey = UNIVERSITY_AUTH_METHODS.find(({ value }) => value === method)?.labelKey;
    return labelKey ? t(labelKey) : method;
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex justify-end">
        <UIButton size="sm" leftIcon={Plus} onClick={() => setEditing(null)}>
          {t('moderation.newUniversity')}
        </UIButton>
      </div>
      {isPending ? (
        <div role="status" aria-label={t('apiState.loading')} className="space-y-2">
          {[0, 1, 2].map((index) => (
            <UISkeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : isError ? (
        <UIQueryError retry={() => void refetch()} />
      ) : universities.length === 0 ? (
        <UIEmpty>
          <p>{t('moderation.noUniversities')}</p>
        </UIEmpty>
      ) : (
        // a short list by design (the API does not paginate it), so no virtualization
        <div
          role="list"
          aria-label={t('moderation.universities')}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          {universities.map((university) => (
            <div
              key={university.id}
              role="listitem"
              className="flex items-center gap-4 border-b border-border px-1 py-3"
            >
              <UIUniversityLogo universityId={university.id} />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-body font-medium">{university.name}</h3>
                <p className="truncate text-detail text-secondary">
                  {[
                    university.id,
                    authLabel(university.authMethod),
                    ...(university.domains ?? []),
                    t('moderation.universityFacultyCount', {
                      count: university.faculties?.length ?? 0,
                    }),
                  ].join(' · ')}
                </p>
              </div>
              <UIButton size="sm" bg="secondary" onClick={() => setEditing(university)}>
                {t('moderation.editUniversity')}
              </UIButton>
            </div>
          ))}
        </div>
      )}
      <UniversityFormDialog
        open={editing !== undefined}
        university={editing ?? undefined}
        onClose={() => setEditing(undefined)}
      />
    </div>
  );
}
