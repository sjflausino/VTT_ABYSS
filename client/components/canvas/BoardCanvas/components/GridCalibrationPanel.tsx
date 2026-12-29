import React from 'react';
import { Scene } from '../../../../types';
import { uploadImage } from '../../../../utils/upload';

interface GridCalibrationPanelProps {
  isLeftSidebarOpen: boolean;
  activeScene: Scene | undefined;
  mapDimensions: { width: number; height: number } | null;
  currentCols: number;
  cell: number;
  boundWidth: number;
  offsetX: number;
  offsetY: number;
  gridOpacity: number;
  handleUpdateGridProps: (changes: Partial<Scene>) => void;
  showToast: (msg: string) => void;
  onClose: () => void;
}

const GridCalibrationPanel: React.FC<GridCalibrationPanelProps> = ({
  isLeftSidebarOpen,
  activeScene,
  mapDimensions,
  currentCols,
  cell,
  boundWidth,
  offsetX,
  offsetY,
  gridOpacity,
  handleUpdateGridProps,
  showToast,
  onClose,
}) => {
  if (!activeScene) return null;

  return (
    <div
      className={`absolute top-16 z-50 w-80 bg-[#0e1411]/95 border border-[#2d4033] rounded-xl p-4 shadow-2xl backdrop-blur-lg flex flex-col gap-3.5 text-xs text-[#d0d8d2] transition-all ${
        isLeftSidebarOpen ? 'left-[290px]' : 'left-20'
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#1f2d24] pb-2">
        <div className="flex items-center gap-2">
          <span className="text-base">📐</span>
          <span className="font-semibold text-emerald-400 font-mono tracking-wide">
            Calibrar Grade à Imagem
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-[#5a6b61] hover:text-[#d0d8d2] text-base leading-none"
        >
          ×
        </button>
      </div>

      {/* 1. Imagem de Fundo da Grade */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[10px] uppercase font-mono tracking-wider text-[#6b7d72]">
            Imagem do Mapa / Grid:
          </label>
          {activeScene.imageUrl && (
            <button
              type="button"
              onClick={() => handleUpdateGridProps({ imageUrl: undefined })}
              className="text-[10px] text-red-400 hover:underline"
            >
              Remover
            </button>
          )}
        </div>

        <div className="flex gap-1.5">
          <input
            type="text"
            placeholder="URL ou caminho da imagem..."
            value={activeScene.imageUrl || ''}
            onChange={(e) => handleUpdateGridProps({ imageUrl: e.target.value.trim() || undefined })}
            className="flex-1 bg-[#141b17] border border-[#223326] rounded px-2 py-1 text-[11px] text-[#d0d8d2] focus:outline-none focus:border-[#4d7356]"
          />
          <label
            title="Carregar imagem do seu computador"
            className="px-2 py-1 rounded bg-[#1b2f23] hover:bg-[#254632] border border-[#3b7550] text-[#a8d5b5] text-[10px] font-mono cursor-pointer flex items-center justify-center shrink-0"
          >
            Upload
            <input
              type="file"
              accept="image/*,.svg"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const url = await uploadImage(file);
                  handleUpdateGridProps({ imageUrl: url });
                  showToast('Imagem de mapa carregada e salva com sucesso!');
                } catch (err) {
                  console.error('[MAP UPLOAD] Erro:', err);
                }
              }}
            />
          </label>
        </div>

        {mapDimensions && (
          <div className="flex items-center justify-between text-[10px] text-[#86a68f] font-mono bg-[#141b17] border border-[#223326] px-2 py-1 rounded">
            <span>Dimensões: {mapDimensions.width} × {mapDimensions.height}px</span>
            <span className="text-[#5a6b61]">Grid delimitado à imagem</span>
          </div>
        )}
      </div>

      {/* 2. Quantidade de Quadrados (Largura / Colunas) */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-[10px] font-mono">
          <span className="text-[#6b7d72]">Quantidade de Quadrados:</span>
          <span className="text-[#a8d5b5] font-bold">{currentCols} colunas ({cell}px)</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="5"
            max="80"
            step="1"
            value={currentCols}
            onChange={(e) => {
              const cols = Number(e.target.value);
              const newCell = Math.max(15, Math.round(boundWidth / cols));
              handleUpdateGridProps({ gridCols: cols, gridCell: newCell });
            }}
            className="flex-1 accent-[#4ea36e] cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-1 text-[10px] font-mono">
          <span className="text-[#5a6b61]">Atalhos:</span>
          {[15, 25, 35, 45, 60].map((presetCols) => (
            <button
              key={presetCols}
              type="button"
              onClick={() => {
                const newCell = Math.max(15, Math.round(boundWidth / presetCols));
                handleUpdateGridProps({ gridCols: presetCols, gridCell: newCell });
              }}
              className={`px-1.5 py-0.5 rounded border transition-colors ${
                currentCols === presetCols
                  ? 'bg-[#1e3325] border-[#3fa35e] text-[#a8d5b5]'
                  : 'bg-[#141b17] border-[#223326] text-[#6b7d72] hover:text-[#d0d8d2]'
              }`}
              title={`${presetCols} colunas (~${Math.round(boundWidth / presetCols)}px por célula)`}
            >
              {presetCols}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Tamanho Base dos Tokens (Pixels Independentes) */}
      <div className="space-y-1.5 pt-1 border-t border-[#1a251e]">
        <div className="flex justify-between items-center text-[10px] font-mono">
          <span className="text-[#6b7d72]">Tamanho dos Tokens:</span>
          <span className="text-[#a8d5b5] font-bold">{activeScene.tokenSize ?? 24}px raio (diâmetro {(activeScene.tokenSize ?? 24) * 2}px)</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="8"
            max="100"
            step="1"
            value={activeScene.tokenSize ?? 24}
            onChange={(e) => handleUpdateGridProps({ tokenSize: Number(e.target.value) })}
            className="flex-1 accent-[#4ea36e] cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-1 text-[10px] font-mono">
          <span className="text-[#5a6b61]">Atalhos:</span>
          {[12, 18, 24, 32, 44].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => handleUpdateGridProps({ tokenSize: size })}
              className={`px-1.5 py-0.5 rounded border transition-colors ${
                (activeScene.tokenSize ?? 24) === size
                  ? 'bg-[#1e3325] border-[#3fa35e] text-[#a8d5b5]'
                  : 'bg-[#141b17] border-[#223326] text-[#6b7d72] hover:text-[#d0d8d2]'
              }`}
              title={`Raio ${size}px (diâmetro ${size * 2}px)`}
            >
              {size}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const autoSize = Math.max(8, Math.min(100, Math.round(cell * 0.4)));
              handleUpdateGridProps({ tokenSize: autoSize });
              showToast(`Token ajustado proporcional à grade: ${autoSize}px`);
            }}
            className="px-1.5 py-0.5 rounded border border-[#2d4736] bg-[#16291e] text-[#7ee7a6] hover:bg-[#1f3d2b] transition-colors"
            title="Ajusta automaticamente para 80% do tamanho do quadrado atual"
          >
            Auto
          </button>
        </div>
      </div>

      {/* 3. Alinhamento Horizontal (Offset X) */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-[10px] font-mono">
          <span className="text-[#6b7d72]">Alinhamento Horizontal (Offset X):</span>
          <span className="text-[#a8d5b5] font-bold">{offsetX}px</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleUpdateGridProps({ gridOffsetX: offsetX - 2 })}
            className="px-2 py-0.5 rounded bg-[#141b17] border border-[#223326] text-[#86a68f] hover:bg-[#1e2a22]"
            title="Mover grade 2px para a esquerda"
          >
            ◀
          </button>
          <input
            type="range"
            min="-60"
            max="60"
            step="1"
            value={offsetX}
            onChange={(e) => handleUpdateGridProps({ gridOffsetX: Number(e.target.value) })}
            className="flex-1 accent-[#4ea36e] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => handleUpdateGridProps({ gridOffsetX: offsetX + 2 })}
            className="px-2 py-0.5 rounded bg-[#141b17] border border-[#223326] text-[#86a68f] hover:bg-[#1e2a22]"
            title="Mover grade 2px para a direita"
          >
            ▶
          </button>
        </div>
      </div>

      {/* 4. Alinhamento Vertical (Offset Y) */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-[10px] font-mono">
          <span className="text-[#6b7d72]">Alinhamento Vertical (Offset Y):</span>
          <span className="text-[#a8d5b5] font-bold">{offsetY}px</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleUpdateGridProps({ gridOffsetY: offsetY - 2 })}
            className="px-2 py-0.5 rounded bg-[#141b17] border border-[#223326] text-[#86a68f] hover:bg-[#1e2a22]"
            title="Mover grade 2px para cima"
          >
            ▲
          </button>
          <input
            type="range"
            min="-60"
            max="60"
            step="1"
            value={offsetY}
            onChange={(e) => handleUpdateGridProps({ gridOffsetY: Number(e.target.value) })}
            className="flex-1 accent-[#4ea36e] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => handleUpdateGridProps({ gridOffsetY: offsetY + 2 })}
            className="px-2 py-0.5 rounded bg-[#141b17] border border-[#223326] text-[#86a68f] hover:bg-[#1e2a22]"
            title="Mover grade 2px para baixo"
          >
            ▼
          </button>
        </div>
      </div>

      {/* 5. Opacidade da Grade */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-[10px] font-mono">
          <span className="text-[#6b7d72]">Opacidade das Linhas:</span>
          <span className="text-[#a8d5b5] font-bold">{Math.round(gridOpacity * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.05"
          max="0.95"
          step="0.05"
          value={gridOpacity}
          onChange={(e) => handleUpdateGridProps({ gridOpacity: Number(e.target.value) })}
          className="w-full accent-[#4ea36e] cursor-pointer"
        />
      </div>

      {/* Ações do Rodapé da Calibração */}
      <div className="flex justify-between items-center pt-2 border-t border-[#1f2d24]">
        <button
          type="button"
          onClick={() => handleUpdateGridProps({ gridOffsetX: 0, gridOffsetY: 0, gridCell: 60, gridOpacity: 0.5 })}
          className="text-[10px] text-[#6b7d72] hover:text-[#d0d8d2] underline"
        >
          Resetar Padrão
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            showToast('Calibração da grade salva!');
          }}
          className="px-3 py-1 rounded bg-[#1e3325] hover:bg-[#284733] border border-[#3fa35e] text-[#d0d8d2] text-[11px] font-medium transition-colors"
        >
          Pronto
        </button>
      </div>
    </div>
  );
};

export default GridCalibrationPanel;
