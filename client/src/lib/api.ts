const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

async function fetchApi<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data as T;
}

export const api = {
  auth: {
    register: (body: { name: string; email: string; password: string }) =>
      fetchApi<{ user: User; token: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    login: (body: { email: string; password: string }) =>
      fetchApi<{ user: User; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    me: () => fetchApi<{ user: User }>('/api/auth/me'),
  },
  deals: {
    list: (params?: { category?: string; accessLevel?: string; search?: string }) => {
      const clean: Record<string, string> = {};
      if (params?.category) clean.category = params.category;
      if (params?.accessLevel) clean.accessLevel = params.accessLevel;
      if (params?.search?.trim()) clean.search = params.search.trim();
      const q = new URLSearchParams(clean).toString();
      return fetchApi<{ deals: Deal[] }>(`/api/deals${q ? `?${q}` : ''}`);
    },
    get: (id: string) => fetchApi<{ deal: Deal }>(`/api/deals/${id}`),
    claim: (id: string) =>
      fetchApi<{ claim: Claim & { deal: Deal } }>(`/api/deals/${id}/claim`, {
        method: 'POST',
      }),
  },
  claims: {
    list: () => fetchApi<{ claims: (Claim & { deal: Deal })[] }>('/api/claims'),
  },
};

export type User = {
  id: string;
  name: string;
  email: string;
  verified: boolean;
};

export type Deal = {
  _id: string;
  title: string;
  description: string;
  category: string;
  partnerName: string;
  partnerLogo?: string;
  partnerInfo?: string;
  isLocked: boolean;
  eligibilityConditions?: string;
  discountValue?: string;
  validUntil?: string;
  claimCount?: number;
  createdAt?: string;
};

export type Claim = {
  _id: string;
  user: string;
  deal: string | Deal;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: string;
};
