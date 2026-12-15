import L from 'leaflet';

export const DEFAULT_MAP_CENTER = { lat: 17.385, lng: 78.4867 };

export const OSM_TILE_URL =
  (import.meta.env.VITE_OSM_TILE_URL || '').trim() ||
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export const OSM_ATTRIBUTION =
  (import.meta.env.VITE_OSM_ATTRIBUTION || '').trim() ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const OSRM_BASE_URL =
  (import.meta.env.VITE_OSRM_BASE_URL || '').trim() ||
  'https://router.project-osrm.org';

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

const searchCache = new Map();
const reverseCache = new Map();
const routeCache = new Map();
let lastNominatimCallAt = 0;

async function waitForNominatimSlot() {
  const minIntervalMs = 1100;
  const elapsed = Date.now() - lastNominatimCallAt;
  if (elapsed < minIntervalMs) {
    await new Promise((resolve) => setTimeout(resolve, minIntervalMs - elapsed));
  }
  lastNominatimCallAt = Date.now();
}

export function createPickupPinIcon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40" fill="none">
    <path d="M16 1.5C8.544 1.5 2.5 7.544 2.5 15c0 9.65 13.5 22.8 13.5 22.8S29.5 24.65 29.5 15C29.5 7.544 23.456 1.5 16 1.5z" fill="#2857F5" stroke="#FFFFFF" stroke-width="2.5"/>
    <circle cx="16" cy="15" r="5" fill="#FFFFFF"/>
  </svg>`;
  return L.icon({
    iconUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -36],
  });
}

export function createUserPinIcon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9" fill="#171717" stroke="#FFFFFF" stroke-width="3"/>
  </svg>`;
  return L.icon({
    iconUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

L.Marker.prototype.options.icon = createPickupPinIcon();

export function extractNominatimAddressParts(item) {
  if (!item) return {};
  const addr = item.address || {};
  const streetParts = [
    addr.house_number,
    addr.road || addr.pedestrian || addr.residential,
    addr.suburb || addr.neighbourhood || addr.quarter,
  ].filter(Boolean);

  const city =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.state_district ||
    addr.county ||
    '';

  const landmark =
    addr.amenity ||
    addr.building ||
    addr.shop ||
    addr.tourism ||
    addr.suburb ||
    addr.neighbourhood ||
    '';

  const pincode = addr.postcode || '';
  const pickupAddress =
    streetParts.join(', ') ||
    (item.display_name ? item.display_name.split(',').slice(0, 2).join(',').trim() : '');

  return {
    pickupAddress,
    landmark,
    city,
    pincode,
    formattedAddress: item.display_name || '',
  };
}

export async function searchNominatimAddress(query, signal) {
  const normalized = (query || '').trim();
  if (normalized.length < 3) return [];

  const cacheKey = normalized.toLowerCase();
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey);
  }

  await waitForNominatimSlot();

  const params = new URLSearchParams({
    q: normalized,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '5',
    'accept-language': 'en',
  });

  const response = await fetch(`${NOMINATIM_BASE_URL}/search?${params.toString()}`, {
    signal,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Address search service is temporarily unavailable.');
  }

  const data = await response.json();
  const mapped = (Array.isArray(data) ? data : []).map((entry) => ({
    id: String(entry.place_id),
    displayName: entry.display_name,
    latitude: Number(Number(entry.lat).toFixed(6)),
    longitude: Number(Number(entry.lon).toFixed(6)),
    parts: extractNominatimAddressParts(entry),
  }));

  searchCache.set(cacheKey, mapped);
  return mapped;
}

export async function reverseGeocodeNominatim(latitude, longitude, signal) {
  const lat = Number(latitude).toFixed(5);
  const lng = Number(longitude).toFixed(5);
  const cacheKey = `${lat},${lng}`;
  if (reverseCache.has(cacheKey)) {
    return reverseCache.get(cacheKey);
  }

  await waitForNominatimSlot();

  const params = new URLSearchParams({
    lat,
    lon: lng,
    format: 'jsonv2',
    addressdetails: '1',
    'accept-language': 'en',
  });

  const response = await fetch(`${NOMINATIM_BASE_URL}/reverse?${params.toString()}`, {
    signal,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Reverse geocoding service is temporarily unavailable.');
  }

  const data = await response.json();
  const parsed = extractNominatimAddressParts(data);
  reverseCache.set(cacheKey, parsed);
  return parsed;
}

export async function fetchOsrmRoute(origin, destination, signal) {
  const cacheKey = `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}->${destination.lat.toFixed(
    4
  )},${destination.lng.toFixed(4)}`;

  if (routeCache.has(cacheKey)) {
    return routeCache.get(cacheKey);
  }

  const url = `${OSRM_BASE_URL}/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Routing service did not respond.');
  }

  const data = await response.json();
  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error('No drivable route was returned by OSRM.');
  }

  const route = data.routes[0];
  const coordinates = (route.geometry?.coordinates || []).map(([lng, lat]) => [
    lat,
    lng,
  ]);
  const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
  const durationMin = Math.max(1, Math.round(route.duration / 60));

  const result = {
    coordinates,
    distanceKm,
    durationMin,
  };
  routeCache.set(cacheKey, result);
  return result;
}

export function buildOpenStreetMapDirectionsUrl({ latitude, longitude, address }) {
  const hasCoords =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    !Number.isNaN(latitude) &&
    !Number.isNaN(longitude);

  if (hasCoords) {
    return `https://www.openstreetmap.org/directions?to=${latitude.toFixed(
      6
    )}%2C${longitude.toFixed(6)}`;
  }

  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    address || ''
  )}`;
}

export function buildExternalMapsDirectionsUrl({ latitude, longitude, address }) {
  const hasCoords =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    !Number.isNaN(latitude) &&
    !Number.isNaN(longitude);

  if (hasCoords) {
    return `https://www.google.com/maps/dir/?api=1&destination=${latitude.toFixed(
      6
    )},${longitude.toFixed(6)}`;
  }

  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    address || ''
  )}`;
}

export function formatFullPickupAddress({
  pickupAddress,
  pickup_address,
  landmark,
  city,
  pinCode,
  pincode,
  pickupLocation,
}) {
  const street = pickupAddress || pickup_address || '';
  const code = pincode || pinCode || '';
  const parts = [street, landmark ? `Near ${landmark}` : '', city, code]
    .map((item) => (item || '').trim())
    .filter(Boolean);
  if (parts.length > 0) return parts.join(', ');
  return (pickupLocation || '').trim();
}

export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  if (
    [lat1, lng1, lat2, lng2].some(
      (v) => typeof v !== 'number' || Number.isNaN(v)
    )
  ) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusKm * c * 10) / 10;
}
