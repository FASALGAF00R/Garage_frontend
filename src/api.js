// One client per kind of user. Access tokens are kept in memory only, never in localStorage.
function createClient(role) {
  let accessToken = null;
  let refreshing = null;
  let onSessionEnd = () => {};

  async function request(path, { method = 'GET', body } = {}) {
    // A file is sent as it is; anything else is sent as JSON.
    const isFile = body instanceof Blob;
    const headers = {};
    if (body) headers['Content-Type'] = isFile ? body.type : 'application/json';
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

    let res;
    try {
      res = await fetch(`/api/${role}${path}`, {
        method,
        headers,
        body: isFile || !body ? body : JSON.stringify(body),
      });
    } catch {
      throw new Error('Cannot reach the server. Is the backend running?');
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const error = new Error(data?.message || 'Cannot reach the server. Is the backend running?');
      error.status = res.status;
      throw error;
    }
    return data;
  }

  // Asks for a new access token. Calls made at the same time share one request.
  function refreshSession() {
    refreshing ??= request('/auth/refresh', { method: 'POST' })
      .then((data) => {
        accessToken = data.accessToken;
        return data[role];
      })
      .finally(() => {
        refreshing = null;
      });
    return refreshing;
  }

  // Used by login and registration: both answer with a new session.
  async function startSession(path, body) {
    const data = await request(path, { method: 'POST', body });
    accessToken = data.accessToken;
    return data[role];
  }

  return {
    refreshSession,

    setSessionEndHandler(handler) {
      onSessionEnd = handler;
    },

    // credentials: { email, password } for staff, { mobile, password } for customers.
    login: (credentials) => startSession('/auth/login', credentials),
    register: (details) => startSession('/auth/register', details),

    async logout() {
      await request('/auth/logout', { method: 'POST' });
      accessToken = null;
    },

    // For protected routes: if the access token has expired, renew it once and retry.
    async authRequest(path, options) {
      try {
        return await request(path, options);
      } catch (error) {
        if (error.status !== 401) throw error;
        try {
          await refreshSession();
        } catch (refreshError) {
          if (refreshError.status === 401) onSessionEnd();
          throw refreshError;
        }
        return request(path, options);
      }
    },
  };
}

export const adminApi = createClient('admin');
export const managerApi = createClient('manager');
export const customerApi = createClient('customer');
