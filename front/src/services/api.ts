import axios from 'axios';

const resolveDefaultApiUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;
  // When testing from a phone on LAN (e.g. http://192.168.x.x:5173), localhost:5000 points to the phone itself.
  // Use Vite's '/api' proxy in dev mode so phone requests reach the laptop's backend seamlessly.
  if (
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    (!envUrl || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(envUrl))
  ) {
    return '/api';
  }
  return envUrl || (import.meta.env.DEV ? '/api' : 'http://localhost:5000/api');
};

export const DEFAULT_API_URL = resolveDefaultApiUrl();

export const API_URL_STORAGE_KEY = 'apiUrl';

// Server manzili ilova ichidan (/server-settings sahifasi) o'zgartirilishi mumkin.
// Saqlangan manzil bo'lsa u ishlatiladi, aks holda build paytidagi VITE_API_URL.
export const getApiBaseUrl = (): string => {
  const saved = localStorage.getItem(API_URL_STORAGE_KEY);
  return saved && saved.trim() ? saved.trim().replace(/\/$/, '') : DEFAULT_API_URL;
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh or errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');

      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
          if (res.data.success) {
            localStorage.setItem('token', res.data.accessToken);
            localStorage.setItem('refreshToken', res.data.refreshToken);
            originalRequest.headers.Authorization = `Bearer ${res.data.accessToken}`;
            return api(originalRequest);
          }
        } catch (refreshErr) {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
