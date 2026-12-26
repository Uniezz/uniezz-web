import Map, { Marker, Popup, type MapRef } from '@vis.gl/react-maplibre';
import { MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { MeetupMapProps } from '@/@types';
import { cn } from '@/ui/cn';
import { dateFormatter, MAP_STYLE, meetupMapView } from '@/utils';
import { MeetupCard } from './MeetupCard';

import 'maplibre-gl/dist/maplibre-gl.css';

/** Plans on a map in the app's colours, amber for official and purple for students'; the selected one opens its card. */
export default function MeetupMap({ meetups, selected, onSelect }: MeetupMapProps) {
  const { t, i18n } = useTranslation();
  const mapRef = useRef<MapRef>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
  const latitude = selected?.latitude;
  const longitude = selected?.longitude;
  useEffect(() => {
    if (latitude !== undefined && longitude !== undefined)
      mapRef.current?.easeTo({ center: [longitude, latitude] });
  }, [latitude, longitude]);

  return (
    <div className="relative h-full overflow-hidden rounded-xl bg-ink">
      <Map
        ref={mapRef}
        initialViewState={meetupMapView(meetups)}
        mapStyle={MAP_STYLE}
        workerUrl={workerUrl}
        onLoad={() => setStatus('ready')}
        // A single failed tile after the load leaves the map usable.
        onError={() => setStatus((current) => (current === 'loading' ? 'failed' : current))}
      >
        {meetups.map((meetup) => (
          <Marker
            key={meetup.id}
            latitude={meetup.latitude}
            longitude={meetup.longitude}
            anchor="bottom"
            // The map would take the same click and close the card.
            onClick={({ originalEvent }) => {
              originalEvent.stopPropagation();
              onSelect(meetup.id);
            }}
          >
            <button
              type="button"
              aria-label={meetup.goal}
              data-ph-capture-attribute-label="Open plan on the map"
              className="relative block cursor-pointer"
            >
              <MapPin
                aria-hidden
                className={cn(
                  'size-9 text-ink',
                  meetup.official ? 'fill-[#ffc24d]' : 'fill-[#a855f7]',
                )}
              />
              <span className="absolute top-full left-1/2 -translate-x-1/2 rounded-full bg-ink px-2 py-0.5 text-xs whitespace-nowrap text-white">
                {formatDate.format(new Date(meetup.startsAt))}
              </span>
            </button>
          </Marker>
        ))}
        {selected && (
          <Popup
            key={selected.id}
            latitude={selected.latitude}
            longitude={selected.longitude}
            className="university-map-popup"
            offset={36}
            maxWidth="320px"
            onClose={() => onSelect(null)}
          >
            <MeetupCard meetup={selected} />
          </Popup>
        )}
      </Map>
      {status === 'failed' && (
        <p role="alert" className="absolute bottom-2 left-2 bg-ink px-3 py-2 text-detail">
          {t('landing.map.mapUnavailable')}
        </p>
      )}
    </div>
  );
}
