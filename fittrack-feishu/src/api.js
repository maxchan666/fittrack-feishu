import axios from 'axios';

// Netlify 部署时前端和 Functions 同域，直接调 /api 即可
const api = axios.create({ baseURL: '/api', timeout: 60000 });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('fittrack_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  e => {
    if (e.response?.status === 401) {
      localStorage.removeItem('fittrack_token');
      // 跳转到登录
      if (location.pathname !== '/login' && location.pathname !== '/register') {
        location.href = '/login';
      }
    }
    return Promise.reject(e);
  }
);

export default api;
