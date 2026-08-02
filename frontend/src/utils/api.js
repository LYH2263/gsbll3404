import axios from 'axios';
import toast from './toast';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.code !== 200) {
      const message = res.message || '操作失败';
      toast.error(message);
      const error = new Error(message);
      error._isBusinessError = true;
      return Promise.reject(error);
    }
    return res;
  },
  (error) => {
    if (error._isBusinessError) {
      return Promise.reject(error);
    }
    if (error.response) {
      const { status, data } = error.response;
      if (status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        toast.error('登录已过期，请重新登录');
        window.location.href = '/login';
        return Promise.reject(error);
      }
      const message = data?.message || (status === 403 ? '无访问权限' : status === 404 ? '请求的资源不存在' : '服务器错误，请稍后重试');
      toast.error(message);
    } else if (error.request) {
      toast.error('网络错误，请检查网络连接');
    }
    return Promise.reject(error);
  }
);

export default api;
