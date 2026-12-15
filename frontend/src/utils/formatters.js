export const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Event Buffet',
  'Bakery & Pastry',
  'Fresh Produce',
  'Dairy & Beverages',
  'Packaged & Dry Goods',
];

export const QUANTITY_UNITS = [
  'meal boxes',
  'portions',
  'kg',
  'liters',
  'trays',
  'packets',
];

export const DONOR_TYPES = [
  'Restaurant',
  'Hotel',
  'Wedding / Function Hall',
  'Event Organizer',
  'Other Food Provider',
];

export const RECIPIENT_TYPES = [
  'Individual',
  'NGO',
  'Charitable Organization',
];

export const formatDateTime = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const formatDate = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatRelativeTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = date.getTime() - Date.now();
  const absMinutes = Math.round(Math.abs(diffMs) / 60000);

  if (absMinutes < 1) return 'just now';
  if (absMinutes < 60) {
    return diffMs >= 0 ? `in ${absMinutes}m` : `${absMinutes}m ago`;
  }
  const absHours = Math.round(absMinutes / 60);
  if (absHours < 24) {
    return diffMs >= 0 ? `in ${absHours}h` : `${absHours}h ago`;
  }
  const absDays = Math.round(absHours / 24);
  return diffMs >= 0 ? `in ${absDays}d` : `${absDays}d ago`;
};

export const toDateTimeLocalValue = (isoValue) => {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export const isDeadlineExpired = (expiresAt) => {
  if (!expiresAt) return false;
  const time = new Date(expiresAt).getTime();
  return !Number.isNaN(time) && time < Date.now();
};

export const generateId = (prefix) => {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
};

export const digestDemoSecret = (raw) => {
  let hash = 2166136261;
  const input = String(raw || '');
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `hs_${(hash >>> 0).toString(16)}`;
};
