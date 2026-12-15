import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { CheckCircle2, ExternalLink, MapPin, ShieldCheck } from 'lucide-react';
import {
  DEFAULT_MAP_CENTER,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  buildOpenStreetMapDirectionsUrl,
  createPickupPinIcon,
} from '../../services/osmMapService';

function VerifyMapCenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 15);
    const timer = window.setTimeout(() => map.invalidateSize(), 180);
    return () => window.clearTimeout(timer);
  }, [lat, lng, map]);
  return null;
}

export function LocationVerifyMap({ donation, onToggleVerify }) {
  const pickupIcon = useMemo(() => createPickupPinIcon(), []);

  const hasCoords =
    typeof donation?.latitude === 'number' &&
    typeof donation?.longitude === 'number' &&
    !Number.isNaN(donation.latitude) &&
    !Number.isNaN(donation.longitude);

  const lat = hasCoords ? donation.latitude : DEFAULT_MAP_CENTER.lat;
  const lng = hasCoords ? donation.longitude : DEFAULT_MAP_CENTER.lng;

  const osmUrl = buildOpenStreetMapDirectionsUrl({
    latitude: donation?.latitude,
    longitude: donation?.longitude,
    address: donation?.pickupLocation,
  });

  const streetAddress =
    donation?.pickupAddress || donation?.pickup_address || donation?.pickupLocation;
  const postalCode = donation?.pincode || donation?.pinCode;

  return (
    <div className="space-y-3 rounded-3xl border border-border bg-ivory/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin strokeWidth={1.75} className="h-4 w-4 text-electric" />
          <h4 className="font-display text-sm font-bold text-ink">
            Submitted Pickup Location Verification
          </h4>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
            donation?.locationVerified
              ? 'bg-successBg text-[#1d5e28]'
              : 'bg-warningBg text-[#7a5a10]'
          }`}
        >
          <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5" />
          {donation?.locationVerified ? 'Location Verified' : 'Needs Verification'}
        </span>
      </div>

      {hasCoords ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-white p-1.5 shadow-soft">
          <div className="h-52 w-full overflow-hidden rounded-xl">
            <MapContainer
              center={[lat, lng]}
              zoom={15}
              scrollWheelZoom={false}
              className="h-full w-full"
            >
              <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
              <VerifyMapCenter lat={lat} lng={lng} />
              <Marker position={[lat, lng]} icon={pickupIcon}>
                <Popup>
                  <div className="text-xs">
                    <p className="font-semibold text-ink">{donation?.donorName}</p>
                    <p className="mt-0.5 text-muted">{donation?.pickupLocation}</p>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-white p-4 text-xs text-muted">
          No GPS coordinates were provided by the donor. Verify the street address below before approving.
        </div>
      )}

      <div className="grid gap-2 text-xs sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white px-3.5 py-2.5">
          <span className="font-medium text-muted">Address: </span>
          <span className="font-medium text-ink">{streetAddress}</span>
        </div>
        <div className="rounded-2xl border border-border bg-white px-3.5 py-2.5">
          <span className="font-medium text-muted">Landmark: </span>
          <span className="font-medium text-ink">{donation?.landmark || 'N/A'}</span>
        </div>
        <div className="rounded-2xl border border-border bg-white px-3.5 py-2.5">
          <span className="font-medium text-muted">City &amp; PIN: </span>
          <span className="font-medium text-ink">
            {[donation?.city, postalCode].filter(Boolean).join(' - ') || 'N/A'}
          </span>
        </div>
        <div className="rounded-2xl border border-border bg-white px-3.5 py-2.5">
          <span className="font-medium text-muted">Lat / Lng: </span>
          <span className="font-medium text-ink">
            {hasCoords
              ? `${donation.latitude.toFixed(5)}, ${donation.longitude.toFixed(5)}`
              : 'Not provided'}
          </span>
        </div>
      </div>

      {onToggleVerify && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <a
            href={osmUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric hover:underline"
          >
            <ExternalLink strokeWidth={1.75} className="h-3.5 w-3.5" />
            Inspect in OpenStreetMap
          </a>
          <button
            type="button"
            onClick={() => onToggleVerify(!donation.locationVerified)}
            className={
              donation.locationVerified
                ? 'btn-secondary px-4 py-2 text-xs'
                : 'btn-accent px-4 py-2 text-xs'
            }
          >
            <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
            {donation.locationVerified
              ? 'Mark as Unverified'
              : 'Confirm Address & Pin Match'}
          </button>
        </div>
      )}
    </div>
  );
}
