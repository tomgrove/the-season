import axios from 'axios';

const baseURL = process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api');

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
};

export const playerAPI = {
  getState: () => api.get('/player').then((r) => r.data),
  getRelationships: () => api.get('/player/relationships').then((r) => r.data),
  refreshCalls: () => api.post('/player/refresh-calls').then((r) => r.data),
};

export const storyletAPI = {
  getStorylets: () => api.get('/storylets').then((r) => r.data),
  getLocations: () => api.get('/storylets/locations').then((r) => r.data),
};

export const gameAPI = {
  play: (data) => api.post('/game/play', data).then((r) => r.data),
  move: (data) => api.post('/game/move', data).then((r) => r.data),
  getLog: () => api.get('/game/log').then((r) => r.data),
};

export default api;
