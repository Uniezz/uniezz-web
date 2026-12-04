import {
  bottomTabsStyles,
  bottomTabsBarStyles,
  bottomTabStyles,
  bottomTabLabelStyles,
  bottomTabStateStyles,
} from './variants';
import { Link, useMatchRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { BOTTOM_TABS, RESET_TAB_SEARCH } from '@/utils';
export const UIBottomTabs = () => {
  const { t } = useTranslation();
  const matchRoute = useMatchRoute();
  return (
    // the mobile app's floating glass tab bar
    <nav aria-label={t('sidebar.mainNavigation')} className={bottomTabsStyles()}>
      <div className={bottomTabsBarStyles()}>
        {BOTTOM_TABS.map(({ to, labelKey, leftIcon: Icon }) => {
          return (
            <Link
              key={to}
              to={to}
              // as the app's tabs: switching tabs isn't a step Back walks through
              replace
              search={
                matchRoute({ to, fuzzy: true }) ? ((() => RESET_TAB_SEARCH) as never) : undefined
              }
              activeProps={{ className: bottomTabStateStyles({ active: true }) }}
              inactiveProps={{ className: bottomTabStateStyles({ active: false }) }}
              data-ph-capture-attribute-label={t(labelKey)}
              className={bottomTabStyles()}
            >
              <Icon size={20} />
              <span className={bottomTabLabelStyles()}>{t(labelKey)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
