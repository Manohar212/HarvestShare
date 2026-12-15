import {
  createInitialActivities,
  createInitialDonations,
  createInitialRequests,
  createInitialUsers,
} from './mockData';

export const STORAGE_KEYS = {
  users: 'fwms_users_v3',
  donations: 'fwms_donations_v3',
  requests: 'fwms_requests_v3',
  activities: 'fwms_activities_v3',
  session: 'fwms_session_user_v3',
};

const readArray = (key, fallbackFactory) => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const initial = fallbackFactory();
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      console.warn(`Recovering non-array storage record for ${key}.`);
      const initial = fallbackFactory();
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch (err) {
    console.warn(`Failed to parse localStorage key "${key}":`, err);
    return fallbackFactory();
  }
};

const readObjectOrNull = (key) => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return parsed;
  } catch (err) {
    console.warn(`Failed to parse session key "${key}":`, err);
    return null;
  }
};

const writeJson = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`Unable to persist localStorage key "${key}":`, err);
    return false;
  }
};

export const storageService = {
  loadAll() {
    return {
      users: readArray(STORAGE_KEYS.users, createInitialUsers),
      donations: readArray(STORAGE_KEYS.donations, createInitialDonations),
      requests: readArray(STORAGE_KEYS.requests, createInitialRequests),
      activities: readArray(STORAGE_KEYS.activities, createInitialActivities),
      sessionUser: readObjectOrNull(STORAGE_KEYS.session),
    };
  },
  saveUsers(users) {
    return writeJson(STORAGE_KEYS.users, users);
  },
  saveDonations(donations) {
    return writeJson(STORAGE_KEYS.donations, donations);
  },
  saveRequests(requests) {
    return writeJson(STORAGE_KEYS.requests, requests);
  },
  saveActivities(activities) {
    return writeJson(STORAGE_KEYS.activities, activities);
  },
  saveSession(user) {
    if (!user) {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.session);
      } catch (err) {
        console.warn('Unable to clear session key:', err);
      }
      return true;
    }
    return writeJson(STORAGE_KEYS.session, user);
  },
  resetAll() {
    const users = createInitialUsers();
    const donations = createInitialDonations();
    const requests = createInitialRequests();
    const activities = createInitialActivities();
    writeJson(STORAGE_KEYS.users, users);
    writeJson(STORAGE_KEYS.donations, donations);
    writeJson(STORAGE_KEYS.requests, requests);
    writeJson(STORAGE_KEYS.activities, activities);
    return { users, donations, requests, activities };
  },
};
