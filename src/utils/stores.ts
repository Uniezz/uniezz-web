// Store logos (Simple Icons, 24×24). A store without href is not published yet.
export const APP_STORES = [
  {
    name: 'App Store',
    href: 'https://apps.apple.com/pl/app/uniezz/id6835052645',
    path: 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701',
  },
  {
    name: 'Google Play',
    href: 'https://play.google.com/store/apps/details?id=com.uniezz',
    path: 'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z',
  },
];

// shared pages the app opens itself (see public/.well-known/apple-app-site-association); on a phone
// they reach the web only without the app, so they go to its store instead. /get is the landing's
// QR code: one link that opens the phone's own store.
const APP_LINK_PATH =
  /^\/((feed\/post|connections\/students|exams\/courses)\/[0-9a-f-]{36}|invite\/[^/]+|get)\/?$/i;

// App Store Connect provider ID (App Analytics → Campaign Generator, `pt=` in its link). Apple counts a campaign
// link's installs only with it; empty would send iOS links without the campaign.
const APP_STORE_PROVIDER = '128877631';

/** The store link with the ad's campaign, so the stores count installs per campaign without any SDK or consent:
 * App Store Connect (App Analytics → Sources → Campaigns) by `ct`, Play Console (acquisition) by utm_*. */
function withCampaign(store: string, href: string, search: string): string {
  const params = new URLSearchParams(search);
  const campaign = params.get('utm_campaign');
  if (!campaign) return href;
  const source = params.get('utm_source') ?? 'web';
  if (store === 'Google Play') {
    const referrer = new URLSearchParams({
      utm_source: source,
      utm_medium: params.get('utm_medium') ?? 'paid',
      utm_campaign: campaign,
    });
    return `${href}&referrer=${encodeURIComponent(referrer.toString())}`;
  }
  if (!APP_STORE_PROVIDER) return href;
  return `${href}?pt=${APP_STORE_PROVIDER}&ct=${encodeURIComponent(`${source}-${campaign}`.slice(0, 30))}&mt=8`; // App Store Connect caps a campaign at 30
}

export function appStoreFor(userAgent: string, pathname: string, search = ''): string | undefined {
  if (!APP_LINK_PATH.test(pathname)) return undefined;
  const store = /iPhone|iPad|iPod/i.test(userAgent)
    ? 'App Store'
    : /Android/i.test(userAgent)
      ? 'Google Play'
      : undefined;
  const href = APP_STORES.find(({ name }) => name === store)?.href;
  return store && href ? withCampaign(store, href, search) : undefined;
}

/** The store for this phone, or undefined on a computer: the landing's buttons open it directly. */
export const phoneAppStore = () => appStoreFor(navigator.userAgent, '/get', window.location.search);
