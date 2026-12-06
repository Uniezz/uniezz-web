import { Link, useLocation } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { StudentCardProps } from '@/@types';
import { UIAvatar, UIUniversityLogo, UIStaffName } from '@/ui/components';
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
      className="group flex min-h-22 items-center gap-4 px-6 py-4 transition-colors hover:bg-white-5 focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-blue"
    >
      <UIAvatar
        size="lg"
        imgSrc={student.avatarUrl ?? '/app/avatar.png'}
        alt=""
        className="shrink-0"
      />
      <div className="min-w-0 flex-1">
        <h3 className="text-body font-semibold wrap-anywhere text-white">
          <UIStaffName roles={student.roles}>
            {authorName(student) || t('apiState.student')}
          </UIStaffName>
        </h3>
        <p className="mt-1 text-detail leading-relaxed wrap-anywhere text-secondary">
          {university ?? student.universityId.toUpperCase()}
        </p>
        {/* On a phone, the app's logo and short code instead of the full university name. */}
      </div>
      {university && (
        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-white-10 bg-white-5 py-1 pr-2 pl-1 text-micro font-semibold tracking-wide text-secondary">
          <UIUniversityLogo universityId={student.universityId} />
          {/* Trims the text box to the capitals, so they centre optically next to the logo. */}
          <span className="[text-box:trim-both_cap_alphabetic]">
            {student.universityId.toUpperCase()}
          </span>
        </span>
      )}
      <ChevronRight
        className="size-5 shrink-0 text-secondary transition-colors group-hover:text-white"
        aria-hidden="true"
      />
    </Link>
  );
  // A button can't sit inside a link, so the action goes beside it and the whole row highlights.
  if (!action) return card;
  return (
    <div className="flex items-center pr-4 transition-colors hover:bg-white-5 [&>a]:min-w-0 [&>a]:flex-1 [&>a]:hover:bg-transparent">
      {card}
      {action}
    </div>
  );
}
