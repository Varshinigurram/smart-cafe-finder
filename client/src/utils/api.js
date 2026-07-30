import axios from 'axios';

// Vite: use import.meta.env (NOT process.env)
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  withCredentials: true,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.error || err.message || 'Network error';
    return Promise.reject(new Error(msg));
  }
);

export const cafeApi = {
  getNearby: (lat, lng, radius = 1500, keyword = '', useCase = '', pagetoken = '') =>
    api.get('/cafes/nearby', { params: { lat, lng, radius, keyword, useCase, pagetoken } }),

  getDetails: (placeId, lat, lng) =>
    api.get(`/cafes/details/${placeId}`, { params: { lat, lng } }),

  search: (query, lat, lng) =>
    api.get('/cafes/search', { params: { query, lat, lng } }),

  // Returns a URL string for an img src — photo is served via backend proxy
  getPhotoUrl: (photoRef, maxwidth = 400) =>
    `${BASE_URL}/cafes/photo?ref=${encodeURIComponent(photoRef)}&maxwidth=${maxwidth}`,
};

export const favoritesApi = {
  getAll: () => api.get('/favorites'),
  add: (placeId, cafeData) => api.post('/favorites', { placeId, ...cafeData }),
  remove: (placeId) => api.delete(`/favorites/${placeId}`),
};

export const reviewsApi = {
  getForCafe: (placeId) => api.get(`/reviews/${placeId}`),
  add: (reviewData) => api.post('/reviews', reviewData),
  delete: (id) => api.delete(`/reviews/${id}`),
};

export default api;
