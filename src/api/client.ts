import axios, { type AxiosInstance } from 'axios';
import { performLogout } from '@/utils/auth';

const apiClient: AxiosInstance = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    
    if (status === 401 || status === 403) {
      const message = status === 401
        ? 'Сессия истекла. Пожалуйста, войдите снова.'
        : 'Доступ запрещен. Пожалуйста, войдите снова.';
      
      alert(message);
      
      performLogout();

      setTimeout(() => {
        window.location.href = '/login';
      }, 100);
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;

