const DYNAMIC_HOST = typeof window !== 'undefined' ? window.location.hostname : 'localhost';

function resolveCleanBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
  // Extract plain http(s)://... URL in case Markdown link syntax was pasted into .env
  const match = raw.match(/https?:\/\/[^\s\])"']+/);
  if (match) {
    // Strip any accidental endpoint suffix like /auth/login and trailing slashes
    return match[0].replace(/\/auth\/login.*$/, '').replace(/\/+$/, '');
  }
  return `http://${DYNAMIC_HOST}:5000/api`;
}

export const API_BASE_URL = resolveCleanBaseUrl();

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
      `Connection failed: Cannot reach backend at ${API_BASE_URL}. Ensure the server terminal is running on port 5000.`
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(
      data.message || `Server error (${response.status}) at ${API_BASE_URL}${endpoint}`
    ) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  return data as T;
}