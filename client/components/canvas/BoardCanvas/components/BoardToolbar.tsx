import React from 'react';
import { Socket } from 'socket.io-client';
import { Scene } from '../../../../types';

interface BoardToolbarProps {
  isLeftSidebarOpen: boolean;
  activeScene: Scene | undefined;
  isKeeper: boolean;
  socket: Socket | null;
  toggleSceneVisibility: (id: string, visibleToPlayers?: boolean) => void;
  showToast: (msg: string) => void;
  currentCols: number;
  cell: number;
  handleAdjustCols: (delta: number) => void;
  handleAdjustTokenSize: (delta: number) => void;
  showGrid: boolean;
  handleToggleSceneGrid: () => void;
  snapToGrid: boolean;
  toggleSnapToGrid: () => void;
  isGridCalibrationOpen: boolean;
  setIsGridCalibrationOpen: (v: boolean) => void;
  handleResetCamera: () => void;
}

const BoardToolbar: React.FC<BoardToolbarProps> = ({
  isLeftSidebarOpen,
  activeScene,
  isKeeper,
  socket,
  toggleSceneVisibility,
  showToast,
  currentCols,
  cell,
  handleAdjustCols,
  handleAdjustTokenSize,
  showGrid,
  handleToggleSceneGrid,
  snapToGrid,
  toggleSnapToGrid,
  isGridCalibrationOpen,
  setIsGridCalibrationOpen,
  handleResetCamera,
}) => {
  if (!activeScene) return null;

  return (
    <div
      className={`absolute top-4 flex items-center gap-2 z-40 transition-all duration-300 ${
        isLeftSidebarOpen ? 'left-[290px]' : 'left-20'
      }`}
    >
      {/* Badge da Cena Ativa */}
      <div className="flex items-center gap-2 bg-[#0f1412]/90 border border-[#25362a] backdrop-blur-md px-3 py-1.5 rounded-lg shadow-xl text-xs">
        <span className="text-base">
          {activeScene.type === 'grid' ? '📐' : '🖼️'}
        </span>
        <div className="flex flex-col">
          <span className="font-semibold text-[#d0d8d2] leading-tight flex items-center gap-1.5">
            {activeScene.name}
            <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-medium ${
              activeScene.type === 'grid'
                ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/60'
                : 'bg-amber-950/70 text-amber-300 border border-amber-800/60'
            }`}>
              {activeScene.type === 'grid' ? 'GRID TÁTICO' : 'FOTO / MAPA'}
            </span>
            {isKeeper && (
              <button
                type="button"
                onClick={() => {
                  const nextVis = !activeScene.visibleToPlayers;
                  toggleSceneVisibility(activeScene.id, nextVis);
                  socket?.emit('scene:toggleVisibility', {
                    id: activeScene.id,
                    visibleToPlayers: nextVis,
                  });
                  showToast(
                    nextVis
                      ? `Cena "${activeScene.name}" LIBERADA para os investigadores!`
                      : `Cena "${activeScene.name}" OCULTADA dos investigadores!`
                  );
                }}
                title={
                  activeScene.visibleToPlayers
                    ? 'Visível aos investigadores. Clique para ocultar.'
                    : 'Oculta dos investigadores. Clique para liberar acesso.'
                }
                className={`text-[10px] px-2 py-0.5 rounded-full font-mono border flex items-center gap-1 transition-all ${
                  activeScene.visibleToPlayers
                    ? 'bg-[#1b3323] border-[#3fa35e] text-[#6ee7b7]'
                    : 'bg-red-950/70 border-red-800 text-red-300 hover:bg-[#1b3323] hover:text-[#6ee7b7]'
                }`}
              >
                <span>{activeScene.visibleToPlayers ? '👁️' : '🔒'}</span>
                <span>{activeScene.visibleToPlayers ? 'Liberada' : 'Oculta (Liberar)'}</span>
              </button>
            )}
          </span>
          <span className="text-[10px] text-[#6b7d72] truncate max-w-[180px]">
            {activeScene.description || (activeScene.type === 'grid' ? 'Posicionamento tático CoC' : 'Background de cenário')}
          </span>
        </div>
      </div>

      {/* CONTROLES RÁPIDOS DE PROPORÇÃO DA GRADE (Nº DE QUADRADOS) */}
      <div className="flex items-center bg-[#0f1412]/90 border border-[#25362a] backdrop-blur-md rounded-lg p-0.5 shadow-xl text-xs font-mono">
        <button
          type="button"
          onClick={() => handleAdjustCols(-1)}
          title="Diminuir quantidade de quadrados (aumenta o tamanho de cada célula)"
          className="w-6 h-7 flex items-center justify-center text-[#86a68f] hover:bg-[#1b2f23] hover:text-[#d0d8d2] rounded transition-colors text-sm font-bold"
        >
          -
        </button>
        <span className="px-2 text-[#a8d5b5] font-semibold text-[11px] select-none" title={`Grade dividida em ${currentCols} quadrados (${cell}px cada)`}>
          {currentCols} quadrados ({cell}px)
        </span>
        <button
          type="button"
          onClick={() => handleAdjustCols(1)}
          title="Aumentar quantidade de quadrados (diminui o tamanho de cada célula)"
          className="w-6 h-7 flex items-center justify-center text-[#86a68f] hover:bg-[#1b2f23] hover:text-[#d0d8d2] rounded transition-colors text-sm font-bold"
        >
          +
        </button>
      </div>

      {/* CONTROLES RÁPIDOS DE TAMANHO DOS TOKENS */}
      <div className="flex items-center bg-[#0f1412]/90 border border-[#25362a] backdrop-blur-md rounded-lg p-0.5 shadow-xl text-xs font-mono">
        <button
          type="button"
          onClick={() => handleAdjustTokenSize(-2)}
          title="Diminuir raio dos tokens (-2px)"
          className="w-6 h-7 flex items-center justify-center text-[#86a68f] hover:bg-[#1b2f23] hover:text-[#d0d8d2] rounded transition-colors text-sm font-bold"
        >
          -
        </button>
        <span className="px-2 text-[#a8d5b5] font-semibold text-[11px] select-none" title={`Tamanho base dos tokens: ${activeScene.tokenSize ?? 24}px raio (${((activeScene.tokenSize ?? 24) * 2)}px diâmetro)`}>
          Token {activeScene.tokenSize ?? 24}px
        </span>
        <button
          type="button"
          onClick={() => handleAdjustTokenSize(2)}
          title="Aumentar raio dos tokens (+2px)"
          className="w-6 h-7 flex items-center justify-center text-[#86a68f] hover:bg-[#1b2f23] hover:text-[#d0d8d2] rounded transition-colors text-sm font-bold"
        >
          +
        </button>
      </div>

      {/* Toggle Grid Rápido */}
      <button
        type="button"
        onClick={handleToggleSceneGrid}
        title={showGrid ? 'Ocultar Grade' : 'Exibir Grade'}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono border backdrop-blur-md transition-colors ${
          showGrid
            ? 'bg-[#1b2f23] border-[#3b7550] text-[#a8d5b5]'
            : 'bg-[#0f1412]/80 border-[#25362a] text-[#5a6b61] hover:text-[#d0d8d2]'
        }`}
      >
        <span>#</span>
        <span>Grid {showGrid ? 'ON' : 'OFF'}</span>
      </button>

      {/* Toggle Snap to Grid */}
      <button
        type="button"
        onClick={toggleSnapToGrid}
        title={snapToGrid ? 'Desativar Snap ao Grid' : 'Ativar Snap ao Grid'}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono border backdrop-blur-md transition-colors ${
          snapToGrid
            ? 'bg-[#1b2f23] border-[#3b7550] text-[#a8d5b5]'
            : 'bg-[#0f1412]/80 border-[#25362a] text-[#5a6b61] hover:text-[#d0d8d2]'
        }`}
      >
        <span>🧲</span>
        <span>Snap {snapToGrid ? 'ON' : 'OFF'}</span>
      </button>

      {/* BOTÃO DE CALIBRAÇÃO E AJUSTE FINO DA GRADE À IMAGEM */}
      <button
        type="button"
        onClick={() => setIsGridCalibrationOpen(!isGridCalibrationOpen)}
        title="Ajustar e calibrar alinhamento da grade à imagem do mapa"
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono border backdrop-blur-md transition-colors ${
          isGridCalibrationOpen
            ? 'bg-[#25362a] border-[#86a68f] text-[#d0d8d2] shadow-inner'
            : 'bg-[#0f1412]/80 border-[#25362a] text-[#86a68f] hover:text-[#d0d8d2] hover:bg-[#16201a]'
        }`}
      >
        <span>📐</span>
        <span>Ajustar Grade</span>
      </button>

      {/* Reset Camera / Centralizar */}
      <button
        type="button"
        onClick={handleResetCamera}
        title="Centralizar Mapa & Resetar Zoom"
        className="bg-[#0f1412]/80 border border-[#25362a] hover:bg-[#1a251e] text-[#5a6b61] hover:text-[#d0d8d2] px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors"
      >
        🎯
      </button>
    </div>
  );
};

export default BoardToolbar;
