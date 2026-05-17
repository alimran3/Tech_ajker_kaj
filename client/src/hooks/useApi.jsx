import { useSelector } from 'react-redux';
import axios from 'axios';

const useApi = () => {
  const { token } = useSelector((state) => state.auth);
  const api = axios.create({
    baseURL: '/api',
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });

  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('teachsphere_token');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );

  return api;
};

export default useApi;