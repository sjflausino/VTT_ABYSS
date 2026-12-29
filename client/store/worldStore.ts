import { create } from 'zustand';

const API_URL =
  typeof window !== 'undefined' && (window.location.protocol === 'file:' || window.location.port === '5173')
    ? 'http://localhost:3000'
    : '';

export interface WorldStats {
  investigatorsCount: number;
  scenesCount: number;
  journalCount: number;
  npcsCount: number;
  chatMessagesCount: number;
  notesCount: number;
  dbSizeKB: number;
  recentLogs: Array<{ id: string; sender: string; content: string; isRoll: boolean; timestamp: number }>;
}

export interface WorldInfo {
  id: string;
  name: string;
  era: string;
  sessionLabel: string;
  inGameDate: string;
  description: string;
  dbFile: string;
  createdAt: number;
  lastPlayedAt: number;
  isActive: boolean;
  stats: WorldStats;
}

interface WorldState {
  worlds: WorldInfo[];
  activeWorld: WorldInfo | null;
  isHubOpen: boolean;
  isLoading: boolean;

  setIsHubOpen: (open: boolean) => void;
  setWorlds: (worlds: WorldInfo[], activeWorld?: WorldInfo | null) => void;
  fetchWorlds: () => Promise<void>;
  createWorld: (payload: {
    name: string;
    era: string;
    sessionLabel: string;
    inGameDate: string;
    description: string;
    seedStarterContent: boolean;
    activateImmediately: boolean;
  }) => Promise<boolean>;
  switchWorld: (worldId: string) => Promise<boolean>;
  updateWorld: (
    worldId: string,
    changes: Partial<Pick<WorldInfo, 'name' | 'era' | 'sessionLabel' | 'inGameDate' | 'description'>>
  ) => Promise<boolean>;
  clearWorldHistory: (worldId: string) => Promise<boolean>;
  deleteWorld: (worldId: string) => Promise<boolean>;
}

export const useWorldStore = create<WorldState>((set, get) => ({
  worlds: [],
  activeWorld: null,
  isHubOpen: false,
  isLoading: false,

  setIsHubOpen: (isHubOpen) => set({ isHubOpen }),

  setWorlds: (worlds, activeWorld) => {
    const resolvedActive = activeWorld ?? worlds.find((w) => w.isActive) ?? worlds[0] ?? null;
    set({ worlds, activeWorld: resolvedActive });
  },

  fetchWorlds: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch(`${API_URL}/api/worlds`);
      if (res.ok) {
        const data = await res.json();
        get().setWorlds(data.worlds || [], data.activeWorld);
      }
    } catch (e) {
      console.error('[WORLDS] Erro ao carregar mesas:', e);
    } finally {
      set({ isLoading: false });
    }
  },

  createWorld: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await fetch(`${API_URL}/api/worlds`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        get().setWorlds(data.worlds || [], data.activeWorld);
        return true;
      }
    } catch (e) {
      console.error('[WORLDS] Erro ao criar mesa:', e);
    } finally {
      set({ isLoading: false });
    }
    return false;
  },

  switchWorld: async (worldId) => {
    set({ isLoading: true });
    try {
      const res = await fetch(`${API_URL}/api/worlds/switch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ worldId }),
      });
      if (res.ok) {
        const data = await res.json();
        get().setWorlds(data.worlds || [], data.activeWorld);
        return true;
      }
    } catch (e) {
      console.error('[WORLDS] Erro ao alternar mesa:', e);
    } finally {
      set({ isLoading: false });
    }
    return false;
  },

  updateWorld: async (worldId, changes) => {
    try {
      const res = await fetch(`${API_URL}/api/worlds/${worldId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      });
      if (res.ok) {
        const data = await res.json();
        get().setWorlds(data.worlds || [], data.activeWorld);
        return true;
      }
    } catch (e) {
      console.error('[WORLDS] Erro ao atualizar mesa:', e);
    }
    return false;
  },

  clearWorldHistory: async (worldId) => {
    try {
      const res = await fetch(`${API_URL}/api/worlds/${worldId}/history`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = await res.json();
        get().setWorlds(data.worlds || [], data.activeWorld);
        return true;
      }
    } catch (e) {
      console.error('[WORLDS] Erro ao limpar histórico da mesa:', e);
    }
    return false;
  },

  deleteWorld: async (worldId) => {
    try {
      const res = await fetch(`${API_URL}/api/worlds/${worldId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = await res.json();
        get().setWorlds(data.worlds || [], data.activeWorld);
        return true;
      }
    } catch (e) {
      console.error('[WORLDS] Erro ao excluir mesa:', e);
    }
    return false;
  },
}));
