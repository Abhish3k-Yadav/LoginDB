import axios from 'axios';

// Shared Axios instance with auth header + global 401 handling
const api = axios.create();

let redirecting401 = false;

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      if (!redirecting401 && window.location.pathname !== '/login') {
        redirecting401 = true;
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        // small delay to allow any state cleanup
        setTimeout(() => {
          window.location = '/login';
          redirecting401 = false;
        }, 10);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
