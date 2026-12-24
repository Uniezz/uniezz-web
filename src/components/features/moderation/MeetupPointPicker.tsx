import Map from '@vis.gl/react-maplibre';
import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { MeetupPointPickerProps } from '@/@types';
import { MAP_STYLE, POLAND_BOUNDS } from '@/utils';

import 'maplibre-gl/dist/maplibre-gl.css';

// The centre of Lublin, as in the app.
const START = { latitude: 51.2465, longitude: 22.5684, zoom: 12 };

/** A map moved under a fixed pin, by mouse or arrow keys; a click brings that spot under the pin. */
export default function MeetupPointPicker({ onChange }: MeetupPointPickerProps) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  return (
    <div className="relative h-72 shrink-0 overflow-hidden rounded-xl bg-ink">
      <Map
        initialViewState={START}
        mapStyle={MAP_STYLE}
        maxBounds={POLAND_BOUNDS}
        workerUrl={workerUrl}
        onLoad={() => setStatus('ready')}
        // A single failed tile after the load leaves the map usable.
        onError={() => setStatus((current) => (current === 'loading' ? 'failed' : current))}
        onClick={({ target, lngLat }) => target.easeTo({ center: lngLat })}
        onMoveEnd={({ viewState: { latitude, longitude } }) => onChange({ latitude, longitude })}
      />
      <MapPin
        aria-hidden
        className="pointer-events-none absolute bottom-1/2 left-1/2 size-9 -translate-x-1/2 fill-[#ffc24d] text-ink"
      />
      {status === 'failed' && (
        <p role="alert" className="absolute bottom-2 left-2 bg-ink px-3 py-2 text-detail">
          {t('landing.map.mapUnavailable')}
        </p>
      )}
    </div>
  );
}
