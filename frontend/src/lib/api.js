const API_BASE = '/api';

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

let accessToken = null;

export function setAccessToken(token) {
  accessToken = token;
}

let refreshInFlight = null;

async function refreshAccessToken() {
  refreshInFlight ??= rawRequest('/auth/refresh', { method: 'POST' })
    .then((data) => {
      setAccessToken(data.accessToken);
      return data.accessToken;
    })
    .catch(() => {
      setAccessToken(null);
      return null;
    })
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

async function rawRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    credentials: 'include',
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });

  const envelope = await res.json();
  if (!envelope.success) {
    throw new ApiError(res.status, envelope.error.code, envelope.error.message);
  }
  return envelope.data;
}

async function request(path, options = {}) {
  try {
    return await rawRequest(path, options);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 && path !== '/auth/refresh') {
      const newToken = await refreshAccessToken();
      if (newToken) {
        return rawRequest(path, options);
      }
    }
    throw err;
  }
}

function toQuery(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  register: (input) => rawRequest('/auth/register', { method: 'POST', body: input }),

  login: (input) => rawRequest('/auth/login', { method: 'POST', body: input }),

  refresh: () => refreshAccessToken(),

  logout: () => request('/auth/logout', { method: 'POST' }),

  getDashboardSummary: () => request('/dashboard/summary'),

  listPlans: () => request('/plans'),

  createInvestment: (input) => request('/investments', { method: 'POST', body: input }),

  listInvestments: (page = 1, limit = 10) => request(`/investments${toQuery({ page, limit })}`),

  getInvestmentDetail: (id) => request(`/investments/${id}`),

  cancelInvestment: (id) => request(`/investments/${id}/cancel`, { method: 'PATCH' }),

  listROIHistory: (page = 1, limit = 10) => request(`/roi-history${toQuery({ page, limit })}`),

  listReferralIncomeHistory: (page = 1, limit = 10) =>
    request(`/referral-income-history${toQuery({ page, limit })}`),

  getDirectReferrals: () => request('/referrals/direct'),

  getReferralTree: () => request('/referrals/tree'),

  getProfile: () => request('/users/me'),

  updateProfile: (input) => request('/users/me', { method: 'PATCH', body: input }),

  listSessions: () => request('/auth/sessions'),

  revokeSession: (id) => request(`/auth/sessions/${id}`, { method: 'DELETE' }),

  changePassword: (input) => request('/auth/change-password', { method: 'POST', body: input }),
};
