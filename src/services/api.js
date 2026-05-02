import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Adjunta el access token en cada request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Normaliza el formato de error de FastAPI { detail: { message } } → { message }
// y maneja el refresco automático del access token cuando expira (401)
api.interceptors.response.use(
  res => res,
  async error => {
    // FastAPI envía { detail: { message } } — lo normalizamos para que los hooks
    // puedan leer siempre error.response.data.message
    if (error.response?.data?.detail?.message) {
      error.response.data.message = error.response.data.detail.message;
    }

    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post(
          `${BASE_URL}/api/auth/refresh-token`,
          { refresh_token: refreshToken },  // FastAPI usa snake_case
        );
        const newAccess = data.data?.accessToken || data.accessToken;
        localStorage.setItem('accessToken', newAccess);
        original.headers.Authorization = `Bearer ${newAccess}`;
        return api(original);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.dispatchEvent(new Event('auth:logout'));
      }
    }
    return Promise.reject(error);
  }
);

// Desenvuelve el formato estándar { data, message }
const unwrap = res => res.data?.data ?? res.data;

export const authService = {
  register:  (body)         => api.post('/api/auth/register', body).then(unwrap),
  login:     (body)         => api.post('/api/auth/login', body).then(unwrap),
  refresh:   (refreshToken) => api.post('/api/auth/refresh-token', { refresh_token: refreshToken }).then(unwrap),
  me:        ()             => api.get('/api/auth/me').then(unwrap),
  logout:    ()             => api.post('/api/auth/logout').then(unwrap),
};

export const taskService = {
  getAll:  ()           => api.get('/api/posts').then(unwrap),
  getById: (id)         => api.get(`/api/posts/${id}`).then(unwrap),
  create:  (task)       => api.post('/api/posts', task).then(unwrap),
  update:  (id, task)   => api.put(`/api/posts/${id}`, task).then(unwrap),
  remove:  (id)         => api.delete(`/api/posts/${id}`).then(unwrap),
};
