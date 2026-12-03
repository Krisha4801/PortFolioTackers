import axios from 'axios';

const client = axios.create({ baseURL: '/api' });
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('portfolioToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const api = {
  login: (credentials) => client.post('/auth/login', credentials),
  register: (details) => client.post('/auth/register', details),
  me: () => client.get('/auth/me'),
  assets: (params) => client.get('/portfolios/assets', { params }),
  createAsset: (asset) => client.post('/portfolios/assets', asset),
  replaceAsset: (id, asset) => client.put(`/portfolios/assets/${id}`, asset),
  patchAsset: (id, asset) => client.patch(`/portfolios/assets/${id}`, asset),
  deleteAsset: (id) => client.delete(`/portfolios/assets/${id}`)
};
