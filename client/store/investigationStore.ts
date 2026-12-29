import { create } from 'zustand';

export type NoteType = 'post-it' | 'image';

export interface InvestigationNote {
  id: string;
  type: NoteType;
  x: number;
  y: number;
  content: string; // Texto para post-it, ou URL local para imagem
  color?: string;  // Ex: bg-yellow-900, bg-red-900
}

interface InvestigationState {
  notes: Record<string, InvestigationNote>;
  setNotes: (notes: InvestigationNote[]) => void;
  addNote: (note: InvestigationNote) => void;
  updatePosition: (id: string, x: number, y: number) => void;
  updateContent: (id: string, content: string) => void;
  removeNote: (id: string) => void;
}

export const useInvestigationStore = create<InvestigationState>((set) => ({
  notes: {
    'note-1': {
      id: 'note-1',
      type: 'post-it',
      x: 200,
      y: 150,
      content: 'Investigar o porão da casa Corbitt. O vizinho ouviu arranhões.',
      color: '#2a302c',
    },
  },

  setNotes: (noteList) =>
    set(() => {
      const map: Record<string, InvestigationNote> = {};
      for (const n of noteList) {
        map[n.id] = n;
      }
      return { notes: map };
    }),

  addNote: (note) =>
    set((state) => ({
      notes: { ...state.notes, [note.id]: note },
    })),

  updatePosition: (id, x, y) =>
    set((state) => {
      const existing = state.notes[id];
      if (!existing) return state;
      return {
        notes: {
          ...state.notes,
          [id]: { ...existing, x, y },
        },
      };
    }),

  updateContent: (id, content) =>
    set((state) => {
      const existing = state.notes[id];
      if (!existing) return state;
      return {
        notes: {
          ...state.notes,
          [id]: { ...existing, content },
        },
      };
    }),

  removeNote: (id) =>
    set((state) => {
      const next = { ...state.notes };
      delete next[id];
      return { notes: next };
    }),
}));
