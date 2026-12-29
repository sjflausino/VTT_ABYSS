import { useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { Scene } from '../../../../types';

const DEFAULT_CELL = 60; // Grid base diminuída

interface UseGridCalibrationParams {
  activeScene: Scene | undefined;
  upsertScene: (scene: Scene) => void;
  socket: Socket | null;
  showToast: (msg: string) => void;
}

export function useGridCalibration({ activeScene, upsertScene, socket, showToast }: UseGridCalibrationParams) {
  const cell = activeScene?.gridCell ?? DEFAULT_CELL;
  const offsetX = activeScene?.gridOffsetX ?? 0;
  const offsetY = activeScene?.gridOffsetY ?? 0;
  const showGrid = activeScene?.showGrid ?? (activeScene?.type === 'grid');
  const gridOpacity = activeScene?.gridOpacity ?? (activeScene?.type === 'grid' ? 0.5 : 0.25);

  // Estado do Painel de Calibração e Ajuste de Grade
  const [isGridCalibrationOpen, setIsGridCalibrationOpen] = useState(false);

  // Dimensões naturais da imagem do mapa (para a grade nunca ultrapassar a imagem)
  const [mapDimensions, setMapDimensions] = useState<{ width: number; height: number } | null>(null);

  // Carrega as dimensões reais da imagem do mapa
  useEffect(() => {
    if (!activeScene?.imageUrl) {
      setMapDimensions(null);
      return;
    }

    const img = new Image();
    img.onload = () => {
      setMapDimensions({
        width: img.naturalWidth || 2000,
        height: img.naturalHeight || 1500,
      });
    };
    img.onerror = () => {
      setMapDimensions({ width: 2400, height: 1800 });
    };
    img.src = activeScene.imageUrl;
  }, [activeScene?.imageUrl]);

  // Limites exatos do tabuleiro: se tiver imagem upada, a grade fica restrita a ela
  const boundWidth = mapDimensions ? mapDimensions.width : (activeScene?.gridSize || 3000);
  const boundHeight = mapDimensions ? mapDimensions.height : (activeScene?.gridSize || 3000);

  // Quantidade calculada de colunas/quadrados na largura do mapa
  const currentCols = Math.max(5, Math.round(boundWidth / cell));

  // Alterna o grid na cena atual
  const handleToggleSceneGrid = () => {
    if (!activeScene) return;
    const updated = { ...activeScene, showGrid: !showGrid };
    upsertScene(updated);
    socket?.emit('scene:upsert', updated);
    showToast(`Grade da cena: ${!showGrid ? 'Ativada' : 'Ocultada'}`);
  };

  // Ajuste rápido da quantidade de quadrados da grade (+/- colunas)
  const handleAdjustCols = (delta: number) => {
    if (!activeScene) return;
    const newCols = Math.max(5, Math.min(100, currentCols + delta));
    const newCell = Math.max(15, Math.round(boundWidth / newCols));
    const updated = { ...activeScene, gridCell: newCell, gridCols: newCols };
    upsertScene(updated);
    socket?.emit('scene:upsert', updated);
    showToast(`Grade: ${newCols} quadrados (${newCell}px)`);
  };

  // Ajuste rápido de tamanho do token (+/- pixels de raio)
  const handleAdjustTokenSize = (delta: number) => {
    if (!activeScene) return;
    const currentSize = activeScene.tokenSize ?? 24;
    const newSize = Math.max(8, Math.min(100, currentSize + delta));
    const updated = { ...activeScene, tokenSize: newSize };
    upsertScene(updated);
    socket?.emit('scene:upsert', updated);
    showToast(`Tamanho do token: ${newSize}px (raio)`);
  };

  // Atualização direta das propriedades de grade da cena
  const handleUpdateGridProps = (changes: Partial<Scene>) => {
    if (!activeScene) return;
    const updated = { ...activeScene, ...changes };
    upsertScene(updated);
    socket?.emit('scene:upsert', updated);
  };

  return {
    cell,
    offsetX,
    offsetY,
    showGrid,
    gridOpacity,
    isGridCalibrationOpen,
    setIsGridCalibrationOpen,
    mapDimensions,
    boundWidth,
    boundHeight,
    currentCols,
    handleToggleSceneGrid,
    handleAdjustCols,
    handleAdjustTokenSize,
    handleUpdateGridProps,
  };
}
