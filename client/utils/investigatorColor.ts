export const INVESTIGATOR_PALETTE = [
  '#eab308', // Dourado / Amarelo
  '#3b82f6', // Azul Royal
  '#ec4899', // Rosa / Carmesim
  '#10b981', // Verde Esmeralda
  '#a855f7', // Roxo Místico
  '#f97316', // Laranja / Âmbar
  '#06b6d4', // Ciano / Turquesa
  '#ef4444', // Vermelho Escarlate
];

export const getInvestigatorColor = (invId?: string, invName?: string, userColor?: string | null): string => {
  if (userColor) return userColor;
  const str = invId || invName || '';
  if (!str) return '#d4af37';
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
  }
  const idx = Math.abs(hash) % INVESTIGATOR_PALETTE.length;
  return INVESTIGATOR_PALETTE[idx];
};
