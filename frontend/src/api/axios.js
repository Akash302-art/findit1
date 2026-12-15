import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('findit_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');

    if (status === 401 && !isAuthRoute) {
      localStorage.removeItem('findit_token');
      localStorage.removeItem('findit_user');
      window.dispatchEvent(new CustomEvent('findit:session-expired'));
    }

    return Promise.reject(error);
  }
);

export function getImageUrl(imagePath) {
  if (!imagePath) return '';
  if (imagePath.startsWith('http')) return imagePath;
  const explicitAssetBase = (import.meta.env.VITE_ASSET_URL || '').replace(/\/+$/, '');
  if (explicitAssetBase) return `${explicitAssetBase}${imagePath}`;
  if (API_BASE.startsWith('http')) {
    const derivedBase = API_BASE.replace(/\/api\/?$/, '').replace(/\/+$/, '');
    return `${derivedBase}${imagePath}`;
  }
  return imagePath;
}

export default api;
