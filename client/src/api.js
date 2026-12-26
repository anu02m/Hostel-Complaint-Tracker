const API_URL = 'http://localhost:5000/api';

export async function api(path, { token, method = 'GET', body, onUnauthorized } = {}) {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && token) {
    onUnauthorized?.();
    throw new Error(data.message || 'Your session expired. Please log in again.');
  }

  if (!res.ok) {
    throw new Error(data.message || 'Request failed. Please try again.');
  }

  return data;
}
