import axios from 'axios';

// Local development uses Vite's /api proxy. Production can point to a separate
// backend with VITE_API_URL. This avoids the old localhost-only fallback that
// caused deployed dashboards to show "Could not load live data".
const configuredApi = String(import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '');
export const API_URL = configuredApi || (typeof window !== 'undefined' ? `${window.location.origin}/api` : 'http://localhost:5000/api');
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export const http = axios.create({ baseURL: API_URL, timeout: 20000 });

http.interceptors.request.use(config => {
  const token = localStorage.getItem('titanToken') || localStorage.getItem('syedToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getUser(){
  try {
    const value = localStorage.getItem('titanUser') || localStorage.getItem('syedUser');
    return value ? JSON.parse(value) : null;
  } catch { return null; }
}

export function saveSession(token,user){
  if(token){ localStorage.setItem('titanToken',token); localStorage.removeItem('syedToken'); }
  if(user){ localStorage.setItem('titanUser',JSON.stringify(user)); localStorage.removeItem('syedUser'); }
  window.dispatchEvent(new Event('titan-auth'));
}

export function resolveMediaUrl(value){
  if(!value) return '';
  if(/^data:image\//i.test(value) || /^https?:\/\//i.test(value) || value.startsWith('blob:')) return value;
  return `${API_ORIGIN}${value.startsWith('/') ? value : `/${value}`}`;
}

export async function checkApiHealth(){
  const response = await http.get('/health', { timeout: 7000 });
  return response.data;
}

export function logout(){
  localStorage.removeItem('titanToken'); localStorage.removeItem('titanUser');
  localStorage.removeItem('syedToken'); localStorage.removeItem('syedUser');
  window.dispatchEvent(new Event('titan-auth'));
  window.location.href='/login';
}
