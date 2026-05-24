import axios from 'axios';
import type { AuthTokens } from '../types';

const API_BASE_URL = '/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT token and organization header
client.interceptors.request.use((config) => {
  const tokens = localStorage.getItem('tokens');
  if (tokens) {
    const parsed: AuthTokens = JSON.parse(tokens);
    config.headers.Authorization = `Bearer ${parsed.access}`;
  }

  const orgId = localStorage.getItem('current_org');
  if (orgId) {
    config.headers['X-Organization'] = orgId;
  }

  return config;
});

// Response interceptor: handle 401 and refresh token
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const tokens = localStorage.getItem('tokens');
      if (tokens) {
        try {
          const parsed: AuthTokens = JSON.parse(tokens);
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: parsed.refresh,
          });

          const newTokens: AuthTokens = {
            access: response.data.access,
            refresh: response.data.refresh || parsed.refresh,
          };

          localStorage.setItem('tokens', JSON.stringify(newTokens));
          originalRequest.headers.Authorization = `Bearer ${newTokens.access}`;
          return client(originalRequest);
        } catch {
          localStorage.removeItem('tokens');
          localStorage.removeItem('user');
          localStorage.removeItem('current_org');
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default client;
