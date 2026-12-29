import { create } from 'zustand';
import { Socket } from 'socket.io-client';
import { Investigator } from '../types';

const defaultInvestigators: Investigator[] = [
  {
    id: 'inv-01',
    name: 'Tíbio Murrigan',
    occupation: 'Occult Antiquarian',
    characteristics: { str: 40, dex: 60, int: 80, con: 50, app: 45, pow: 75, siz: 55, edu: 85, moveRate: 8 },
    hp: { current: 10, max: 10 },
    sanity: { current: 62, max: 75 },
    magicPoints: { current: 15, max: 15 },
    luck: 45,
  },
  {
    id: 'inv-02',
    name: 'Eleanor Price',
    occupation: 'Journalist',
    characteristics: { str: 50, dex: 70, int: 75, con: 60, app: 65, pow: 70, siz: 60, edu: 75, moveRate: 8 },
    hp: { current: 10, max: 12 },
    sanity: { current: 58, max: 70 },
    magicPoints: { current: 14, max: 14 },
    luck: 55,
  },
  {
    id: 'inv-03',
    name: 'Thomas Reed',
    occupation: 'Professor',
    characteristics: { str: 35, dex: 50, int: 85, con: 45, app: 50, pow: 60, siz: 55, edu: 90, moveRate: 7 },
    hp: { current: 8, max: 10 },
    sanity: { current: 45, max: 60 },
    magicPoints: { current: 12, max: 12 },
    luck: 40,
  },
];

interface GameState {
  socket: Socket | null;
  connected: boolean;
  investigators: Investigator[];
  setSocket: (socket: Socket) => void;
  setConnected: (status: boolean) => void;
  setInvestigators: (investigators: Investigator[]) => void;
  upsertInvestigator: (investigator: Investigator) => void;
  removeInvestigator: (id: string) => void;
  reorderInvestigators: (orderedIds: string[]) => void;
}

export const useGameStore = create<GameState>((set) => ({
  socket: null,
  connected: false,
  investigators: defaultInvestigators,
  setSocket: (socket) => set({ socket }),
  setConnected: (connected) => set({ connected }),
  setInvestigators: (investigators) => set({ investigators }),
  upsertInvestigator: (investigator) =>
    set((state) => {
      const exists = state.investigators.some((i) => i.id === investigator.id);
      return {
        investigators: exists
          ? state.investigators.map((i) => (i.id === investigator.id ? investigator : i))
          : [...state.investigators, investigator],
      };
    }),
  removeInvestigator: (id) =>
    set((state) => ({
      investigators: state.investigators.filter((i) => i.id !== id),
    })),
  reorderInvestigators: (orderedIds) =>
    set((state) => {
      const map = new Map(state.investigators.map((i) => [i.id, i]));
      const ordered: Investigator[] = [];
      for (const id of orderedIds) {
        const inv = map.get(id);
        if (inv) {
          ordered.push(inv);
          map.delete(id);
        }
      }
      for (const inv of map.values()) {
        ordered.push(inv);
      }
      return { investigators: ordered };
    }),
}));
