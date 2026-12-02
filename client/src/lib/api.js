const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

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

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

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
      err.code || 'REQUEST_FAILED',
      err.message || `Request failed with status ${response.status}`,
      err.fields
    );
  }

  return payload;
}

export async function apiUploadFormData(path, formData, token = getStoredToken()) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: formData
  });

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
