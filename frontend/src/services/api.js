import axios from 'axios';

const normalizeApiBaseUrl = (rawUrl) => {
  const trimmed = (rawUrl || '/api').trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === '/api') return '/api';
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (!parsed.pathname || parsed.pathname === '/') {
        return `${trimmed}/api`;
      }
    } catch {
      return trimmed;
    }
  }
  return trimmed;
};

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');

      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });

          if (res.status === 200) {
            localStorage.setItem('access_token', res.data.access);
            api.defaults.headers.common['Authorization'] = `Bearer ${res.data.access}`;
            originalRequest.headers['Authorization'] = `Bearer ${res.data.access}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user_info');
          window.dispatchEvent(new Event('auth:logout'));
        }
      }
    }
    return Promise.reject(error);
  }
);

// Modular API services
export const authAPI = {
  login: (data) => api.post('/auth/login/', data),
  registerFarmer: (data) => api.post('/auth/register/farmer/', data),
  registerOfficer: (data) => api.post('/auth/register/officer/', data),
  logout: (refreshToken) => api.post('/auth/logout/', { refresh: refreshToken }),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.put('/auth/profile/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
  forgotPassword: (data) => api.post('/auth/forgot-password/', data),
  resetPassword: (data) => api.post('/auth/reset-password/', data),
  verifyEmail: (data) => api.post('/auth/verify-email/', data),
  resendVerification: (data) => api.post('/auth/resend-verification/', data),
};

export const cropsAPI = {
  getCrops: (params) => api.get('/crops/', { params }),
  getCropDetail: (id) => api.get(`/crops/${id}/`),
  getMyCrops: () => api.get('/crops/my-crops/'),
  addMyCrop: (data) => api.post('/crops/my-crops/', data),
  updateMyCrop: (id, data) => api.put(`/crops/my-crops/${id}/`, data),
  deleteMyCrop: (id) => api.delete(`/crops/my-crops/${id}/`),
};

export const weatherAPI = {
  getForecast: (params) => api.get('/weather/forecast/', { params }),
  getAdvisories: (params) => api.get('/weather/advisories/', { params }),
  broadcastAdvisory: (data) => api.post('/weather/advisories/', data),
};

export const diseaseAPI = {
  scanImage: (formData) => api.post('/disease-detection/scan/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getHistory: () => api.get('/disease-detection/history/'),
  getModelStatus: () => api.get('/disease-detection/model-status/'),
  retrainModel: () => api.post('/disease-detection/model-status/'),
  getCatalog: (params) => api.get('/disease-detection/catalog/', { params }),
  getDiseaseDetail: (id) => api.get(`/disease-detection/catalog/${id}/`),
};

export const fertilizersAPI = {
  getProducts: (params) => api.get('/fertilizers/products/', { params }),
  getProductDetail: (id) => api.get(`/fertilizers/products/${id}/`),
  calculateNPK: (data) => api.post('/fertilizers/calculate/', data),
};

export const marketAPI = {
  getPrices: (params) => api.get('/market/prices/', { params }),
  getSummary: () => api.get('/market/summary/'),
  getWatchlist: () => api.get('/market/watchlist/'),
  addToWatchlist: (commodity) => api.post('/market/watchlist/', { commodity }),
  removeFromWatchlist: (commodity) => api.delete('/market/watchlist/', { data: { commodity } }),
  addMandiPrice: (data) => api.post('/market/prices/', data),
};

export const schemesAPI = {
  getSchemes: (params) => api.get('/schemes/', { params }),
  getSchemeDetail: (id) => api.get(`/schemes/${id}/`),
  checkEligibility: (data) => api.post('/schemes/check-eligibility/', data),
};

export const calculatorAPI = {
  computeBudget: (data) => api.post('/calculator/compute/', data),
  getSavedBudgets: () => api.get('/calculator/budgets/'),
  saveBudget: (data) => api.post('/calculator/budgets/', data),
  deleteBudget: (id) => api.delete(`/calculator/budgets/${id}/`),
};

export const recommendationsAPI = {
  getPersonalized: (params) => api.get('/recommendations/personalized/', { params }),
};

export const adminAPI = {
  getOverview: () => api.get('/auth/admin/overview/'),
  getFarmers: (params) => api.get('/auth/admin/farmers/', { params }),
  toggleFarmerStatus: (id, isActive) => api.patch(`/auth/admin/farmers/${id}/`, { is_active: isActive }),
};

export default api;
