import { createContext, useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS, storageService } from '../services/storageService';
import {
  digestDemoSecret,
  generateId,
  isDeadlineExpired,
} from '../utils/formatters';

export const AppDataContext = createContext(null);

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password, passwordHash, ...safeUser } = user;
  return safeUser;
};

export function AppDataProvider({ children }) {
  const [initialData] = useState(() => storageService.loadAll());
  const [users, setUsers] = useState(initialData.users);
  const [donations, setDonations] = useState(initialData.donations);
  const [requests, setRequests] = useState(initialData.requests);
  const [activities, setActivities] = useState(initialData.activities);
  const [currentUser, setCurrentUser] = useState(initialData.sessionUser);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    storageService.saveUsers(users);
  }, [users]);

  useEffect(() => {
    storageService.saveDonations(donations);
  }, [donations]);

  useEffect(() => {
    storageService.saveRequests(requests);
  }, [requests]);

  useEffect(() => {
    storageService.saveActivities(activities);
  }, [activities]);

  useEffect(() => {
    storageService.saveSession(currentUser);
  }, [currentUser]);

  useEffect(() => {
    const handleStorageSync = (event) => {
      if (!Object.values(STORAGE_KEYS).includes(event.key)) return;
      const synced = storageService.loadAll();
      setUsers(synced.users);
      setDonations(synced.donations);
      setRequests(synced.requests);
      setActivities(synced.activities);
      setCurrentUser(synced.sessionUser);
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const recordActivity = useCallback((type, actorName, actorRole, summary) => {
    const entry = {
      id: generateId('act'),
      type,
      actorName,
      actorRole,
      summary,
      createdAt: new Date().toISOString(),
    };
    setActivities((prev) => [entry, ...prev]);
  }, []);

  const login = useCallback(
    (email, password) => {
      const normalized = email.trim().toLowerCase();
      const matched = users.find((u) => u.email.toLowerCase() === normalized);
      const expectedHash = digestDemoSecret(password);
      const validCredentials =
        matched &&
        (matched.passwordHash === expectedHash || matched.password === password);
      if (!validCredentials) {
        throw new Error('Invalid email or password.');
      }
      if (matched.status !== 'active') {
        throw new Error('This account is suspended. Please contact an administrator.');
      }
      const safe = sanitizeUser(matched);
      setCurrentUser(safe);
      return safe;
    },
    [users]
  );

  const register = useCallback(
    (payload) => {
      const normalized = payload.email.trim().toLowerCase();
      const exists = users.some((u) => u.email.toLowerCase() === normalized);
      if (exists) {
        throw new Error('An account with this email already exists.');
      }
      const newUser = {
        id: generateId('usr'),
        name: payload.name.trim(),
        email: normalized,
        passwordHash: digestDemoSecret(payload.password),
        role: payload.role,
        organizationType: payload.organizationType,
        phone: payload.phone.trim(),
        address: payload.address.trim(),
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [newUser, ...prev]);
      const safe = sanitizeUser(newUser);
      setCurrentUser(safe);
      recordActivity(
        'user_registered',
        newUser.name,
        newUser.role,
        `Registered as ${newUser.organizationType} (${newUser.role}).`
      );
      return safe;
    },
    [users, recordActivity]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const updateProfile = useCallback(
    (updates) => {
      if (!currentUser) return null;
      const cleaned = {
        name: updates.name.trim(),
        phone: updates.phone.trim(),
        address: updates.address.trim(),
        organizationType: updates.organizationType || currentUser.organizationType,
      };

      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? { ...u, ...cleaned } : u))
      );

      if (currentUser.role === 'donor') {
        setDonations((prev) =>
          prev.map((d) =>
            d.donorId === currentUser.id
              ? { ...d, donorName: cleaned.name, donorType: cleaned.organizationType }
              : d
          )
        );
      }

      if (currentUser.role === 'recipient') {
        setRequests((prev) =>
          prev.map((r) =>
            r.recipientId === currentUser.id
              ? {
                  ...r,
                  recipientName: cleaned.name,
                  recipientType: cleaned.organizationType,
                }
              : r
          )
        );
      }

      const updatedSession = { ...currentUser, ...cleaned };
      setCurrentUser(updatedSession);
      return updatedSession;
    },
    [currentUser]
  );

  const createDonation = useCallback(
    (payload) => {
      if (!currentUser || currentUser.role !== 'donor') {
        throw new Error('Only signed-in donors can submit surplus food.');
      }
      const now = new Date().toISOString();
      const qtyValue = Math.max(1, Number(payload.quantityValue) || 1);
      const qtyUnit = (payload.quantityUnit || 'meal boxes').trim();
      const formattedQuantity = `${qtyValue} ${qtyUnit}`;

      const newDonation = {
        id: generateId('don'),
        donorId: currentUser.id,
        donorName: currentUser.name,
        donorType: currentUser.organizationType || 'Donor',
        title: payload.title.trim(),
        category: payload.category,
        quantityValue: qtyValue,
        quantityUnit: qtyUnit,
        availableQuantity: qtyValue,
        quantity: formattedQuantity,
        servings: Number(payload.servings) || qtyValue,
        preparedAt: payload.preparedAt,
        expiresAt: payload.expiresAt,
        pickupLocation: payload.pickupLocation.trim(),
        pickupAddress: (payload.pickupAddress || payload.pickup_address || payload.pickupLocation || '').trim(),
        pickup_address: (payload.pickup_address || payload.pickupAddress || payload.pickupLocation || '').trim(),
        landmark: (payload.landmark || '').trim(),
        city: (payload.city || '').trim(),
        pinCode: (payload.pinCode || payload.pincode || '').trim(),
        pincode: (payload.pincode || payload.pinCode || '').trim(),
        latitude:
          payload.latitude !== '' && payload.latitude !== null && payload.latitude !== undefined
            ? Number(payload.latitude)
            : null,
        longitude:
          payload.longitude !== '' && payload.longitude !== null && payload.longitude !== undefined
            ? Number(payload.longitude)
            : null,
        locationVerified: false,
        description: payload.description.trim(),
        imageIds: Array.isArray(payload.imageIds) ? payload.imageIds : [],
        imageUrl: payload.imageUrl || null,
        status: 'pending',
        rejectionReason: null,
        createdAt: now,
        updatedAt: now,
      };
      setDonations((prev) => [newDonation, ...prev]);
      recordActivity(
        'donation_submitted',
        currentUser.name,
        'donor',
        `Submitted "${newDonation.title}" (${newDonation.quantity}) for admin approval.`
      );
      return newDonation;
    },
    [currentUser, recordActivity]
  );

  const updateDonation = useCallback(
    (donationId, payload) => {
      const target = donations.find((d) => d.id === donationId);
      if (!target) {
        throw new Error('Donation not found.');
      }
      if (target.donorId !== currentUser?.id && currentUser?.role !== 'admin') {
        throw new Error('You do not have permission to edit this donation.');
      }
      if (target.status === 'collected') {
        throw new Error('Collected donations cannot be modified.');
      }
      const hasActiveCollection = requests.some(
        (r) =>
          r.donationId === donationId &&
          (r.status === 'scheduled' || r.status === 'collected')
      );
      if (hasActiveCollection) {
        throw new Error('Donations with scheduled or completed pickups cannot be edited.');
      }

      const nextStatus = target.status === 'rejected' ? 'pending' : target.status;
      const qtyValue = Math.max(
        1,
        Number(payload.quantityValue ?? target.quantityValue) || 1
      );
      const qtyUnit = (payload.quantityUnit || target.quantityUnit || 'meal boxes').trim();
      const formattedQuantity = `${qtyValue} ${qtyUnit}`;

      const updated = {
        ...target,
        title: payload.title.trim(),
        category: payload.category,
        quantityValue: qtyValue,
        quantityUnit: qtyUnit,
        availableQuantity: qtyValue,
        quantity: formattedQuantity,
        servings: Number(payload.servings) || target.servings,
        preparedAt: payload.preparedAt,
        expiresAt: payload.expiresAt,
        pickupLocation: payload.pickupLocation.trim(),
        pickupAddress: (payload.pickupAddress || payload.pickup_address || payload.pickupLocation || '').trim(),
        pickup_address: (payload.pickup_address || payload.pickupAddress || payload.pickupLocation || '').trim(),
        landmark: (payload.landmark || '').trim(),
        city: (payload.city || '').trim(),
        pinCode: (payload.pinCode || payload.pincode || '').trim(),
        pincode: (payload.pincode || payload.pinCode || '').trim(),
        latitude:
          payload.latitude !== '' && payload.latitude !== null && payload.latitude !== undefined
            ? Number(payload.latitude)
            : null,
        longitude:
          payload.longitude !== '' && payload.longitude !== null && payload.longitude !== undefined
            ? Number(payload.longitude)
            : null,
        locationVerified:
          nextStatus === 'pending' ? false : target.locationVerified,
        description: payload.description.trim(),
        imageIds: Array.isArray(payload.imageIds)
          ? payload.imageIds
          : target.imageIds || [],
        imageUrl: payload.imageUrl !== undefined ? payload.imageUrl : target.imageUrl,
        status: nextStatus,
        rejectionReason: nextStatus === 'pending' ? null : target.rejectionReason,
        updatedAt: new Date().toISOString(),
      };

      setDonations((prev) => prev.map((d) => (d.id === donationId ? updated : d)));
      recordActivity(
        'donation_updated',
        currentUser?.name || target.donorName,
        currentUser?.role || 'donor',
        `Updated surplus listing "${updated.title}".`
      );
      return updated;
    },
    [donations, requests, currentUser, recordActivity]
  );

  const deleteDonation = useCallback(
    (donationId) => {
      const target = donations.find((d) => d.id === donationId);
      if (!target) {
        throw new Error('Donation not found.');
      }
      if (target.donorId !== currentUser?.id && currentUser?.role !== 'admin') {
        throw new Error('You do not have permission to delete this donation.');
      }
      if (target.status === 'collected') {
        throw new Error('Collected donations cannot be deleted.');
      }
      const hasActiveCollection = requests.some(
        (r) =>
          r.donationId === donationId &&
          (r.status === 'scheduled' || r.status === 'collected')
      );
      if (hasActiveCollection) {
        throw new Error('Cannot delete a donation with a scheduled or completed pickup.');
      }

      setDonations((prev) => prev.filter((d) => d.id !== donationId));
      setRequests((prev) => prev.filter((r) => r.donationId !== donationId));
      recordActivity(
        'donation_deleted',
        currentUser?.name || target.donorName,
        currentUser?.role || 'donor',
        `Removed surplus food listing "${target.title}".`
      );
    },
    [donations, requests, currentUser, recordActivity]
  );

  const verifyDonationLocation = useCallback(
    (donationId, verified) => {
      if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Only administrators can verify pickup locations.');
      }
      const target = donations.find((d) => d.id === donationId);
      if (!target) {
        throw new Error('Donation not found.');
      }
      setDonations((prev) =>
        prev.map((d) =>
          d.id === donationId
            ? { ...d, locationVerified: Boolean(verified), updatedAt: new Date().toISOString() }
            : d
        )
      );
      recordActivity(
        'location_verified',
        currentUser.name,
        'admin',
        `${verified ? 'Verified' : 'Unverified'} pickup coordinates for "${target.title}".`
      );
    },
    [currentUser, donations, recordActivity]
  );

  const reviewDonation = useCallback(
    (donationId, decision, rejectionReason = '') => {
      if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Only administrators can review food donations.');
      }
      const target = donations.find((d) => d.id === donationId);
      if (!target) {
        throw new Error('Donation not found.');
      }
      if (decision === 'rejected' && !rejectionReason.trim()) {
        throw new Error('Please provide a clear rejection reason.');
      }

      const updated = {
        ...target,
        status: decision,
        locationVerified:
          decision === 'approved' ? true : Boolean(target.locationVerified),
        rejectionReason: decision === 'rejected' ? rejectionReason.trim() : null,
        updatedAt: new Date().toISOString(),
      };
      setDonations((prev) => prev.map((d) => (d.id === donationId ? updated : d)));

      recordActivity(
        decision === 'approved' ? 'donation_approved' : 'donation_rejected',
        currentUser.name,
        'admin',
        decision === 'approved'
          ? `Approved "${target.title}" from ${target.donorName}.`
          : `Rejected "${target.title}" from ${target.donorName}: ${rejectionReason.trim()}`
      );
      return updated;
    },
    [currentUser, donations, recordActivity]
  );

  const requestCollection = useCallback(
    (donationId, pickupNote = '', requestedQuantity = null) => {
      if (!currentUser || currentUser.role !== 'recipient') {
        throw new Error('Only signed-in recipients can request food collection.');
      }
      const target = donations.find((d) => d.id === donationId);
      if (!target) {
        throw new Error('Donation listing not found.');
      }
      if (target.status !== 'approved') {
        throw new Error('Only admin-approved donations can be requested.');
      }
      if (isDeadlineExpired(target.expiresAt)) {
        throw new Error('This donation has passed its collection deadline.');
      }

      const remaining = Number(target.availableQuantity ?? target.quantityValue ?? target.servings) || 0;
      if (remaining <= 0) {
        throw new Error('No quantity remains available for this donation.');
      }

      const duplicateByMe = requests.find(
        (r) =>
          r.donationId === donationId &&
          r.recipientId === currentUser.id &&
          (r.status === 'requested' || r.status === 'scheduled')
      );
      if (duplicateByMe) {
        throw new Error('You already have an active collection request for this donation.');
      }

      const activeReservedByAnyone = requests
        .filter(
          (r) =>
            r.donationId === donationId &&
            (r.status === 'requested' || r.status === 'scheduled')
        )
        .reduce((sum, r) => sum + (Number(r.requestedQuantity) || remaining), 0);

      const unreservedQty = Math.max(0, remaining - activeReservedByAnyone);
      if (unreservedQty <= 0) {
        throw new Error('This donation is currently reserved by another recipient.');
      }

      const desiredQty =
        requestedQuantity !== null && requestedQuantity !== undefined
          ? Number(requestedQuantity)
          : unreservedQty;

      if (!Number.isFinite(desiredQty) || desiredQty < 1) {
        throw new Error('Requested quantity must be at least 1.');
      }
      if (desiredQty > unreservedQty) {
        throw new Error(
          `Requested quantity (${desiredQty}) exceeds available quantity (${unreservedQty}).`
        );
      }

      const now = new Date().toISOString();
      const newRequest = {
        id: generateId('req'),
        donationId: target.id,
        donorId: target.donorId,
        recipientId: currentUser.id,
        recipientName: currentUser.name,
        recipientType: currentUser.organizationType || 'Recipient',
        requestedQuantity: desiredQty,
        pickupNote: pickupNote.trim(),
        status: 'requested',
        createdAt: now,
        updatedAt: now,
      };
      setRequests((prev) => [newRequest, ...prev]);
      recordActivity(
        'request_created',
        currentUser.name,
        'recipient',
        `Requested ${desiredQty} ${target.quantityUnit || 'units'} of "${target.title}" from ${target.donorName}.`
      );
      return newRequest;
    },
    [currentUser, donations, requests, recordActivity]
  );

  const updateRequestStatus = useCallback(
    (requestId, nextStatus) => {
      const targetReq = requests.find((r) => r.id === requestId);
      if (!targetReq) {
        throw new Error('Collection request not found.');
      }
      if (
        nextStatus === 'cancelled' &&
        currentUser?.role === 'recipient' &&
        targetReq.recipientId !== currentUser.id
      ) {
        throw new Error('You can only cancel your own collection requests.');
      }
      if (
        nextStatus === 'scheduled' &&
        currentUser?.role !== 'donor' &&
        currentUser?.role !== 'admin'
      ) {
        throw new Error('Only the donor or an admin can schedule a pickup.');
      }

      const targetDonation = donations.find((d) => d.id === targetReq.donationId);
      const now = new Date().toISOString();

      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId ? { ...r, status: nextStatus, updatedAt: now } : r
        )
      );

      if (nextStatus === 'collected' && targetDonation) {
        const currentAvail =
          Number(
            targetDonation.availableQuantity ??
              targetDonation.quantityValue ??
              targetDonation.servings
          ) || 0;
        const collectedQty = Number(targetReq.requestedQuantity) || currentAvail;
        const nextAvail = Math.max(0, currentAvail - collectedQty);
        const unit = targetDonation.quantityUnit || 'units';

        setDonations((prev) =>
          prev.map((d) =>
            d.id === targetDonation.id
              ? {
                  ...d,
                  availableQuantity: nextAvail,
                  quantity:
                    nextAvail > 0
                      ? `${nextAvail} ${unit}`
                      : `${d.quantityValue || collectedQty} ${unit}`,
                  status: nextAvail === 0 ? 'collected' : d.status,
                  updatedAt: now,
                }
              : d
          )
        );
      }

      const title = targetDonation?.title || 'food donation';
      const actorName = currentUser?.name || 'System';
      const actorRole = currentUser?.role || 'admin';

      if (nextStatus === 'scheduled') {
        recordActivity(
          'request_scheduled',
          actorName,
          actorRole,
          `Scheduled pickup for "${title}" with ${targetReq.recipientName}.`
        );
      } else if (nextStatus === 'collected') {
        recordActivity(
          'collection_completed',
          actorName,
          actorRole,
          `Marked "${title}" as collected by ${targetReq.recipientName}.`
        );
      } else if (nextStatus === 'cancelled') {
        recordActivity(
          'request_cancelled',
          actorName,
          actorRole,
          `Cancelled collection request for "${title}".`
        );
      }
    },
    [requests, donations, currentUser, recordActivity]
  );

  const toggleUserStatus = useCallback(
    (userId) => {
      if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Only administrators can manage user accounts.');
      }
      if (userId === currentUser.id) {
        throw new Error('You cannot suspend your own administrator account.');
      }
      const target = users.find((u) => u.id === userId);
      if (!target) {
        throw new Error('User not found.');
      }
      const nextStatus = target.status === 'active' ? 'suspended' : 'active';
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
      );
      recordActivity(
        'user_status_changed',
        currentUser.name,
        'admin',
        `${nextStatus === 'suspended' ? 'Suspended' : 'Reactivated'} account for ${target.name}.`
      );
      return nextStatus;
    },
    [currentUser, users, recordActivity]
  );

  const resetDemoData = useCallback(() => {
    setIsLoading(true);
    const fresh = storageService.resetAll();
    setUsers(fresh.users);
    setDonations(fresh.donations);
    setRequests(fresh.requests);
    setActivities(fresh.activities);
    setIsLoading(false);
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        users,
        donations,
        requests,
        activities,
        currentUser,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        createDonation,
        updateDonation,
        deleteDonation,
        verifyDonationLocation,
        reviewDonation,
        requestCollection,
        updateRequestStatus,
        toggleUserStatus,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}
