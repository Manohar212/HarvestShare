import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import { Crosshair, ExternalLink, MapPin, Navigation } from 'lucide-react';
import {
  DEFAULT_MAP_CENTER,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  buildExternalMapsDirectionsUrl,
  buildOpenStreetMapDirectionsUrl,
  calculateDistanceKm,
  createPickupPinIcon,
  createUserPinIcon,
  fetchOsrmRoute,
} from '../../services/osmMapService';

function FitRouteBounds({ target, origin, routeCoords }) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 150);
    if (routeCoords && routeCoords.length > 1) {
      map.fitBounds(L.latLngBounds(routeCoords), { padding: [32, 32] });
    } else if (origin) {
      map.fitBounds(
        L.latLngBounds([
          [origin.lat, origin.lng],
          [target.lat, target.lng],
        ]),
        { padding: [36, 36] }
      );
    } else {
      map.setView([target.lat, target.lng], 15);
    }
    return () => window.clearTimeout(timer);
  }, [target.lat, target.lng, origin, routeCoords, map]);

  return null;
}

export function PickupNavigationPanel({ donation }) {
  const routeAbortRef = useRef(null);
  const pickupIcon = useMemo(() => createPickupPinIcon(), []);
  const userIcon = useMemo(() => createUserPinIcon(), []);

  const [userCoords, setUserCoords] = useState(null);
  const [routeData, setRouteData] = useState(null);
  const [routeState, setRouteState] = useState('idle');
  const [routeMessage, setRouteMessage] = useState('');

  const hasCoords =
    typeof donation?.latitude === 'number' &&
    typeof donation?.longitude === 'number' &&
    !Number.isNaN(donation.latitude) &&
    !Number.isNaN(donation.longitude);

  const target = hasCoords
    ? { lat: donation.latitude, lng: donation.longitude }
    : DEFAULT_MAP_CENTER;

  useEffect(() => {
    return () => {
      if (routeAbortRef.current) {
        routeAbortRef.current.abort();
      }
    };
  }, []);

  const handleGetDirections = () => {
    if (!hasCoords) {
      setRouteState('error');
      setRouteMessage(
        'Coordinates are missing for this donation. Use the external navigation links below.'
      );
      return;
    }

    if (!navigator.geolocation) {
      setRouteState('error');
      setRouteMessage(
        'Browser geolocation is unavailable. Open directions in OpenStreetMap or Google Maps below.'
      );
      return;
    }

    setRouteState('locating');
    setRouteMessage('');
    setRouteData(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const origin = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setUserCoords(origin);
        setRouteState('routing');

        if (routeAbortRef.current) {
          routeAbortRef.current.abort();
        }
        const controller = new AbortController();
        routeAbortRef.current = controller;

        try {
          const result = await fetchOsrmRoute(origin, target, controller.signal);
          if (!controller.signal.aborted) {
            setRouteData(result);
            setRouteState('ready');
          }
        } catch (err) {
          if (err.name !== 'AbortError') {
            setRouteData(null);
            setRouteState('error');
            const fallbackKm = calculateDistanceKm(
              origin.lat,
              origin.lng,
              target.lat,
              target.lng
            );
            setRouteMessage(
              `Public OSRM routing service could not calculate a route right now${
                fallbackKm !== null ? ` (~${fallbackKm} km straight-line)` : ''
              }. Use the external navigation links below.`
            );
          }
        }
      },
      (err) => {
        setRouteState('error');
        if (err.code === 1) {
          setRouteMessage(
            'Location permission denied. Open directions directly in OpenStreetMap or Google Maps below.'
          );
        } else {
          setRouteMessage(
            'Unable to retrieve your current location. Use the external navigation links below.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const osmUrl = buildOpenStreetMapDirectionsUrl({
    latitude: donation?.latitude,
    longitude: donation?.longitude,
    address: donation?.pickupLocation,
  });

  const externalMapsUrl = buildExternalMapsDirectionsUrl({
    latitude: donation?.latitude,
    longitude: donation?.longitude,
    address: donation?.pickupLocation,
  });

  return (
    <div className="card-surface space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin strokeWidth={1.75} className="h-4 w-4 text-electric" />
          <h2 className="font-display text-base font-bold text-ink">
            Pickup Map &amp; Navigation
          </h2>
        </div>
        {hasCoords && (
          <button
            type="button"
            onClick={handleGetDirections}
            disabled={routeState === 'locating' || routeState === 'routing'}
            className="btn-accent px-3.5 py-1.5 text-xs"
          >
            <Crosshair strokeWidth={1.75} className="h-3.5 w-3.5" />
            {routeState === 'locating'
              ? 'Locating...'
              : routeState === 'routing'
              ? 'Calculating...'
              : 'Get Directions'}
          </button>
        )}
      </div>

      {hasCoords ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-ivory p-1.5">
          <div className="h-56 w-full overflow-hidden rounded-xl">
            <MapContainer
              center={[target.lat, target.lng]}
              zoom={15}
              scrollWheelZoom
              className="h-full w-full"
            >
              <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
              <FitRouteBounds
                target={target}
                origin={userCoords}
                routeCoords={routeData?.coordinates}
              />
              <Marker position={[target.lat, target.lng]} icon={pickupIcon}>
                <Popup>
                  <div className="text-xs">
                    <p className="font-semibold text-ink">{donation?.donorName}</p>
                    <p className="mt-0.5 text-muted">{donation?.pickupLocation}</p>
                  </div>
                </Popup>
              </Marker>
              {userCoords && (
                <Marker position={[userCoords.lat, userCoords.lng]} icon={userIcon}>
                  <Popup>
                    <span className="text-xs font-semibold text-ink">
                      Your Location
                    </span>
                  </Popup>
                </Marker>
              )}
              {routeState === 'ready' && routeData?.coordinates?.length > 1 && (
                <Polyline
                  positions={routeData.coordinates}
                  pathOptions={{ color: '#2857F5', weight: 4 }}
                />
              )}
            </MapContainer>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-ivory/75 p-4 text-xs text-muted">
          <p className="font-semibold text-ink">{donation?.pickupLocation}</p>
          <p className="mt-1.5">
            Coordinates were not provided. Use the external navigation links below.
          </p>
        </div>
      )}

      {routeState === 'ready' && routeData && (
        <div className="rounded-2xl bg-successBg px-4 py-2.5 text-xs font-semibold text-[#1d5e28]">
          OSRM Route: {routeData.distanceKm} km · Estimated {routeData.durationMin} min drive
        </div>
      )}

      {routeState === 'error' && routeMessage && (
        <div className="rounded-2xl bg-warningBg px-4 py-2.5 text-xs text-[#694d0c]">
          {routeMessage}
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <a
          href={osmUrl}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary flex-1 py-2.5 text-xs"
        >
          <Navigation strokeWidth={1.75} className="h-3.5 w-3.5 text-electric" />
          Open in OpenStreetMap
          <ExternalLink strokeWidth={1.75} className="h-3 w-3" />
        </a>
        <a
          href={externalMapsUrl}
          target="_blank"
          rel="noreferrer"
          className="btn-outline flex-1 py-2.5 text-xs"
        >
          <ExternalLink strokeWidth={1.75} className="h-3.5 w-3.5" />
          Google Maps Link
        </a>
      </div>
    </div>
  );
}
