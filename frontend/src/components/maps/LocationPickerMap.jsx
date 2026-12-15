import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import {
  CheckCircle2,
  Crosshair,
  ExternalLink,
  MapPin,
  Search,
} from 'lucide-react';
import {
  DEFAULT_MAP_CENTER,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  buildOpenStreetMapDirectionsUrl,
  createPickupPinIcon,
  formatFullPickupAddress,
  reverseGeocodeNominatim,
  searchNominatimAddress,
} from '../../services/osmMapService';

function MapViewUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
    const timer = window.setTimeout(() => map.invalidateSize(), 120);
    return () => window.clearTimeout(timer);
  }, [center.lat, center.lng, map]);
  return null;
}

function MapClickSelector({ onSelect }) {
  useMapEvents({
    click(event) {
      const lat = Number(event.latlng.lat.toFixed(6));
      const lng = Number(event.latlng.lng.toFixed(6));
      onSelect(lat, lng);
    },
  });
  return null;
}

export function LocationPickerMap({
  value,
  onChange,
  confirmed,
  onConfirm,
  errors = {},
}) {
  const valueRef = useRef(value);
  valueRef.current = value;
  const searchAbortRef = useRef(null);
  const reverseAbortRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState('');

  const pickupIcon = useMemo(() => createPickupPinIcon(), []);

  const hasCoordinates =
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    !Number.isNaN(value.latitude) &&
    !Number.isNaN(value.longitude);

  const activeCenter = useMemo(
    () =>
      hasCoordinates
        ? { lat: value.latitude, lng: value.longitude }
        : DEFAULT_MAP_CENTER,
    [hasCoordinates, value.latitude, value.longitude]
  );

  const applyLocationUpdate = (patch) => {
    const merged = { ...valueRef.current, ...patch };
    const code = merged.pinCode ?? merged.pincode ?? '';
    const street = merged.pickupAddress ?? merged.pickup_address ?? '';
    const formatted = formatFullPickupAddress({
      ...merged,
      pickupAddress: street,
      pinCode: code,
    });
    onChange({
      ...merged,
      pickupAddress: street,
      pickup_address: street,
      pinCode: code,
      pincode: code,
      pickupLocation: formatted,
    });
  };

  const handleCoordinatePick = async (lat, lng) => {
    applyLocationUpdate({ latitude: lat, longitude: lng });
    setLocationNotice('');
    if (reverseAbortRef.current) {
      reverseAbortRef.current.abort();
    }
    const controller = new AbortController();
    reverseAbortRef.current = controller;

    try {
      const parts = await reverseGeocodeNominatim(lat, lng, controller.signal);
      if (controller.signal.aborted) return;
      applyLocationUpdate({
        latitude: lat,
        longitude: lng,
        pickupAddress: parts.pickupAddress || valueRef.current.pickupAddress,
        landmark: parts.landmark || valueRef.current.landmark,
        city: parts.city || valueRef.current.city,
        pinCode: parts.pincode || valueRef.current.pinCode,
      });
    } catch (err) {
      if (err.name !== 'AbortError') {
        setLocationNotice(
          'Pinned coordinates saved. Address lookup was unavailable—please verify fields manually below.'
        );
      }
    }
  };

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) {
      setSearchResults([]);
      setSearchError('');
      return;
    }

    const timer = window.setTimeout(async () => {
      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
      const controller = new AbortController();
      searchAbortRef.current = controller;

      try {
        setSearching(true);
        setSearchError('');
        const results = await searchNominatimAddress(trimmed, controller.signal);
        if (!controller.signal.aborted) {
          setSearchResults(results);
          if (results.length === 0) {
            setSearchError(
              'No matching places found. You can click the map or enter the address manually below.'
            );
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSearchError(
            'Address search is currently unavailable. Click on the map or enter the address manually below.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const handleManualSearchSubmit = async () => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) {
      setSearchError('Enter at least 3 characters to search.');
      return;
    }
    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }
    const controller = new AbortController();
    searchAbortRef.current = controller;

    try {
      setSearching(true);
      setSearchError('');
      const results = await searchNominatimAddress(trimmed, controller.signal);
      setSearchResults(results);
      if (results.length === 0) {
        setSearchError(
          'No matching locations found. Try adjusting your query or click on the map.'
        );
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setSearchError(
          'Address search failed. Click the map or enter the address manually.'
        );
      }
    } finally {
      setSearching(false);
    }
  };

  const handleSelectSuggestion = (item) => {
    setSearchResults([]);
    setSearchError('');
    setLocationNotice('');
    setSearchQuery(item.displayName);
    applyLocationUpdate({
      latitude: item.latitude,
      longitude: item.longitude,
      pickupAddress: item.parts.pickupAddress || valueRef.current.pickupAddress,
      landmark: item.parts.landmark || valueRef.current.landmark,
      city: item.parts.city || valueRef.current.city,
      pinCode: item.parts.pincode || valueRef.current.pinCode,
    });
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice('Geolocation is not supported by this browser.');
      return;
    }
    setLocating(true);
    setLocationNotice('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setLocating(false);
        await handleCoordinatePick(lat, lng);
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          setLocationNotice(
            'Location permission denied. Click on the map or enter your pickup address manually.'
          );
        } else if (err.code === 3) {
          setLocationNotice(
            'Location request timed out. Please click on the map instead.'
          );
        } else {
          setLocationNotice(
            'Could not detect current location. Click the map to place the pin.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const previewAddress = formatFullPickupAddress(value);
  const osmUrl = buildOpenStreetMapDirectionsUrl({
    latitude: activeCenter.lat,
    longitude: activeCenter.lng,
    address: previewAddress,
  });

  return (
    <div className="space-y-4 rounded-3xl border border-border bg-ivory/75 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-ink">
            Pickup Location &amp; OpenStreetMap Pin
          </h3>
          <p className="text-xs text-muted">
            Search your address via Nominatim, click anywhere on the map, or drag the blue pin to adjust coordinates.
          </p>
        </div>
        {confirmed && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-successBg px-3.5 py-1 text-xs font-medium text-[#1d5e28]">
            <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
            Location Confirmed
          </span>
        )}
      </div>

      <div className="space-y-3">
        <div className="relative">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search
                strokeWidth={1.75}
                className="pointer-events-none absolute left-4 top-3 h-4 w-4 text-muted"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleManualSearchSubmit();
                  }
                }}
                placeholder="Search restaurant, street, area, or PIN code..."
                className="input-pill pl-10 pr-24"
              />
              <button
                type="button"
                onClick={handleManualSearchSubmit}
                disabled={searching}
                className="absolute right-1.5 top-1.5 rounded-full bg-mutedBg px-3 py-1.5 text-xs font-medium text-ink hover:bg-[#dfdfd9]"
              >
                {searching ? 'Searching...' : 'Search'}
              </button>
            </div>
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="btn-outline shrink-0"
            >
              <Crosshair strokeWidth={1.75} className="h-4 w-4 text-electric" />
              {locating ? 'Locating...' : 'Use My Current Location'}
            </button>
          </div>

          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 z-20 mt-2 max-h-60 overflow-y-auto rounded-2xl border border-border bg-white p-1.5 shadow-card">
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSuggestion(item)}
                  className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors hover:bg-ivory"
                >
                  <MapPin strokeWidth={1.75} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric" />
                  <span className="text-ink">{item.displayName}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {(searchError || locationNotice) && (
          <p className="rounded-2xl bg-warningBg px-3.5 py-2 text-xs text-[#694d0c]">
            {searchError || locationNotice}
          </p>
        )}

        <div className="overflow-hidden rounded-3xl border border-border bg-white p-1.5 shadow-soft">
          <div className="h-64 w-full overflow-hidden rounded-2xl sm:h-72">
            <MapContainer
              center={[activeCenter.lat, activeCenter.lng]}
              zoom={14}
              scrollWheelZoom
              className="h-full w-full"
            >
              <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
              <MapViewUpdater center={activeCenter} />
              <MapClickSelector onSelect={handleCoordinatePick} />
              <Marker
                position={[activeCenter.lat, activeCenter.lng]}
                draggable
                icon={pickupIcon}
                eventHandlers={{
                  dragend(event) {
                    const pos = event.target.getLatLng();
                    handleCoordinatePick(
                      Number(pos.lat.toFixed(6)),
                      Number(pos.lng.toFixed(6))
                    );
                  },
                }}
              >
                <Popup>
                  <div className="text-xs">
                    <p className="font-semibold text-ink">Pickup Location</p>
                    <p className="mt-0.5 text-muted">
                      {previewAddress || 'Drag marker or click map to adjust'}
                    </p>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-muted">
            Pickup Street Address / Gate
          </label>
          <input
            type="text"
            value={value.pickupAddress}
            onChange={(e) => applyLocationUpdate({ pickupAddress: e.target.value })}
            placeholder="Building, street name, loading bay or rear entrance"
            className="input-field mt-1"
          />
          {errors.pickupAddress && (
            <p className="mt-1 text-xs font-medium text-[#9e2a23]">
              {errors.pickupAddress}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-muted">Landmark</label>
          <input
            type="text"
            value={value.landmark}
            onChange={(e) => applyLocationUpdate({ landmark: e.target.value })}
            placeholder="e.g. Near KBR Park Gate"
            className="input-field mt-1"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-muted">City</label>
            <input
              type="text"
              value={value.city}
              onChange={(e) => applyLocationUpdate({ city: e.target.value })}
              placeholder="e.g. Hyderabad"
              className="input-field mt-1"
            />
            {errors.city && (
              <p className="mt-1 text-xs font-medium text-[#9e2a23]">
                {errors.city}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-muted">PIN Code</label>
            <input
              type="text"
              value={value.pinCode}
              onChange={(e) => applyLocationUpdate({ pinCode: e.target.value })}
              placeholder="e.g. 500034"
              className="input-field mt-1"
            />
            {errors.pinCode && (
              <p className="mt-1 text-xs font-medium text-[#9e2a23]">
                {errors.pinCode}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted">Latitude</label>
          <input
            type="number"
            step="any"
            value={value.latitude ?? ''}
            onChange={(e) =>
              applyLocationUpdate({
                latitude: e.target.value === '' ? '' : Number(e.target.value),
              })
            }
            placeholder="17.3850"
            className="input-field mt-1"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted">Longitude</label>
          <input
            type="number"
            step="any"
            value={value.longitude ?? ''}
            onChange={(e) =>
              applyLocationUpdate({
                longitude: e.target.value === '' ? '' : Number(e.target.value),
              })
            }
            placeholder="78.4867"
            className="input-field mt-1"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4 shadow-soft">
        <div className="flex min-w-0 items-start gap-2.5">
          <MapPin strokeWidth={1.75} className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
          <div className="min-w-0 text-xs">
            <p className="font-semibold text-ink">Selected Pickup Address</p>
            <p className="mt-0.5 truncate text-muted">
              {previewAddress || 'Enter address or choose a point on the map'}
            </p>
            {hasCoordinates && (
              <p className="mt-0.5 font-medium text-electric">
                Coordinates: {value.latitude.toFixed(5)}, {value.longitude.toFixed(5)}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={osmUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-outline px-3.5 py-2 text-xs"
          >
            <ExternalLink strokeWidth={1.75} className="h-3.5 w-3.5" />
            Open in OSM
          </a>
          <button
            type="button"
            onClick={onConfirm}
            className="btn-accent px-4 py-2 text-xs"
          >
            <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
            {confirmed ? 'Location Saved' : 'Confirm & Save Location'}
          </button>
        </div>
      </div>

      {errors.confirmed && (
        <p className="text-xs font-medium text-[#9e2a23]">{errors.confirmed}</p>
      )}
    </div>
  );
}
