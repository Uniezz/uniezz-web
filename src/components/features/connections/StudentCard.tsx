import { BadgeCheck } from 'lucide-react';
import { Link, useLocation } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { StudentCardProps } from '@/@types';
import { UIAvatar, UIStaffName } from '@/ui/components';
import { authorName } from '@/utils';

export function StudentCard({ student, search, university, action }: StudentCardProps) {
  const { t } = useTranslation();
  const href = useLocation({ select: (location) => location.href });
  const card = (
    <Link
      to="/connections/students/$profileId"
      params={{ profileId: student.id }}
      data-ph-capture-attribute-label="Open student profile"
      search={{ studentSearch: search, from: href }}
      className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-white-5 focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <UIAvatar
        size="md"
        imgSrc={student.avatarUrl ?? '/app/avatar.png'}
        alt=""
        className="shrink-0"
      />
      <div className="min-w-0 flex-1">
        <h3 className="flex items-center gap-1 text-body font-medium text-white">
          <UIStaffName staff={student}>{authorName(student) || t('apiState.student')}</UIStaffName>
          {student.verified && (
            <BadgeCheck
              role="img"
              aria-label={t('students.verified')}
              className="size-4 shrink-0 text-sky"
            />
          )}
        </h3>
        <p className="truncate text-detail text-secondary">
          {university ?? student.universityId.toUpperCase()}
        </p>
      </div>
    </Link>
  );
  // A button can't sit inside a link, so the action goes beside it and the whole row highlights.
  if (!action) return card;
  return (
    <div className="flex items-center pr-2 transition-colors hover:bg-white-5 [&>a]:min-w-0 [&>a]:flex-1 [&>a]:hover:bg-transparent">
      {card}
      {action}
    </div>
  );
}
