import { create } from 'zustand';
import { TokenData, Scene } from '../types';

export const DEFAULT_CELL_SIZE = 60; // Grid base diminuída

export const DEFAULT_SCENES: Scene[] = [
  {
    id: 'scene-corbitt-tactical',
    name: 'The Corbitt House - Grid Tático',
    type: 'grid',
    gridSize: 5000,
    gridCell: 60,
    gridOffsetX: 0,
    gridOffsetY: 0,
    tokenSize: 24,
    showGrid: true,
    gridOpacity: 0.5,
    backgroundColor: '#0a0c0a',
    description: 'Grade tática com snap para posicionamento tático e combates',
    visibleToPlayers: true,
  },
  {
    id: 'scene-corbitt-blueprint',
    name: 'The Corbitt House - Planta Baixa',
    type: 'image',
    imageUrl: '/mapas/corbitt_house.svg',
    gridSize: 3200,
    gridCell: 60,
    gridOffsetX: 0,
    gridOffsetY: 0,
    tokenSize: 24,
    showGrid: true,
    gridOpacity: 0.25,
    backgroundColor: '#0d1310',
    description: 'Planta arquitetônica original de época da residência Corbitt (1920)',
    visibleToPlayers: false,
  },
  {
    id: 'scene-arkham-map',
    name: 'Arkham 1920 - Mapa Urbano',
    type: 'image',
    imageUrl: '/mapas/arkham_map.svg',
    gridSize: 4000,
    gridCell: 60,
    gridOffsetX: 0,
    gridOffsetY: 0,
    showGrid: false,
    gridOpacity: 0.2,
    backgroundColor: '#0c110e',
    description: 'Levantamento cartográfico do Condado de Essex e Arkham',
    visibleToPlayers: false,
  },
];

interface BoardState {
  scenes: Scene[];
  activeSceneId: string;
  tokens: Record<string, TokenData>;
  snapToGrid: boolean;

  setScenes: (scenes: Scene[]) => void;
  setActiveSceneId: (id: string) => void;
  upsertScene: (scene: Scene) => void;
  toggleSceneVisibility: (id: string, visibleToPlayers?: boolean) => void;
  updateActiveSceneGrid: (changes: Partial<Scene>) => void;
  deleteScene: (id: string) => void;
  reorderScenes: (orderedIds: string[]) => void;
  toggleSnapToGrid: () => void;
  setSnapToGrid: (snap: boolean) => void;

  setTokens: (tokens: TokenData[]) => void;
  updateTokenPosition: (id: string, x: number, y: number, investigatorId?: string, sceneId?: string) => void;
  removeToken: (id: string) => void;
  addToken: (token: TokenData) => void;
}

export const useBoardStore = create<BoardState>((set) => ({
  scenes: DEFAULT_SCENES,
  activeSceneId: 'scene-corbitt-tactical',
  snapToGrid: true,

  tokens: {
    'token-1': { id: 'token-1', investigatorId: 'inv-01', x: 450, y: 330, sceneId: 'scene-corbitt-tactical' },
    'token-2': { id: 'token-2', investigatorId: 'inv-02', x: 510, y: 330, sceneId: 'scene-corbitt-tactical' },
    'token-3': { id: 'token-3', investigatorId: 'inv-03', x: 450, y: 390, sceneId: 'scene-corbitt-tactical' },
  },

  setScenes: (scenes) => set({ scenes }),

  setActiveSceneId: (id) => set({ activeSceneId: id }),

  upsertScene: (scene) =>
    set((state) => {
      const idx = state.scenes.findIndex((s) => s.id === scene.id);
      if (idx >= 0) {
        const next = [...state.scenes];
        next[idx] = scene;
        return { scenes: next };
      }
      return { scenes: [...state.scenes, scene] };
    }),

  toggleSceneVisibility: (id, visibleToPlayers) =>
    set((state) => ({
      scenes: state.scenes.map((s) =>
        s.id === id
          ? { ...s, visibleToPlayers: visibleToPlayers !== undefined ? visibleToPlayers : !s.visibleToPlayers }
          : s
      ),
    })),

  updateActiveSceneGrid: (changes) =>
    set((state) => {
      const current = state.scenes.find((s) => s.id === state.activeSceneId);
      if (!current) return state;
      const updated: Scene = { ...current, ...changes };
      const nextScenes = state.scenes.map((s) => (s.id === updated.id ? updated : s));
      return { scenes: nextScenes };
    }),

  deleteScene: (id) =>
    set((state) => {
      const remaining = state.scenes.filter((s) => s.id !== id);
      const nextActive = state.activeSceneId === id ? (remaining[0]?.id ?? 'scene-corbitt-tactical') : state.activeSceneId;
      return { scenes: remaining, activeSceneId: nextActive };
    }),

  reorderScenes: (orderedIds) =>
    set((state) => {
      const map = new Map(state.scenes.map((s) => [s.id, s]));
      const ordered: Scene[] = [];
      for (const id of orderedIds) {
        const sc = map.get(id);
        if (sc) {
          ordered.push(sc);
          map.delete(id);
        }
      }
      for (const sc of map.values()) {
        ordered.push(sc);
      }
      return { scenes: ordered };
    }),

  toggleSnapToGrid: () => set((state) => ({ snapToGrid: !state.snapToGrid })),
  setSnapToGrid: (snap) => set({ snapToGrid: snap }),

  setTokens: (tokenList) =>
    set(() => {
      const map: Record<string, TokenData> = {};
      for (const t of tokenList) {
        map[t.id] = t;
      }
      return { tokens: map };
    }),

  updateTokenPosition: (id, x, y, investigatorId, sceneId) =>
    set((state) => {
      const existing = state.tokens[id];
      return {
        tokens: {
          ...state.tokens,
          [id]: {
            id,
            investigatorId: investigatorId ?? existing?.investigatorId ?? 'inv-01',
            x,
            y,
            sceneId: sceneId ?? existing?.sceneId ?? state.activeSceneId,
          },
        },
      };
    }),

  removeToken: (id) =>
    set((state) => {
      const copy = { ...state.tokens };
      delete copy[id];
      return { tokens: copy };
    }),

  addToken: (token) =>
    set((state) => ({
      tokens: {
        ...state.tokens,
        [token.id]: token,
      },
    })),
}));
