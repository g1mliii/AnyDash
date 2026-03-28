const DEFAULT_BACKEND_URL = 'http://127.0.0.1:8765';
const envBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim();

export const BACKEND_URL =
  envBackendUrl && envBackendUrl.length > 0 ? envBackendUrl : DEFAULT_BACKEND_URL;
