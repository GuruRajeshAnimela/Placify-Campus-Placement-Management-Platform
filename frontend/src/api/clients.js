import axios from 'axios';

const AUTH_URL = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:8081';
const STUDENT_URL = import.meta.env.VITE_STUDENT_API_URL || 'http://localhost:8082';
const JOB_URL = import.meta.env.VITE_JOB_API_URL || 'http://localhost:8083';
const APPLICATION_URL = import.meta.env.VITE_APPLICATION_API_URL || 'http://localhost:8084';

function createClient(baseURL) {
  const instance = axios.create({
    baseURL,
    timeout: 15000,
  });

  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('placify_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401 && !err.config?.url?.includes('/api/auth/login')) {
        localStorage.removeItem('placify_token');
        localStorage.removeItem('placify_user');
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
          window.location.href = '/login';
        }
      }
      return Promise.reject(err);
    }
  );

  return instance;
}

export const authApi = createClient(AUTH_URL);
export const studentApi = createClient(STUDENT_URL);
export const jobApi = createClient(JOB_URL);
export const applicationApi = createClient(APPLICATION_URL);

export function getErrorMessage(error, fallback = 'Something went wrong') {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}
