import { create } from 'zustand';
import { Socket } from 'socket.io-client';
import { JournalEntry, JournalCategory } from '../types/journal';
import { useBoardStore } from './boardStore';

export type JournalTypeFilter = 'all' | 'npc' | 'item_clue' | 'documents';

interface JournalState {
  entries: Record<string, JournalEntry>;
  orderedIds: string[];
  selectedEntryId: string | null;
  activeFilter: 'all' | 'visible' | 'hidden';
  typeFilter: JournalTypeFilter;
  sceneFilter: string; // 'all' | 'active' | scene.id
  searchQuery: string;
  isEditing: boolean;
  isCreating: boolean;
  createPresetCategory: JournalCategory;
  createPresetSceneId: string;
  isPlayerViewMode: boolean; // Simula a visão dos jogadores (somente os arquivos disponíveis)

  // Ações
  setEntries: (entries: JournalEntry[]) => void;
  upsertEntry: (entry: JournalEntry, socket?: Socket | null) => void;
  moveEntryToScene: (id: string, targetSceneId: string, socket?: Socket | null) => void;
  deleteEntry: (id: string, socket?: Socket | null) => void;
  reorderEntries: (orderedIds: string[], socket?: Socket | null) => void;
  toggleVisibility: (id: string, socket?: Socket | null) => void;
  setSelectedEntryId: (id: string | null) => void;
  setActiveFilter: (filter: 'all' | 'visible' | 'hidden') => void;
  setTypeFilter: (filter: JournalTypeFilter) => void;
  setSceneFilter: (sceneId: string) => void;
  setSearchQuery: (query: string) => void;
  setIsEditing: (isEditing: boolean) => void;
  setIsCreating: (isCreating: boolean, presetCategory?: JournalCategory, presetSceneId?: string) => void;
  setIsPlayerViewMode: (isPlayerView: boolean) => void;

  // Handlers para eventos recebidos via Socket.io
  handleRemoteUpsert: (entry: JournalEntry) => void;
  handleRemoteDelete: (id: string) => void;
  handleRemoteReordered: (orderedIds: string[]) => void;
  handleRemoteVisibilityToggled: (data: { id: string; visibleToPlayers: boolean }) => void;
}

const sortEntryList = (list: JournalEntry[]): JournalEntry[] => {
  return [...list].sort((a, b) => {
    const orderA = a.sortOrder ?? 9999;
    const orderB = b.sortOrder ?? 9999;
    if (orderA !== orderB) return orderA - orderB;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
};

export const useJournalStore = create<JournalState>((set, get) => ({
  entries: {},
  orderedIds: [],
  selectedEntryId: null,
  activeFilter: 'all',
  typeFilter: 'all',
  sceneFilter: 'all',
  searchQuery: '',
  isEditing: false,
  isCreating: false,
  createPresetCategory: 'handout',
  createPresetSceneId: '',
  isPlayerViewMode: false,

  setEntries: (list) =>
    set(() => {
      const sorted = sortEntryList(list);
      const map: Record<string, JournalEntry> = {};
      const ids: string[] = [];
      sorted.forEach((item, idx) => {
        map[item.id] = { ...item, sortOrder: item.sortOrder ?? idx };
        ids.push(item.id);
      });
      return {
        entries: map,
        orderedIds: ids,
        selectedEntryId: get().selectedEntryId ?? (ids.length > 0 ? ids[0] : null),
      };
    }),

  upsertEntry: (entry, socket) => {
    const state = get();
    const isNew = !state.entries[entry.id];
    const sortOrder = entry.sortOrder ?? (isNew ? state.orderedIds.length : state.entries[entry.id]?.sortOrder ?? 0);
    const updated: JournalEntry = {
      ...entry,
      sortOrder,
      updatedAt: Date.now(),
    };

    const nextIds = isNew ? [...state.orderedIds, entry.id] : state.orderedIds;

    set({
      entries: { ...state.entries, [entry.id]: updated },
      orderedIds: nextIds,
      selectedEntryId: entry.id,
      isEditing: false,
      isCreating: false,
    });

    if (socket) {
      socket.emit('journal:upsert', updated);
    }

    // Se for NPC/Criatura, sincroniza otimisticamente o token no tabuleiro da cena
    if (updated.category === 'npc') {
      const boardState = useBoardStore.getState();
      const targetSceneId = updated.sceneId || boardState.activeSceneId;
      const existingToken = Object.values(boardState.tokens).find((t) => t.investigatorId === updated.id);

      if (updated.visibleToPlayers) {
        if (existingToken) {
          if (existingToken.sceneId !== targetSceneId) {
            boardState.updateTokenPosition(existingToken.id, existingToken.x, existingToken.y, updated.id, targetSceneId);
          }
        } else {
          const countInScene = Object.values(boardState.tokens).filter((t) => t.sceneId === targetSceneId).length;
          const sceneObj = boardState.scenes.find((s) => s.id === targetSceneId);
          const cell = sceneObj?.gridCell || 60;
          const col = 5 + (countInScene % 6);
          const row = 4 + Math.floor(countInScene / 6);
          boardState.addToken({
            id: `token-${updated.id}`,
            investigatorId: updated.id,
            x: col * cell + cell / 2,
            y: row * cell + cell / 2,
            sceneId: targetSceneId,
          });
        }
      } else if (existingToken) {
        boardState.removeToken(existingToken.id);
      }
    }
  },

  moveEntryToScene: (id, targetSceneId, socket) => {
    const current = get().entries[id];
    if (!current) return;
    get().upsertEntry({ ...current, sceneId: targetSceneId }, socket);
  },

  deleteEntry: (id, socket) => {
    const { entries, orderedIds, selectedEntryId } = get();
    const nextEntries = { ...entries };
    delete nextEntries[id];

    const remainingIds = orderedIds.filter((itemId) => itemId !== id);
    const nextSelected = selectedEntryId === id ? (remainingIds[0] ?? null) : selectedEntryId;

    set({
      entries: nextEntries,
      orderedIds: remainingIds,
      selectedEntryId: nextSelected,
      isEditing: false,
      isCreating: false,
    });

    if (socket) {
      socket.emit('journal:delete', id);
    }
  },

  reorderEntries: (newOrderedIds, socket) => {
    set((state) => {
      const seen = new Set<string>();
      const finalIds: string[] = [];
      for (const id of newOrderedIds) {
        if (state.entries[id] && !seen.has(id)) {
          seen.add(id);
          finalIds.push(id);
        }
      }
      for (const id of state.orderedIds) {
        if (state.entries[id] && !seen.has(id)) {
          seen.add(id);
          finalIds.push(id);
        }
      }

      const nextEntries: Record<string, JournalEntry> = { ...state.entries };
      finalIds.forEach((id, idx) => {
        if (nextEntries[id]) {
          nextEntries[id] = { ...nextEntries[id], sortOrder: idx };
        }
      });

      return {
        entries: nextEntries,
        orderedIds: finalIds,
      };
    });

    if (socket) {
      socket.emit('journal:reorder', get().orderedIds);
    }
  },

  toggleVisibility: (id, socket) => {
    const { entries } = get();
    const current = entries[id];
    if (!current) return;

    const nextVisible = !current.visibleToPlayers;
    const updated = {
      ...current,
      visibleToPlayers: nextVisible,
      updatedAt: Date.now(),
    };

    set((state) => ({
      entries: { ...state.entries, [id]: updated },
    }));

    if (socket) {
      socket.emit('journal:toggleVisibility', {
        id,
        visibleToPlayers: nextVisible,
      });
    }

    // Se for um NPC/Criatura sendo revelado ou ocultado, adiciona/remove o token imediatamente na cena
    if (current.category === 'npc') {
      const boardState = useBoardStore.getState();
      const targetSceneId = current.sceneId || boardState.activeSceneId;
      const existingToken = Object.values(boardState.tokens).find((t) => t.investigatorId === id);

      if (nextVisible) {
        if (!existingToken) {
          const countInScene = Object.values(boardState.tokens).filter((t) => t.sceneId === targetSceneId).length;
          const sceneObj = boardState.scenes.find((s) => s.id === targetSceneId);
          const cell = sceneObj?.gridCell || 60;
          const col = 5 + (countInScene % 6);
          const row = 4 + Math.floor(countInScene / 6);
          boardState.addToken({
            id: `token-${id}`,
            investigatorId: id,
            x: col * cell + cell / 2,
            y: row * cell + cell / 2,
            sceneId: targetSceneId,
          });
        }
      } else if (existingToken) {
        boardState.removeToken(existingToken.id);
      }
    }
  },

  setSelectedEntryId: (id) =>
    set({
      selectedEntryId: id,
      isEditing: false,
      isCreating: false,
    }),

  setActiveFilter: (filter) => set({ activeFilter: filter }),
  setTypeFilter: (typeFilter) => set({ typeFilter }),
  setSceneFilter: (sceneFilter) => set({ sceneFilter }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setIsEditing: (isEditing) => set({ isEditing, isCreating: false }),
  setIsCreating: (isCreating, presetCategory = 'handout', presetSceneId = '') =>
    set({
      isCreating,
      isEditing: false,
      createPresetCategory: presetCategory,
      createPresetSceneId: presetSceneId,
      selectedEntryId: isCreating ? null : get().selectedEntryId,
    }),
  setIsPlayerViewMode: (isPlayerViewMode) => set({ isPlayerViewMode }),

  handleRemoteUpsert: (entry) =>
    set((state) => {
      const exists = Boolean(state.entries[entry.id]);
      const nextEntries = { ...state.entries, [entry.id]: entry };
      const nextIds = exists ? state.orderedIds : [...state.orderedIds, entry.id];
      return {
        entries: nextEntries,
        orderedIds: nextIds,
        selectedEntryId: state.selectedEntryId ?? entry.id,
      };
    }),

  handleRemoteDelete: (id) => {
    const { entries, orderedIds, selectedEntryId } = get();
    const next = { ...entries };
    delete next[id];
    const nextIds = orderedIds.filter((itemId) => itemId !== id);
    set({
      entries: next,
      orderedIds: nextIds,
      selectedEntryId: selectedEntryId === id ? (nextIds[0] ?? null) : selectedEntryId,
    });
  },

  handleRemoteReordered: (newOrderedIds) =>
    set((state) => {
      const seen = new Set<string>();
      const finalIds: string[] = [];
      for (const id of newOrderedIds) {
        if (state.entries[id] && !seen.has(id)) {
          seen.add(id);
          finalIds.push(id);
        }
      }
      for (const id of state.orderedIds) {
        if (state.entries[id] && !seen.has(id)) {
          seen.add(id);
          finalIds.push(id);
        }
      }

      const nextEntries: Record<string, JournalEntry> = { ...state.entries };
      finalIds.forEach((id, idx) => {
        if (nextEntries[id]) {
          nextEntries[id] = { ...nextEntries[id], sortOrder: idx };
        }
      });

      return {
        entries: nextEntries,
        orderedIds: finalIds,
      };
    }),

  handleRemoteVisibilityToggled: (data) =>
    set((state) => {
      const target = state.entries[data.id];
      if (!target) return state;
      return {
        entries: {
          ...state.entries,
          [data.id]: {
            ...target,
            visibleToPlayers: data.visibleToPlayers,
            updatedAt: Date.now(),
          },
        },
      };
    }),
}));
