import { UIButton, type UIButtonProps } from '@/ui/components';
import { captureAnalytics, phoneAppStore } from '@/utils';

export type LandingGetAppButtonProps = Omit<UIButtonProps, 'navigateTo' | 'onClick'> & {
  id: string;
};

/** On a phone, opens its app store; on a computer, scrolls to the QR code in the join section. */
export function LandingGetAppButton({ id, ...props }: LandingGetAppButtonProps) {
  const appStore = phoneAppStore();
  const handleClick = () => {
    captureAnalytics('landing_get_app_clicked', { cta: id });
    if (!appStore) document.getElementById('join-qr')?.scrollIntoView({ block: 'center' });
  };
  return <UIButton id={id} navigateTo={appStore} onClick={handleClick} {...props} />;
}
