import { Link } from '@tanstack/react-router';
import { LockKeyhole } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { UIWordmark } from '@/ui/components';

export function AuthBrand() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-[calc(100svh-64px)] flex-1 flex-col justify-between py-2">
      <Link
        to="/"
        data-ph-capture-attribute-label={t('common.appName')}
        aria-label={t('common.appName')}
        className="flex min-h-11 w-fit items-center rounded-lg text-xxl font-semibold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
      >
        <UIWordmark />
      </Link>
      <div className="max-w-130 py-16">
        <h1 className="max-w-115 text-[64px] font-bold tracking-[-2px] text-white">
          {t('auth.brand.headline')}
        </h1>
        <p className="mt-6 block max-w-110 text-sm leading-6 text-secondary">
          {t('auth.brand.description')}
        </p>
      </div>
      <p className="flex items-center gap-2 text-xs text-secondary">
        <LockKeyhole size={14} aria-hidden />
        {t('auth.brand.privacy')}
      </p>
    </div>
  );
}
