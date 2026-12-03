// shortcut: device detection is heuristic; replace when a platform capability signal is available.
export function isMobileDevice(userAgent: string, platform: string, touchPoints: number): boolean {
  return (
    /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent) ||
    (platform === 'MacIntel' && touchPoints > 1)
  );
}
export function shouldBlockMobile(mobile: boolean, narrow: boolean): boolean {
  return mobile && narrow;
}

// below Tailwind's `lg`: the screens that mirror the mobile app
export const PHONE_QUERY = '(max-width: 1023.98px)';

export const LONG_PRESS_MS = 500;
