const rawUrl = import.meta.env.VITE_API_URL;
const devUrl = 'http://localhost:3001/api';
const prodUrl = '/api'; // set VITE_API_URL in production

export const API_URL = rawUrl
    ? (rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`)
    : (import.meta.env.DEV ? devUrl : prodUrl);
