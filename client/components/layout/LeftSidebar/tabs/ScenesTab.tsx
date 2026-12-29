import React from 'react';
import { useBoardStore } from '../../../../store/boardStore';
import { useJournalStore } from '../../../../store/journalStore';
import { useGameStore } from '../../../../store/gameStore';
import { JournalEntry, Scene } from '../../../../types';

interface ScenesTabProps {
  isKeeper: boolean;
  scenes: Scene[];
  visibleScenes: Scene[];
  activeSceneId: string;
  journalList: JournalEntry[];
  journalEntries: Record<string, JournalEntry>;
  draggedSceneIdx: number | null;
  setDraggedSceneIdx: (v: number | null) => void;
  setDraggedJournalId: (v: string | null) => void;
  onOpenSceneModal: () => void;
  setActiveTab: (tab: string) => void;
}

const ScenesTab: React.FC<ScenesTabProps> = ({
  isKeeper,
  scenes,
  visibleScenes,
  activeSceneId,
  journalList,
  journalEntries,
  draggedSceneIdx,
  setDraggedSceneIdx,
  setDraggedJournalId,
  onOpenSceneModal,
  setActiveTab,
}) => {
  const {
    setActiveSceneId,
    toggleSceneVisibility,
    deleteScene,
    reorderScenes,
  } = useBoardStore();
  const { moveEntryToScene, setSceneFilter } = useJournalStore();
  const socket = useGameStore((state) => state.socket);

  const handleMoveScene = (index: number, delta: number) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= scenes.length) return;
    const newScenes = [...scenes];
    const [moved] = newScenes.splice(index, 1);
    newScenes.splice(targetIndex, 0, moved);
    const orderedIds = newScenes.map((s) => s.id);
    useBoardStore.getState().reorderScenes(orderedIds);
    socket?.emit('scenes:reorder', orderedIds);
  };

  return (
    <div className="space-y-3">
      {isKeeper && (
        <button
          type="button"
          onClick={onOpenSceneModal}
          className="w-full py-2 px-3 rounded bg-[#16201a] hover:bg-[#25362a] border border-[#25362a] text-xs text-[#86a68f] hover:text-[#d0d8d2] font-medium transition-colors flex items-center justify-center gap-2"
        >
          <span>+</span> Nova Cena
        </button>
      )}

      <div className="space-y-2">
        {visibleScenes.length === 0 ? (
          <div className="text-center py-6 px-3 rounded bg-[#141816] border border-[#1d2621] text-xs text-[#6b7d72] italic space-y-1">
            <div className="text-base">🔒</div>
            <div>Nenhuma cena liberada pelo Guardião no momento.</div>
          </div>
        ) : (
          visibleScenes.map((sc, idx) => {
            const isActive = sc.id === activeSceneId;
            const sceneNpcsCount = journalList.filter(
              (e) => e.sceneId === sc.id && e.category === 'npc' && (isKeeper || e.visibleToPlayers)
            ).length;
            const sceneCluesCount = journalList.filter(
              (e) => e.sceneId === sc.id && ['item', 'clue'].includes(e.category) && (isKeeper || e.visibleToPlayers)
            ).length;

            return (
              <div
                key={sc.id}
                draggable={isKeeper}
                onDragStart={(e) => {
                  if (!isKeeper) return;
                  setDraggedSceneIdx(idx);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  if (!isKeeper) return;
                  e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!isKeeper) return;
                  // Se o Guardião soltou um NPC/Entrada do Journal sobre esta Cena, move o NPC para cá!
                  const droppedJournalId = e.dataTransfer.getData('text/journal-entry-id');
                  if (droppedJournalId && journalEntries[droppedJournalId]) {
                    moveEntryToScene(droppedJournalId, sc.id, socket);
                    setDraggedJournalId(null);
                    return;
                  }
                  if (draggedSceneIdx === null || draggedSceneIdx === idx) {
                    setDraggedSceneIdx(null);
                    return;
                  }
                  const nextScenes = [...scenes];
                  const [moved] = nextScenes.splice(draggedSceneIdx, 1);
                  nextScenes.splice(idx, 0, moved);
                  const orderedIds = nextScenes.map((s) => s.id);
                  reorderScenes(orderedIds);
                  socket?.emit('scenes:reorder', orderedIds);
                  setDraggedSceneIdx(null);
                }}
                onDragEnd={() => setDraggedSceneIdx(null)}
                onClick={() => {
                  setActiveSceneId(sc.id);
                  if (isKeeper) {
                    socket?.emit('scene:select', sc.id);
                  }
                }}
                className={`pl-3 pr-2 py-2.5 rounded-r cursor-pointer transition-all border-l-2 group relative ${
                  isActive
                    ? 'border-[#86a68f] bg-[#16201a] shadow-sm'
                    : 'border-transparent hover:border-[#2a302c] hover:bg-[#141816]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isKeeper && (
                      <span className="text-[10px] text-[#4a5b51] cursor-grab active:cursor-grabbing font-mono">
                        ⋮⋮
                      </span>
                    )}
                    <span className="text-sm">{sc.type === 'grid' ? '📐' : '🖼️'}</span>
                    <h4 className={`text-sm truncate font-medium ${isActive ? 'text-[#d0d8d2]' : 'text-[#8a9990] group-hover:text-[#d0d8d2]'}`}>
                      {sc.name}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* Botão de Permissão de Visibilidade da Cena para Investigadores (Apenas Guardião) */}
                    {isKeeper && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const nextVis = !sc.visibleToPlayers;
                          toggleSceneVisibility(sc.id, nextVis);
                          socket?.emit('scene:toggleVisibility', {
                            id: sc.id,
                            visibleToPlayers: nextVis,
                          });
                        }}
                        title={
                          sc.visibleToPlayers
                            ? 'Cena LIBERADA para os investigadores (clique para ocultar)'
                            : 'Cena OCULTA dos investigadores (clique para liberar acesso)'
                        }
                        className={`w-6 h-6 rounded flex items-center justify-center text-xs transition-all border ${
                          sc.visibleToPlayers
                            ? 'bg-[#1b3323] border-[#2b5c36] text-[#6ee7b7] hover:bg-red-950/70 hover:text-red-300'
                            : 'bg-[#1c1816] border-[#382a24] text-[#a87a68] hover:bg-[#1b3323] hover:text-[#6ee7b7]'
                        }`}
                      >
                        {sc.visibleToPlayers ? '👁️' : '🔒'}
                      </button>
                    )}

                    {/* Botões de reordenar cena para o Guardião */}
                    {isKeeper && scenes.length > 1 && (
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveScene(idx, -1);
                          }}
                          className="w-5 h-5 flex items-center justify-center rounded text-[#8a9990] hover:text-white hover:bg-[#25362a] disabled:opacity-20 disabled:hover:bg-transparent text-[10px]"
                          title="Mover cena para cima"
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          disabled={idx === scenes.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveScene(idx, 1);
                          }}
                          className="w-5 h-5 flex items-center justify-center rounded text-[#8a9990] hover:text-white hover:bg-[#25362a] disabled:opacity-20 disabled:hover:bg-transparent text-[10px]"
                          title="Mover cena para baixo"
                        >
                          ▼
                        </button>
                      </div>
                    )}

                    {isActive && (
                      <span className="text-[9px] font-mono uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 px-1.5 py-0.2 rounded font-bold">
                        Ativa
                      </span>
                    )}

                    {isKeeper && scenes.length > 1 && (
                      <button
                        type="button"
                        title="Excluir cena"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Deseja excluir a cena "${sc.name}"?`)) {
                            deleteScene(sc.id);
                            socket?.emit('scene:delete', sc.id);
                          }
                        }}
                        className="opacity-0 group-hover:opacity-100 text-[#5a6b61] hover:text-red-400 p-1 text-xs transition-opacity"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 mt-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-medium shrink-0 ${
                      sc.type === 'grid'
                        ? 'bg-[#1b2f23] text-emerald-400'
                        : 'bg-[#2b2416] text-amber-300'
                    }`}>
                      {sc.type === 'grid' ? 'GRID' : 'MAPA'}
                    </span>
                    {isKeeper && (
                      <span
                        className={`text-[9px] px-1 py-0.2 rounded font-mono shrink-0 ${
                          sc.visibleToPlayers
                            ? 'bg-[#15281c] text-[#6ee7b7]'
                            : 'bg-red-950/50 text-red-300'
                        }`}
                      >
                        {sc.visibleToPlayers ? 'Liberada' : 'Oculta'}
                      </span>
                    )}
                    {(sceneNpcsCount > 0 || sceneCluesCount > 0) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveSceneId(sc.id);
                          if (isKeeper) socket?.emit('scene:select', sc.id);
                          setSceneFilter(sc.id);
                          setActiveTab('journal');
                        }}
                        title="Ver NPCs e Pistas desta cena no Journal"
                        className="text-[9px] px-1.5 py-0.2 rounded bg-[#121a16] border border-[#25362a] text-[#86a68f] hover:text-white font-mono flex items-center gap-1 shrink-0"
                      >
                        <span>👤{sceneNpcsCount}</span>
                        <span>🔍{sceneCluesCount}</span>
                      </button>
                    )}
                  </div>
                  {sc.description && (
                    <span className="text-[10px] text-[#5a6b61] truncate">
                      {sc.description}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ScenesTab;
