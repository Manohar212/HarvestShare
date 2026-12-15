import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import {
  Clock,
  Crosshair,
  ExternalLink,
  MapPin,
  Navigation,
  Package,
} from 'lucide-react';
import { DonationPhotoGallery } from '../DonationPhotoGallery';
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
import { formatDateTime } from '../../utils/formatters';

function FitDonationsBounds({ donations, userCoords }) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 150);
    const points = donations
      .filter(
        (item) =>
          typeof item.latitude === 'number' &&
          typeof item.longitude === 'number' &&
          !Number.isNaN(item.latitude) &&
          !Number.isNaN(item.longitude)
      )
      .map((item) => [item.latitude, item.longitude]);

    if (userCoords) {
      points.push([userCoords.lat, userCoords.lng]);
    }

    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 15 });
    } else if (points.length === 1) {
      map.setView(points[0], 14);
    } else {
      map.setView([DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng], 12);
    }

    return () => window.clearTimeout(timer);
  }, [donations, userCoords, map]);

  return null;
}

export function DonationsMapView({ donations }) {
  const routeAbortRef = useRef(null);
  const pickupIcon = useMemo(() => createPickupPinIcon(), []);
  const userIcon = useMemo(() => createUserPinIcon(), []);

  const [selectedId, setSelectedId] = useState(donations[0]?.id || null);
  const [userCoords, setUserCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [routeData, setRouteData] = useState(null);
  const [routeStatus, setRouteStatus] = useState('idle');

  const selectedDonation =
    donations.find((d) => d.id === selectedId) || donations[0] || null;

  useEffect(() => {
    if (
      !userCoords ||
      !selectedDonation ||
      typeof selectedDonation.latitude !== 'number' ||
      typeof selectedDonation.longitude !== 'number'
    ) {
      setRouteData(null);
      setRouteStatus('idle');
      return;
    }

    if (routeAbortRef.current) {
      routeAbortRef.current.abort();
    }
    const controller = new AbortController();
    routeAbortRef.current = controller;

    setRouteStatus('loading');
    fetchOsrmRoute(
      userCoords,
      { lat: selectedDonation.latitude, lng: selectedDonation.longitude },
      controller.signal
    )
      .then((res) => {
        if (!controller.signal.aborted) {
          setRouteData(res);
          setRouteStatus('ready');
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setRouteData(null);
          setRouteStatus('error');
        }
      });

    return () => controller.abort();
  }, [userCoords, selectedDonation?.id, selectedDonation?.latitude, selectedDonation?.longitude]);

  const handleFindNearMe = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          setLocationError(
            'Location permission denied. You can still browse markers and open external directions.'
          );
        } else {
          setLocationError('Unable to detect your current location.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const mappableDonations = donations.filter(
    (d) =>
      typeof d.latitude === 'number' &&
      typeof d.longitude === 'number' &&
      !Number.isNaN(d.latitude) &&
      !Number.isNaN(d.longitude)
  );

  const straightDistanceKm =
    userCoords && selectedDonation
      ? calculateDistanceKm(
          userCoords.lat,
          userCoords.lng,
          selectedDonation.latitude,
          selectedDonation.longitude
        )
      : null;

  return (
    <div className="space-y-4">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="font-display text-base font-bold text-ink">
            Approved Pickup Locations ({donations.length})
          </p>
          <p className="text-xs text-muted">
            Click a blue marker to inspect food details, calculate OSRM routes, or open navigation.
          </p>
        </div>
        <button
          type="button"
          onClick={handleFindNearMe}
          disabled={locating}
          className="btn-secondary text-xs"
        >
          <Crosshair strokeWidth={1.75} className="h-3.5 w-3.5 text-electric" />
          {locating
            ? 'Locating...'
            : userCoords
            ? 'Nearby Filter Active'
            : 'Use My Location (Nearby & Route)'}
        </button>
      </div>

      {locationError && (
        <p className="rounded-2xl bg-warningBg px-4 py-2.5 text-xs text-[#694d0c]">
          {locationError}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="card-surface overflow-hidden p-2">
            <div className="h-[420px] w-full overflow-hidden rounded-2xl">
              <MapContainer
                center={[DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng]}
                zoom={12}
                scrollWheelZoom
                className="h-full w-full"
              >
                <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
                <FitDonationsBounds
                  donations={mappableDonations}
                  userCoords={userCoords}
                />

                {userCoords && (
                  <Marker
                    position={[userCoords.lat, userCoords.lng]}
                    icon={userIcon}
                  >
                    <Popup>
                      <span className="text-xs font-semibold text-ink">
                        Your Current Location
                      </span>
                    </Popup>
                  </Marker>
                )}

                {routeStatus === 'ready' && routeData?.coordinates?.length > 1 && (
                  <Polyline
                    positions={routeData.coordinates}
                    pathOptions={{ color: '#2857F5', weight: 4 }}
                  />
                )}

                {mappableDonations.map((item) => (
                  <Marker
                    key={item.id}
                    position={[item.latitude, item.longitude]}
                    icon={pickupIcon}
                    eventHandlers={{
                      click: () => setSelectedId(item.id),
                    }}
                  >
                    <Popup>
                      <div className="min-w-[200px] space-y-1.5 text-xs">
                        <p className="font-display text-sm font-bold text-ink">
                          {item.title}
                        </p>
                        <p className="font-semibold text-electric">
                          {item.quantity} ({item.servings} servings)
                        </p>
                        <p className="text-muted">Donor: {item.donorName}</p>
                        <p className="text-muted">{item.pickupLocation}</p>
                        <p className="text-muted">
                          Deadline: {formatDateTime(item.expiresAt)}
                        </p>
                        <Link
                          to={`/recipient/food/${item.id}`}
                          className="mt-2 inline-flex w-full items-center justify-center rounded-full bg-electric px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1e46d6]"
                        >
                          View Details
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          {selectedDonation ? (
            <div className="card-surface flex h-full flex-col justify-between p-5">
              <div>
                <div className="mb-4 overflow-hidden rounded-2xl border border-border">
                  <DonationPhotoGallery
                    donation={selectedDonation}
                    heightClass="h-44"
                  />
                </div>

                <span className="rounded-full bg-ivory px-3 py-1 text-xs font-medium text-ink">
                  {selectedDonation.category}
                </span>
                <h3 className="font-display mt-2.5 text-xl font-bold text-ink">
                  {selectedDonation.title}
                </h3>
                <p className="text-xs text-muted">
                  {selectedDonation.donorName} · {selectedDonation.donorType}
                </p>

                <div className="mt-4 space-y-2.5 border-t border-border pt-3.5 text-xs text-ink">
                  <div className="flex items-center gap-2">
                    <Package strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0 text-electric" />
                    <span className="font-semibold">
                      {selectedDonation.quantity} ({selectedDonation.servings} servings)
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin strokeWidth={1.75} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric" />
                    <span>{selectedDonation.pickupLocation}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0 text-muted" />
                    <span>Collect by {formatDateTime(selectedDonation.expiresAt)}</span>
                  </div>
                </div>

                {userCoords && (
                  <div className="mt-4 rounded-2xl bg-[#EEF2FF] px-3.5 py-2.5 text-xs text-electric">
                    {routeStatus === 'loading' && (
                      <p>Calculating route via OSRM...</p>
                    )}
                    {routeStatus === 'ready' && routeData && (
                      <p className="font-semibold">
                        OSRM Route: {routeData.distanceKm} km · ~{routeData.durationMin} min drive
                      </p>
                    )}
                    {routeStatus === 'error' && (
                      <p className="text-ink">
                        Live OSRM routing is unavailable right now
                        {straightDistanceKm !== null
                          ? ` (~${straightDistanceKm} km straight-line distance).`
                          : '.'}{' '}
                        Use external navigation links below.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2 border-t border-border pt-4">
                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildOpenStreetMapDirectionsUrl({
                      latitude: selectedDonation.latitude,
                      longitude: selectedDonation.longitude,
                      address: selectedDonation.pickupLocation,
                    })}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-accent flex-1 py-2.5 text-xs"
                  >
                    <Navigation strokeWidth={1.75} className="h-3.5 w-3.5" />
                    OSM Directions
                    <ExternalLink strokeWidth={1.75} className="h-3 w-3" />
                  </a>
                  <Link
                    to={`/recipient/food/${selectedDonation.id}`}
                    className="btn-primary flex-1 py-2.5 text-xs"
                  >
                    View Details
                  </Link>
                </div>
                <a
                  href={buildExternalMapsDirectionsUrl({
                    latitude: selectedDonation.latitude,
                    longitude: selectedDonation.longitude,
                    address: selectedDonation.pickupLocation,
                  })}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 text-[11px] font-medium text-muted hover:text-electric hover:underline"
                >
                  Open fallback route in Google Maps
                  <ExternalLink strokeWidth={1.75} className="h-3 w-3" />
                </a>
              </div>
            </div>
          ) : (
            <div className="card-surface p-6 text-center text-sm text-muted">
              Select a food donation marker to inspect pickup details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
