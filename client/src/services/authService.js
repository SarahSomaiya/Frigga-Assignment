import apiClient, {
  getStoredSession,
  setStoredSession,
  clearStoredSession,
} from './apiClient';
import { mapUserFromApi } from './mappers';

export const authService = {
  getSession() {
    return getStoredSession();
  },

  async register({ name, fullName, email, password }) {
    const res = await apiClient.post('/auth/register', {
      name: (name || fullName || '').trim(),
      email: email.trim(),
      password,
    });
    const { user, token } = res.data.data;
    const session = { user: mapUserFromApi(user), token };
    setStoredSession(session);
    return session;
  },

  async login({ email, password }) {
    const res = await apiClient.post('/auth/login', {
      email: email.trim(),
      password,
    });
    const { user, token } = res.data.data;
    const session = { user: mapUserFromApi(user), token };
    setStoredSession(session);
    return session;
  },

  async getMe() {
    const res = await apiClient.get('/auth/me');
    const mappedUser = mapUserFromApi(res.data.data.user);
    const existing = getStoredSession();
    if (existing?.token) {
      setStoredSession({ token: existing.token, user: mappedUser });
    }
    return mappedUser;
  },

  logout() {
    clearStoredSession();
  },
};
