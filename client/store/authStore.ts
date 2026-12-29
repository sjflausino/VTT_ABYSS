import { create } from 'zustand';
import { User, UserRole } from '../types/user';

const API_URL =
  typeof window !== 'undefined' && (window.location.protocol === 'file:' || window.location.port === '5173')
    ? 'http://localhost:3000'
    : '';

const TOKEN_KEY = 'abyssal_auth_token';
const USER_KEY = 'abyssal_auth_user';

interface AuthState {
  currentUser: User | null;
  token: string | null;
  users: User[];
  isLoading: boolean;
  isLoginModalOpen: boolean;
  error: string | null;

  isKeeper: () => boolean;
  isPlayer: () => boolean;

  setUsers: (users: User[]) => void;
  setCurrentUser: (user: User | null) => void;
  setIsLoginModalOpen: (open: boolean) => void;
  setError: (error: string | null) => void;
  fetchUsers: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  login: (username: string, password?: string) => Promise<boolean>;
  register: (payload: {
    username: string;
    password?: string;
    role?: UserRole;
    assignedInvestigatorId?: string | null;
  }) => Promise<boolean>;
  logout: () => Promise<void>;
  assignInvestigator: (userId: string, investigatorId: string | null) => Promise<boolean>;
  handleUserAssigned: (data: { userId: string; investigatorId: string | null }) => void;
  handleUserRegistered: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  token: typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null,
  users: [],
  isLoading: false,
  isLoginModalOpen: false,
  error: null,

  isKeeper: () => get().currentUser?.role === 'keeper',
  isPlayer: () => get().currentUser?.role === 'player',

  setUsers: (users) => set({ users }),
  setCurrentUser: (user) => {
    if (user && typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else if (typeof window !== 'undefined') {
      localStorage.removeItem(USER_KEY);
    }
    set({ currentUser: user });
  },
  setIsLoginModalOpen: (isLoginModalOpen) => set({ isLoginModalOpen, error: null }),
  setError: (error) => set({ error }),

  fetchUsers: async () => {
    try {
      const res = await fetch(`${API_URL}/api/users`);
      if (res.ok) {
        const users: User[] = await res.json();
        set({ users });
      }
    } catch (err) {
      console.error('[AUTH] Falha ao carregar lista de usuários:', err);
    }
  },

  checkAuth: async () => {
    const token = get().token || (typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null);
    if (!token) {
      // Se não há token, tenta usar usuário salvo em cache ou abre o modal
      const cached = typeof window !== 'undefined' ? localStorage.getItem(USER_KEY) : null;
      if (cached) {
        try {
          const user = JSON.parse(cached);
          set({ currentUser: user });
          return true;
        } catch {
          // ignore
        }
      }
      return false;
    }

    try {
      const res = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          get().setCurrentUser(data.user);
          return true;
        }
      } else {
        // Token expirado
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        set({ token: null, currentUser: null });
      }
    } catch (err) {
      console.warn('[AUTH] Não foi possível verificar token no servidor:', err);
    }
    return false;
  },

  login: async (username: string, password?: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        set({ error: data.error || 'Falha no login', isLoading: false });
        return false;
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      set({
        token: data.token,
        currentUser: data.user,
        isLoading: false,
        isLoginModalOpen: false,
        error: null,
      });
      return true;
    } catch (err) {
      set({ error: 'Erro de conexão com o servidor', isLoading: false });
      return false;
    }
  },

  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        set({ error: data.error || 'Falha ao registrar novo usuário', isLoading: false });
        return false;
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      set((state) => ({
        token: data.token,
        currentUser: data.user,
        users: [...state.users.filter((u) => u.id !== data.user.id), data.user],
        isLoading: false,
        isLoginModalOpen: false,
        error: null,
      }));
      return true;
    } catch (err) {
      set({ error: 'Erro de conexão ao registrar', isLoading: false });
      return false;
    }
  },

  logout: async () => {
    const token = get().token;
    if (token) {
      try {
        await fetch(`${API_URL}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore
      }
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    set({ token: null, currentUser: null, isLoginModalOpen: true });
  },

  assignInvestigator: async (userId: string, investigatorId: string | null) => {
    try {
      const res = await fetch(`${API_URL}/api/users/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, investigatorId }),
      });
      if (res.ok) {
        get().handleUserAssigned({ userId, investigatorId });
        return true;
      }
    } catch (err) {
      console.error('[AUTH] Erro ao atribuir investigador:', err);
    }
    return false;
  },

  handleUserAssigned: ({ userId, investigatorId }) => {
    set((state) => {
      const updatedUsers = state.users.map((u) =>
        u.id === userId ? { ...u, assignedInvestigatorId: investigatorId } : u
      );
      const isCurrent = state.currentUser?.id === userId;
      return {
        users: updatedUsers,
        currentUser: isCurrent && state.currentUser ? { ...state.currentUser, assignedInvestigatorId: investigatorId } : state.currentUser,
      };
    });
  },

  handleUserRegistered: (user: User) => {
    set((state) => ({
      users: [...state.users.filter((u) => u.id !== user.id), user],
    }));
  },
}));
