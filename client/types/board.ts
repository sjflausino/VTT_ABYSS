export type SceneType = 'grid' | 'image';

export interface Scene {
  id: string;
  name: string;
  type: SceneType; // 'grid' (tático com linhas de grade) ou 'image' (background de mapa/foto)
  imageUrl?: string; // Caminho ou URL da imagem/mapa/foto
  gridSize?: number; // Tamanho total do canvas (default 5000)
  gridCell?: number; // Tamanho da célula do grid (default: 60)
  gridOffsetX?: number; // Deslocamento horizontal da grade (offset X)
  gridOffsetY?: number; // Deslocamento vertical da grade (offset Y)
  gridCols?: number; // Quantidade desejada de quadrados/colunas
  tokenSize?: number; // Tamanho base (raio em pixels) dos tokens (default: 26)
  showGrid?: boolean; // Se o grid deve ser visível
  gridOpacity?: number; // Opacidade do grid (0.0 a 1.0)
  backgroundColor?: string;
  description?: string;
  visibleToPlayers?: boolean; // Se a cena está liberada pelo Guardião para os investigadores
}

export interface TokenData {
  id: string;
  investigatorId: string; // Referência à ficha do investigador
  x: number;
  y: number;
  sceneId?: string; // Referência à cena em que o token está
}
