const DYNAMIC_HOST = typeof window !== 'undefined' ? window.location.hostname : 'localhost';

function resolveApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL;
  if (raw && typeof raw === 'string' && raw.trim()) {
    // Strip accidental markdown brackets if pasted into .env
    const cleaned = raw.trim().replace(/^\[|\]$/g, '');
    if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) {
      return cleaned.replace(/\/+$/, '');
    }
  }
  return `http://${DYNAMIC_HOST}:5000/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('graveyarde_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Connection failed: Cannot reach the GRAVEYARDE backend server (port 5000). Make sure the server terminal is running.'
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || `Server error (${response.status})`) as Error & {
      status?: number;
    };
    err.status = response.status;
    throw err;
  }

  return data as T;
}