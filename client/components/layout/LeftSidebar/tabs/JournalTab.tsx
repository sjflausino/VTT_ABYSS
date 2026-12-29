import React from 'react';
import { useBoardStore } from '../../../../store/boardStore';
import { useJournalStore } from '../../../../store/journalStore';
import { useGameStore } from '../../../../store/gameStore';
import { JournalEntry } from '../../../../types';

interface JournalTabProps {
  isKeeper: boolean;
  journalList: JournalEntry[];
  filteredJournal: JournalEntry[];
  sidebarSceneOnly: boolean;
  setSidebarSceneOnly: (v: boolean) => void;
  sidebarCategoryTab: 'all' | 'npc' | 'item_clue';
  setSidebarCategoryTab: (v: 'all' | 'npc' | 'item_clue') => void;
  sidebarJournalFilter: 'all' | 'visible' | 'hidden';
  setSidebarJournalFilter: (v: 'all' | 'visible' | 'hidden') => void;
  sidebarJournalSearch: string;
  setSidebarJournalSearch: (v: string) => void;
  draggedJournalId: string | null;
  setDraggedJournalId: (v: string | null) => void;
  dragOverJournalId: string | null;
  setDragOverJournalId: (v: string | null) => void;
  handleJournalDrop: (targetId: string) => void;
  setActiveTab: (tab: string) => void;
}

const JournalTab: React.FC<JournalTabProps> = ({
  isKeeper,
  journalList,
  filteredJournal,
  sidebarSceneOnly,
  setSidebarSceneOnly,
  sidebarCategoryTab,
  setSidebarCategoryTab,
  sidebarJournalFilter,
  setSidebarJournalFilter,
  sidebarJournalSearch,
  setSidebarJournalSearch,
  setDraggedJournalId,
  dragOverJournalId,
  setDragOverJournalId,
  handleJournalDrop,
  setActiveTab,
}) => {
  const { scenes, activeSceneId } = useBoardStore();
  const {
    selectedEntryId,
    setSelectedEntryId,
    toggleVisibility,
    setIsCreating,
    moveEntryToScene,
    setSceneFilter,
    setTypeFilter,
  } = useJournalStore();
  const socket = useGameStore((state) => state.socket);

  return (
    <div className="space-y-2.5 flex-1 flex flex-col">
      {/* Botões Rápidos: + NPC, + Item/Clue, + Doc (Apenas Guardião) */}
      {isKeeper && (
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => {
              setIsCreating(true, 'npc', activeSceneId);
              setActiveTab('journal');
            }}
            className="py-1.5 px-1.5 rounded bg-rose-950/60 hover:bg-rose-900/70 border border-rose-800/60 text-[10px] text-rose-200 font-semibold transition-colors flex items-center justify-center gap-1"
            title="Criar NPC vinculado à cena ativa"
          >
            <span>👤</span> +NPC
          </button>
          <button
            type="button"
            onClick={() => {
              setIsCreating(true, 'clue', activeSceneId);
              setActiveTab('journal');
            }}
            className="py-1.5 px-1.5 rounded bg-cyan-950/60 hover:bg-cyan-900/70 border border-cyan-800/60 text-[10px] text-cyan-200 font-semibold transition-colors flex items-center justify-center gap-1"
            title="Criar Item ou Pista vinculado à cena ativa"
          >
            <span>🔍</span> +Clue
          </button>
          <button
            type="button"
            onClick={() => {
              setIsCreating(true, 'handout', activeSceneId);
              setActiveTab('journal');
            }}
            className="py-1.5 px-1.5 rounded bg-[#16201a] hover:bg-[#25362a] border border-[#25362a] text-[10px] text-[#86a68f] hover:text-[#d0d8d2] font-semibold transition-colors flex items-center justify-center gap-1"
            title="Criar Handout ou Documento"
          >
            <span>📜</span> +Doc
          </button>
        </div>
      )}

      {/* Alternador de Filtro por Cena Ativa vs Todas e Categoria */}
      <div className="flex gap-1 text-[10px]">
        <button
          type="button"
          onClick={() => {
            const next = !sidebarSceneOnly;
            setSidebarSceneOnly(next);
            setSceneFilter(next ? 'active' : 'all');
          }}
          className={`px-2 py-1 rounded border transition-colors flex items-center gap-1 ${
            sidebarSceneOnly
              ? 'bg-[#1b3323] border-[#3fa35e] text-[#6ee7b7] font-semibold'
              : 'bg-[#121615] border-[#202924] text-[#8a9990]'
          }`}
          title="Filtrar apenas registros associados à cena ativa"
        >
          <span>📍</span>
          <span>{sidebarSceneOnly ? 'Cena Ativa' : 'Todas Cenas'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            const next =
              sidebarCategoryTab === 'all' ? 'npc' : sidebarCategoryTab === 'npc' ? 'item_clue' : 'all';
            setSidebarCategoryTab(next);
            setTypeFilter(next);
          }}
          className="flex-1 px-2 py-1 rounded border border-[#202924] bg-[#121615] text-[#d0d8d2] hover:border-[#3fa35e] transition-colors truncate"
        >
          {sidebarCategoryTab === 'all'
            ? '🗂️ Todos Tipos'
            : sidebarCategoryTab === 'npc'
            ? '👤 Só NPCs'
            : '🔍 Só Clues/Itens'}
        </button>
      </div>

      {/* Busca Rápida */}
      <input
        type="text"
        value={sidebarJournalSearch}
        onChange={(e) => setSidebarJournalSearch(e.target.value)}
        placeholder="Buscar NPC, pista ou arquivo..."
        className="w-full bg-[#121615] border border-[#202924] rounded p-1.5 text-xs text-[#d0d8d2] placeholder-[#4a5b51] focus:outline-none focus:border-[#86a68f]"
      />

      {/* Filtros de Visibilidade (Apenas Guardião pode filtrar por ocultos) */}
      {isKeeper && (
        <div className="flex gap-1 text-[10px]">
          <button
            type="button"
            onClick={() => setSidebarJournalFilter('all')}
            className={`flex-1 py-1 rounded text-center transition-colors ${
              sidebarJournalFilter === 'all'
                ? 'bg-[#25362a] text-[#d0d8d2] font-semibold'
                : 'bg-[#121615] text-[#5a6b61] hover:text-[#a6b1a8]'
            }`}
          >
            Todos ({journalList.length})
          </button>
          <button
            type="button"
            onClick={() => setSidebarJournalFilter('visible')}
            className={`flex-1 py-1 rounded text-center transition-colors ${
              sidebarJournalFilter === 'visible'
                ? 'bg-[#1b3323] text-[#6ee7b7] font-semibold'
                : 'bg-[#121615] text-[#5a6b61] hover:text-[#a6b1a8]'
            }`}
          >
            👁️ ({journalList.filter((e) => e.visibleToPlayers).length})
          </button>
          <button
            type="button"
            onClick={() => setSidebarJournalFilter('hidden')}
            className={`flex-1 py-1 rounded text-center transition-colors ${
              sidebarJournalFilter === 'hidden'
                ? 'bg-red-950/70 text-red-300 font-semibold'
                : 'bg-[#121615] text-[#5a6b61] hover:text-[#a6b1a8]'
            }`}
          >
            🔒 ({journalList.filter((e) => !e.visibleToPlayers).length})
          </button>
        </div>
      )}

      {/* Lista de Documentos Ordenável por Drag & Drop */}
      <div className="space-y-1.5 flex-1 overflow-y-auto custom-scrollbar pr-0.5">
        {filteredJournal.length === 0 ? (
          <div className="text-center py-6 text-xs text-[#5a6b61] italic">
            {isKeeper ? 'Nenhum registro encontrado...' : 'Nenhum documento liberado pelo Guardião ainda...'}
          </div>
        ) : (
          filteredJournal.map((entry) => {
            const isSelected = selectedEntryId === entry.id;
            const linkedScene = scenes.find((s) => s.id === entry.sceneId);
            const icon =
              entry.category === 'npc'
                ? '👤'
                : entry.category === 'item'
                ? '🗝️'
                : entry.category === 'clue'
                ? '🔍'
                : entry.category === 'letter'
                ? '✉️'
                : entry.category === 'newspaper'
                ? '📰'
                : entry.category === 'photo'
                ? '📷'
                : '📜';

            return (
              <div
                key={entry.id}
                draggable={isKeeper}
                onDragStart={(e) => {
                  setDraggedJournalId(entry.id);
                  e.dataTransfer.setData('text/plain', entry.id);
                  e.dataTransfer.setData('text/journal-entry-id', entry.id);
                }}
                onDragOver={(e) => {
                  if (!isKeeper) return;
                  e.preventDefault();
                  setDragOverJournalId(entry.id);
                }}
                onDrop={() => handleJournalDrop(entry.id)}
                onDragEnd={() => {
                  setDraggedJournalId(null);
                  setDragOverJournalId(null);
                }}
                onClick={() => {
                  setSelectedEntryId(entry.id);
                  setActiveTab('journal');
                }}
                className={`flex items-center justify-between p-2 rounded text-xs transition-all border cursor-pointer group select-none ${
                  dragOverJournalId === entry.id ? 'border-t-2 border-t-[#6ee7b7]' : ''
                } ${
                  isSelected
                    ? 'bg-[#18231c] border-[#3fa35e] text-[#d0d8d2]'
                    : 'bg-[#121615] border-[#1d2722] text-[#8a9990] hover:border-[#2f3d35] hover:text-[#d0d8d2]'
                }`}
              >
                <div className="flex-1 min-w-0 pr-2">
                  <div className="truncate font-medium flex items-center gap-1.5">
                    {isKeeper && (
                      <span
                        className="text-[10px] text-[#4a5b51] group-hover:text-[#86a68f] cursor-grab font-mono"
                        title="Arraste para reordenar"
                      >
                        ⋮⋮
                      </span>
                    )}
                    <span className="text-[11px]">{icon}</span>
                    <span className="truncate">{entry.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-[#5a6b61] truncate mt-0.5">
                    {isKeeper ? (
                      <select
                        value={entry.sceneId || ''}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          e.stopPropagation();
                          moveEntryToScene(entry.id, e.target.value, socket);
                        }}
                        title="Mover para outra Cena"
                        className="bg-[#0e1311] border border-[#223328] rounded px-1 py-0.2 text-[9px] text-[#86a68f] font-mono max-w-[130px] truncate cursor-pointer focus:outline-none"
                      >
                        <option value="">🌐 Geral</option>
                        {scenes.map((sc) => (
                          <option key={sc.id} value={sc.id}>
                            🗺️ {sc.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      linkedScene && (
                        <span className="text-[#86a68f] font-mono truncate">🗺️ {linkedScene.name}</span>
                      )
                    )}
                    {(entry.metadata?.role || entry.author) && (
                      <span className="truncate">• {entry.metadata?.role || entry.author}</span>
                    )}
                  </div>
                </div>

                {/* Botão de alternar visibilidade (Apenas Guardião) */}
                {isKeeper && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVisibility(entry.id, socket);
                    }}
                    className={`w-6 h-6 rounded flex items-center justify-center text-xs transition-all shrink-0 ${
                      entry.visibleToPlayers
                        ? 'bg-[#1b3323] text-[#6ee7b7] hover:bg-red-950/70 hover:text-red-300'
                        : 'bg-[#1c1816] text-[#73584e] hover:bg-[#1b3323] hover:text-[#6ee7b7]'
                    }`}
                    title={
                      entry.visibleToPlayers
                        ? 'Visível para os jogadores (clique para ocultar)'
                        : 'Oculto aos jogadores (clique para disponibilizar)'
                    }
                  >
                    {entry.visibleToPlayers ? '👁️' : '🔒'}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default JournalTab;
