export type JournalCategory =
  | 'npc'
  | 'item'
  | 'clue'
  | 'handout'
  | 'letter'
  | 'newspaper'
  | 'photo'
  | 'book'
  | 'report';

export interface JournalEntryMetadata {
  // Campos para NPC
  role?: string;
  hp?: number;
  hpMax?: number;
  sanityLoss?: string;
  combatStats?: string;
  skills?: string;
  attitude?: 'friendly' | 'neutral' | 'hostile' | 'unknown';
  // Campos para Item / Clue
  itemType?: 'clue' | 'artifact' | 'weapon' | 'key_item' | 'document';
  foundLocation?: string;
  mechanicalEffect?: string;
}

export interface JournalEntry {
  id: string;
  sceneId?: string; // ID da cena associada (ou vazio para Global)
  title: string;
  category: JournalCategory;
  content: string;
  imageUrl?: string;
  fileName?: string;
  fileType?: string;
  visibleToPlayers: boolean; // false por padrão (oculto dos jogadores)
  date?: string; // Data no universo do jogo, ex: "14 de Outubro de 1925"
  author?: string; // Ex: "Walter Corbitt", "Boston Globe", ou Ocupação/Local
  metadata?: JournalEntryMetadata;
  sortOrder?: number;
  createdAt: number;
  updatedAt: number;
}
