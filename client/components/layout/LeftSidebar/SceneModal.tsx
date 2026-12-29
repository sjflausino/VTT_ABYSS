import React from 'react';
import { useBoardStore } from '../../../store/boardStore';
import { useGameStore } from '../../../store/gameStore';
import { uploadImage } from '../../../utils/upload';
import { Scene } from '../../../types';
import { SceneFormState } from './hooks/useSceneForm';

interface SceneModalProps {
  form: SceneFormState;
  onClose: () => void;
}

const SceneModal: React.FC<SceneModalProps> = ({ form, onClose }) => {
  const { upsertScene, setActiveSceneId } = useBoardStore();
  const socket = useGameStore((state) => state.socket);

  const {
    sceneFormName,
    sceneFormType,
    sceneFormImageUrl,
    sceneFormDescription,
    sceneFormShowGrid,
    sceneFormVisibleToPlayers,
    setSceneFormName,
    setSceneFormType,
    setSceneFormImageUrl,
    setSceneFormDescription,
    setSceneFormShowGrid,
    setSceneFormVisibleToPlayers,
  } = form;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div
        className="w-full max-w-lg bg-[#0e1311] border border-[#25362a] rounded-xl shadow-2xl p-5 flex flex-col gap-4 text-[#d0d8d2]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-[#1f2c23] pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🗺️</span>
            <div>
              <h3 className="font-serif text-base font-bold text-[#e0e8e2] tracking-wide">
                Nova Cena de Investigação
              </h3>
              <p className="text-[11px] text-[#6b7d72]">
                Configure o tabuleiro: Grid tático ou background com imagem de mapa/foto
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#6b7d72] hover:text-[#d0d8d2] text-xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Formulário */}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!sceneFormName.trim()) return;

            let finalImageUrl = sceneFormImageUrl.trim() || undefined;
            if (finalImageUrl && finalImageUrl.startsWith('data:')) {
              finalImageUrl = await uploadImage(finalImageUrl);
            }

            const newScene: Scene = {
              id: `scene-${Date.now().toString(36)}`,
              name: sceneFormName.trim(),
              type: sceneFormType,
              imageUrl: finalImageUrl,
              gridSize: sceneFormType === 'grid' ? 5000 : 3500,
              gridCell: 60,
              gridOffsetX: 0,
              gridOffsetY: 0,
              showGrid: sceneFormType === 'grid' ? true : sceneFormShowGrid,
              gridOpacity: sceneFormType === 'grid' ? 0.5 : 0.25,
              backgroundColor: sceneFormType === 'grid' ? '#0a0c0a' : '#0d1310',
              description: sceneFormDescription.trim() || undefined,
              visibleToPlayers: sceneFormVisibleToPlayers,
            };

            upsertScene(newScene);
            setActiveSceneId(newScene.id);
            socket?.emit('scene:upsert', newScene);
            socket?.emit('scene:select', newScene.id);

            onClose();
          }}
          className="space-y-4 text-xs"
        >
          {/* Nome da Cena */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#6b7d72] font-mono mb-1">
              Nome da Cena *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Mansão Corbitt - Térreo, Docas de Boston..."
              value={sceneFormName}
              onChange={(e) => setSceneFormName(e.target.value)}
              className="w-full bg-[#141b17] border border-[#223326] rounded px-3 py-2 text-sm text-[#d0d8d2] focus:outline-none focus:border-[#4d7356]"
            />
          </div>

          {/* SELEÇÃO DO TIPO DE CENA */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#6b7d72] font-mono mb-2">
              Tipo de Cena *
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* Opção 1: Grid Tático */}
              <div
                onClick={() => setSceneFormType('grid')}
                className={`p-3 rounded-lg border cursor-pointer transition-all flex flex-col gap-1.5 ${
                  sceneFormType === 'grid'
                    ? 'bg-[#18261e] border-[#4ea36e] shadow-md'
                    : 'bg-[#121815] border-[#1d2721] hover:border-[#2f4034]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">📐</span>
                  <span className="font-semibold text-emerald-300">Grid Tático</span>
                </div>
                <p className="text-[11px] text-[#788a7f] leading-snug">
                  Grade tática CoC com alinhamento snap-to-grid, ideal para combates e exploração cômodo a cômodo.
                </p>
              </div>

              {/* Opção 2: Background de Mapa / Foto */}
              <div
                onClick={() => setSceneFormType('image')}
                className={`p-3 rounded-lg border cursor-pointer transition-all flex flex-col gap-1.5 ${
                  sceneFormType === 'image'
                    ? 'bg-[#292215] border-[#d4a359] shadow-md'
                    : 'bg-[#121815] border-[#1d2721] hover:border-[#2f4034]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">🖼️</span>
                  <span className="font-semibold text-amber-300">Mapa / Foto</span>
                </div>
                <p className="text-[11px] text-[#8a8070] leading-snug">
                  Background com imagem de mapa, foto de cena de crime ou planta baixa imersiva.
                </p>
              </div>
            </div>
          </div>

          {/* CONFIGURAÇÃO DE IMAGEM / MAPA PARA O GRID */}
          <div className="bg-[#121815] border border-[#25362a] p-3 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-[#a8b8ad] font-mono">
                Imagem de Fundo / Mapa (Opcional)
              </span>
              {sceneFormImageUrl && (
                <button
                  type="button"
                  onClick={() => setSceneFormImageUrl('')}
                  className="text-[10px] text-red-400 hover:underline"
                >
                  Limpar imagem
                </button>
              )}
            </div>

            {/* Presets Rápidos */}
            <div>
              <span className="text-[10px] text-[#6b7d72] block mb-1.5 font-mono">Mapas de Época Pré-carregados:</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSceneFormImageUrl('/mapas/corbitt_house.svg');
                    if (!sceneFormName) setSceneFormName('The Corbitt House - Planta');
                  }}
                  className="px-2.5 py-1.5 rounded bg-[#18231c] hover:bg-[#25362b] border border-[#3b5242] text-[11px] text-[#a8d5b5] transition-colors"
                >
                  🏛️ Planta Casa Corbitt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSceneFormImageUrl('/mapas/arkham_map.svg');
                    if (!sceneFormName) setSceneFormName('Cidade de Arkham 1920');
                  }}
                  className="px-2.5 py-1.5 rounded bg-[#18231c] hover:bg-[#25362b] border border-[#3b5242] text-[11px] text-[#a8d5b5] transition-colors"
                >
                  🗺️ Mapa Arkham 1920
                </button>
              </div>
            </div>

            {/* Upload do computador ou URL */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-[#6b7d72] block mb-1 font-mono">Arquivo local:</span>
                <input
                  type="file"
                  accept="image/*,.svg"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const url = await uploadImage(file);
                      setSceneFormImageUrl(url);
                    } catch (err) {
                      console.error('[SCENE UPLOAD] Erro:', err);
                    }
                  }}
                  className="w-full text-[10px] text-[#6b7d72] file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:bg-[#1f2b23] file:text-[#a8d5b5] hover:file:bg-[#2d3d32] cursor-pointer"
                />
              </div>
              <div>
                <span className="text-[10px] text-[#6b7d72] block mb-1 font-mono">Ou URL da imagem:</span>
                <input
                  type="text"
                  placeholder="https://... ou caminho local"
                  value={sceneFormImageUrl}
                  onChange={(e) => setSceneFormImageUrl(e.target.value)}
                  className="w-full bg-[#141b17] border border-[#223326] rounded px-2 py-1 text-xs text-[#d0d8d2] focus:outline-none focus:border-[#4d7356]"
                />
              </div>
            </div>

            {/* Preview da Imagem */}
            {sceneFormImageUrl && (
              <div className="relative rounded overflow-hidden border border-[#2c3d31] max-h-32 bg-black/40 flex items-center justify-center">
                <img
                  src={sceneFormImageUrl}
                  alt="Preview da Cena"
                  className="max-h-32 object-contain"
                />
              </div>
            )}

            {/* Opção de Grade sobreposta na foto */}
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={sceneFormShowGrid}
                onChange={(e) => setSceneFormShowGrid(e.target.checked)}
                className="rounded bg-[#141b17] border-[#223326] text-emerald-600 focus:ring-0"
              />
              <span className="text-[11px] text-[#a6b1a8]">
                Desenhar linhas de grade sobre a imagem
              </span>
            </label>
          </div>

          {/* Descrição Opcional */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#6b7d72] font-mono mb-1">
              Anotações / Descrição (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ex: Térreo da residência onde Walter Corbitt viveu..."
              value={sceneFormDescription}
              onChange={(e) => setSceneFormDescription(e.target.value)}
              className="w-full bg-[#141b17] border border-[#223326] rounded px-3 py-1.5 text-xs text-[#d0d8d2] focus:outline-none focus:border-[#4d7356]"
            />
          </div>

          {/* Permissão de Visibilidade Inicial para os Investigadores */}
          <div className="p-3 rounded-lg bg-[#121815] border border-[#25362a] flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-[#d0d8d2]">Permissão dos Investigadores</div>
              <div className="text-[10px] text-[#6b7d72]">
                {sceneFormVisibleToPlayers
                  ? 'Esta cena aparecerá imediatamente para os jogadores.'
                  : 'Oculta por padrão até o Guardião liberar com o botão 👁️.'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSceneFormVisibleToPlayers(!sceneFormVisibleToPlayers)}
              className={`px-3 py-1 rounded-full border text-xs font-medium flex items-center gap-1.5 transition-all ${
                sceneFormVisibleToPlayers
                  ? 'bg-[#1b3323] border-[#3fa35e] text-[#6ee7b7]'
                  : 'bg-[#1f1a18] border-[#382a24] text-[#a87a68]'
              }`}
            >
              <span>{sceneFormVisibleToPlayers ? '👁️' : '🔒'}</span>
              <span>{sceneFormVisibleToPlayers ? 'Liberada' : 'Oculta'}</span>
            </button>
          </div>

          {/* Botões do Rodapé */}
          <div className="flex justify-end gap-2 pt-2 border-t border-[#1f2c23]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-transparent hover:bg-[#16201a] text-[#8a9990] text-xs transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#1e3325] hover:bg-[#284733] border border-[#3fa35e] text-[#d0d8d2] font-medium text-xs transition-colors shadow-lg flex items-center gap-2"
            >
              <span>Criar Cena</span>
              <span>→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SceneModal;
