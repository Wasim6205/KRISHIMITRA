const DEFAULT_DEPLOYED_API_BASE = 'https://krishimitra-mpi9.onrender.com/api/v1';

export function normalizeApiBase(raw) {
  const cleaned = String(raw || '').trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  if (cleaned.endsWith('/api/v1')) return cleaned;
  if (cleaned.endsWith('/api')) return `${cleaned}/v1`;
  return `${cleaned}/api/v1`;
}

export function resolveApiBase(
  configuredBase = import.meta.env.VITE_API_BASE_URL,
  hostname = typeof window !== 'undefined' ? window.location.hostname : ''
) {
  const normalized = normalizeApiBase(configuredBase);
  if (normalized) return normalized;

  if (hostname && String(hostname).toLowerCase().endsWith('.vercel.app')) {
    return DEFAULT_DEPLOYED_API_BASE;
  }

  return '/api/v1';
}

const API_BASE = resolveApiBase();

export function resolveApiUrl(urlOrPath, apiBase = API_BASE) {
  const value = String(urlOrPath || '').trim();
  if (!value) return '';
  if (/^(https?:|blob:|data:)/i.test(value)) return value;
  if (value.startsWith('/api/v1')) {
    return `${apiBase}${value.slice('/api/v1'.length)}`;
  }
  return value.startsWith('/') ? `${apiBase}${value}` : `${apiBase}/${value}`;
}

const TOKEN_STORAGE_KEY = 'krishimitra_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export class ApiError extends Error {
  constructor(status, code, message, fields = undefined) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token = getStoredToken(), headers = {} } = options;

  const requestHeaders = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_UNREACHABLE',
      'Could not reach KrishiMitra server. If the cloud server just woke up, wait a few seconds and retry.'
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const err = payload?.error || {};
    const fallbackMessage =
      response.status === 502 || response.status === 503 || response.status === 504
        ? 'KrishiMitra server is waking up or temporarily unavailable. Please retry in a few seconds.'
        : `Request failed with status ${response.status}`;
    throw new ApiError(
      response.status,
      err.code || 'REQUEST_FAILED',
      err.message || fallbackMessage,
      err.fields
    );
  }

  return payload;
}

export async function apiUploadFormData(path, formData, token = getStoredToken()) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: formData
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_UNREACHABLE',
      'Upload could not reach KrishiMitra server. Please check your connection and retry.'
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const err = payload?.error || {};
    throw new ApiError(
      response.status,
      err.code || 'UPLOAD_FAILED',
      err.message || `Upload failed with status ${response.status}`,
      err.fields
    );
  }

  return payload;
}

export { API_BASE };
