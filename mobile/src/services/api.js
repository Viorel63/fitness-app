import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Когда бэкенд задеплоен — поменяй на свой Railway URL
const BASE_URL = 'http://192.168.0.26:8000';

const api = axios.create({ baseURL: BASE_URL });

// Автоматически добавляем токен в каждый запрос
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

// --- Auth ---
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);

// --- Users ---
export const getMe = () => api.get('/users/me');
export const updateMe = (data) => api.patch('/users/me', data);

// --- Exercises ---
export const getExercises = (params) => api.get('/exercises', { params });
export const getLiveCount = (id) => api.get(`/exercises/${id}/live`);

// --- Workouts ---
export const getPrograms = () => api.get('/workouts/programs');
export const createProgram = (data) => api.post('/workouts/programs', data);
export const startSession = (data) => api.post('/workouts/sessions/start', data);
export const finishSession = (id) => api.post(`/workouts/sessions/${id}/finish`);
export const getHistory = () => api.get('/workouts/sessions/history');

// --- Social ---
export const getFeed = () => api.get('/social/feed');
export const getFriends = () => api.get('/social/friends');
export const addFriend = (id) => api.post(`/social/friends/${id}`);
