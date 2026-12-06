import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { emptyStyles } from './variants';

export type UIEmptyProps = {
  /** Replaces the default message */
  children?: ReactNode;
};

export const UIEmpty = ({ children }: UIEmptyProps) => {
  const { t } = useTranslation();
  return (
    <div role="status" className={emptyStyles()}>
      {children ?? <p>{t('app.empty')}</p>}
    </div>
  );
};
