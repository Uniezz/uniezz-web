import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ChatLocation } from '@/@types';
import { chatMapsUrl, dateFormatter, isLiveChatLocation } from '@/utils';

/**
 * A place or a live location: its label, whether it still moves and until when, and a link that opens
 * it in maps. No map is drawn, as in the mobile app; the web only shows locations, it cannot send them.
 */
export function ChatLocationCard({ location }: { location: ChatLocation }) {
  const { t, i18n } = useTranslation();
  const label = location.label ?? t(location.live ? 'chat.liveLocation' : 'chat.location');
  const status = location.live
    ? isLiveChatLocation(location)
      ? t('chat.liveUntil', {
          time: dateFormatter(i18n.language, { timeStyle: 'short' }).format(
            new Date(location.live.until),
          ),
        })
      : t('chat.liveEnded')
    : null;

  return (
    <div className="flex w-58 max-w-full flex-col gap-2">
      <p className="flex items-center gap-1.5 font-semibold">
        <MapPin size={16} className="shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words">{label}</span>
      </p>
      {status ? <p className="text-detail text-white-60">{status}</p> : null}
      <a
        href={chatMapsUrl(location)}
        target="_blank"
        rel="noopener noreferrer nofollow"
        data-ph-capture-attribute-label="Open chat location in maps"
        className="rounded-xl bg-white-10 px-3 py-2 text-center text-detail font-semibold hover:bg-white-20 focus-visible:outline-2 focus-visible:outline-blue"
      >
        {t('chat.openInMaps')}
      </a>
    </div>
  );
}
