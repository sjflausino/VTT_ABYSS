import { JournalCategory } from '../../../types/journal';

export const CATEGORY_MAP: Record<JournalCategory, { label: string; icon: string; color: string }> = {
  npc: { label: 'NPC / Personagem', icon: '👤', color: 'text-rose-300 border-rose-800/60 bg-rose-950/35' },
  item: { label: 'Item / Objeto', icon: '🗝️', color: 'text-teal-300 border-teal-800/60 bg-teal-950/35' },
  clue: { label: 'Pista / Evidência', icon: '🔍', color: 'text-cyan-300 border-cyan-800/60 bg-cyan-950/30' },
  handout: { label: 'Documento / Handout', icon: '📜', color: 'text-amber-300 border-amber-800/60 bg-amber-950/30' },
  letter: { label: 'Carta / Correspondência', icon: '✉️', color: 'text-emerald-300 border-emerald-800/60 bg-emerald-950/30' },
  newspaper: { label: 'Artigo de Jornal', icon: '📰', color: 'text-stone-300 border-stone-700/60 bg-stone-900/40' },
  photo: { label: 'Fotografia / Imagem', icon: '📷', color: 'text-indigo-300 border-indigo-800/60 bg-indigo-950/30' },
  book: { label: 'Livro / Tomo Oculto', icon: '📖', color: 'text-purple-300 border-purple-800/60 bg-purple-950/30' },
  report: { label: 'Relatório Oficial', icon: '📋', color: 'text-blue-300 border-blue-800/60 bg-blue-950/30' },
};

export const ATTITUDE_BADGES: Record<string, { label: string; cls: string }> = {
  friendly: { label: 'Aliado / Amigável', cls: 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60' },
  neutral: { label: 'Neutro / Cauteloso', cls: 'bg-amber-950/70 text-amber-300 border-amber-700/60' },
  hostile: { label: 'Hostil / Inimigo', cls: 'bg-red-950/70 text-red-300 border-red-700/60' },
  unknown: { label: 'Motivação Desconhecida', cls: 'bg-purple-950/70 text-purple-300 border-purple-700/60' },
};

export const ITEM_TYPE_LABELS: Record<string, string> = {
  clue: '🔍 Pista Investigativa',
  artifact: '🏺 Artefato / Relíquia Oculta',
  weapon: '🗡️ Arma / Equipamento',
  key_item: '🗝️ Item-Chave de Cena',
  document: '📜 Documento Físico',
};
