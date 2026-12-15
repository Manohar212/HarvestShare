import { apiClient } from './apiClient';

export const apiService = {
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),

  register: (payload) => apiClient.post('/auth/register', payload),

  listUsers: () => apiClient.get('/users/'),

  updateUserStatus: (userId, status) =>
    apiClient.patch(`/users/${userId}/status`, { status }),

  listDonations: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => Boolean(value))
    ).toString();
    return apiClient.get(`/donations/${query ? `?${query}` : ''}`);
  },

  createDonation: (payload) => apiClient.post('/donations/', payload),

  updateDonation: (donationId, payload) =>
    apiClient.patch(`/donations/${donationId}`, payload),

  reviewDonation: (donationId, payload) =>
    apiClient.patch(`/donations/${donationId}/review`, payload),

  deleteDonation: (donationId) => apiClient.delete(`/donations/${donationId}`),

  async uploadDonationImages(donationId, files) {
    const formData = new FormData();
    Array.from(files || []).forEach((file) => {
      formData.append('files', file);
    });
    const response = await fetch(
      `${apiClient.baseUrl}/donations/${donationId}/images`,
      {
        method: 'POST',
        body: formData,
      }
    );
    if (!response.ok) {
      let message = 'Image upload failed';
      try {
        const data = await response.json();
        message = data.detail || message;
      } catch {
        message = response.statusText || message;
      }
      throw new Error(message);
    }
    return response.json();
  },

  listRequests: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => Boolean(value))
    ).toString();
    return apiClient.get(`/requests/${query ? `?${query}` : ''}`);
  },

  createRequest: (payload) => apiClient.post('/requests/', payload),

  updateRequestStatus: (requestId, status) =>
    apiClient.patch(`/requests/${requestId}`, { status }),
};
