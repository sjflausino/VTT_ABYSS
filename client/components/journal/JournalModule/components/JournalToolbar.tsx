import React from 'react';
import { useJournalStore, JournalTypeFilter } from '../../../../store/journalStore';
import { JournalCategory } from '../../../../types/journal';
import { JournalEntry } from '../../../../types/journal';
import { Scene } from '../../../../types';
import JournalSceneBar from './JournalSceneBar';

interface JournalToolbarProps {
  isKeeper: boolean;
  displayTotalCount: number;
  totalCount: number;
  visibleCount: number;
  hiddenCount: number;
  entryList: JournalEntry[];
  scenes: Scene[];
  activeSceneId: string;
  effectivePlayerView: boolean;
  handleStartCreate: (presetCat?: JournalCategory) => void;
  handleDropOnSceneTab: (e: React.DragEvent, targetSceneId: string) => void;
}

const JournalToolbar: React.FC<JournalToolbarProps> = ({
  isKeeper,
  displayTotalCount,
  totalCount,
  visibleCount,
  hiddenCount,
  entryList,
  scenes,
  activeSceneId,
  effectivePlayerView,
  handleStartCreate,
  handleDropOnSceneTab,
}) => {
  const {
    isPlayerViewMode,
    setIsPlayerViewMode,
    typeFilter,
    setTypeFilter,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
  } = useJournalStore();

  return (
    <header className="bg-[#0f1412] border-b border-[#1e2723] p-4 shrink-0 flex flex-col gap-3 shadow-md pr-14 sm:pr-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">📖</span>
            <h1 className="text-lg md:text-xl font-serif text-[#d0d8d2] tracking-wider">
              DIÁRIO DE CAMPANHA: NPCs, ITENS/CLUES & HANDOUTS
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#16201a] border border-[#25362a] text-[#86a68f]">
              {displayTotalCount} {displayTotalCount === 1 ? 'registro' : 'registros'}
            </span>
          </div>
          <p className="text-xs text-[#5a6b61] mt-0.5">
            Crie NPCs, pistas e itens vinculados às cenas e arraste os cartões (⋮⋮) para reordenar
          </p>
        </div>

        {/* BOTÕES DE CRIAÇÃO RÁPIDA (NPC, ITEM/CLUE, HANDOUT) */}
        <div className="flex items-center gap-2 flex-wrap">
          {isKeeper ? (
            <>
              <button
                onClick={() => setIsPlayerViewMode(!isPlayerViewMode)}
                className={`px-2.5 py-1.5 rounded border text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  isPlayerViewMode
                    ? 'bg-amber-950/60 border-amber-800 text-amber-200'
                    : 'bg-[#16201a] border-[#25362a] text-[#86a68f] hover:text-[#d0d8d2] hover:bg-[#25362a]'
                }`}
                title={isPlayerViewMode ? 'Voltar para a visão do Guardião' : 'Simular visão dos jogadores'}
              >
                <span>{isPlayerViewMode ? '👥' : '👁️‍🗨️'}</span>
                <span className="hidden xl:inline">{isPlayerViewMode ? 'Visão Jogadores' : 'Modo Guardião'}</span>
              </button>

              <button
                onClick={() => handleStartCreate('npc')}
                className="px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900/70 border border-rose-800/70 text-xs font-semibold text-rose-200 rounded shadow transition-all flex items-center gap-1.5"
              >
                <span>👤</span>
                <span>+ Novo NPC</span>
              </button>

              <button
                onClick={() => handleStartCreate('clue')}
                className="px-3 py-1.5 bg-cyan-950/60 hover:bg-cyan-900/70 border border-cyan-800/70 text-xs font-semibold text-cyan-200 rounded shadow transition-all flex items-center gap-1.5"
              >
                <span>🔍</span>
                <span>+ Item / Clue</span>
              </button>

              <button
                onClick={() => handleStartCreate('handout')}
                className="px-3 py-1.5 bg-[#25362a] hover:bg-[#324939] border border-[#3b5443] text-xs font-semibold text-[#d0d8d2] hover:text-white rounded shadow transition-all flex items-center gap-1.5"
              >
                <span>📜</span>
                <span>+ Handout</span>
              </button>
            </>
          ) : (
            <div className="px-3 py-1 rounded bg-[#16201a] border border-[#25362a] text-xs text-[#86a68f] font-mono flex items-center gap-1.5">
              <span>👤</span>
              <span>ACERVO PÚBLICO DA INVESTIGAÇÃO</span>
            </div>
          )}
        </div>
      </div>

      {/* BARRA DE ASSOCIAÇÃO COM CENAS (Pode filtrar ou arrastar um card para uma cena!) */}
      <JournalSceneBar
        scenes={scenes}
        activeSceneId={activeSceneId}
        effectivePlayerView={effectivePlayerView}
        entryList={entryList}
        handleDropOnSceneTab={handleDropOnSceneTab}
      />

      {/* FILTROS DE CATEGORIA, VISIBILIDADE E BUSCA */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        {/* Abas de Tipo: Todos, NPCs, Itens & Pistas, Documentos */}
        <div className="flex items-center gap-1 bg-[#121615] p-1 rounded-lg border border-[#202924] text-xs flex-wrap">
          {(
            [
              { id: 'all', label: 'Todos', icon: '🗂️' },
              { id: 'npc', label: 'NPCs', icon: '👤' },
              { id: 'item_clue', label: 'Itens & Clues', icon: '🔍' },
              { id: 'documents', label: 'Handouts & Docs', icon: '📜' },
            ] as Array<{ id: JournalTypeFilter; label: string; icon: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`px-2.5 py-1 rounded transition-colors flex items-center gap-1 ${
                typeFilter === tab.id
                  ? 'bg-[#25362a] text-[#d0d8d2] font-medium'
                  : 'text-[#5a6b61] hover:text-[#a6b1a8]'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Campo de Busca */}
        <div className="relative flex-1 max-w-xs">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#5a6b61]">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar NPC, pista, local ou texto..."
            className="w-full bg-[#121615] border border-[#202924] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#d0d8d2] placeholder-[#4a5b51] focus:outline-none focus:border-[#86a68f]"
          />
        </div>

        {/* Abas de Filtro de Visibilidade (Apenas Guardião) */}
        {isKeeper && !isPlayerViewMode && (
          <div className="flex items-center gap-1 bg-[#121615] p-1 rounded-lg border border-[#202924] text-xs self-start sm:self-auto">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-2 py-1 rounded transition-colors ${
                activeFilter === 'all'
                  ? 'bg-[#25362a] text-[#d0d8d2] font-medium'
                  : 'text-[#5a6b61] hover:text-[#a6b1a8]'
              }`}
            >
              Todos ({totalCount})
            </button>
            <button
              onClick={() => setActiveFilter('visible')}
              className={`px-2 py-1 rounded transition-colors flex items-center gap-1 ${
                activeFilter === 'visible'
                  ? 'bg-[#1b3323] text-[#6ee7b7] border border-[#2b5c36]'
                  : 'text-[#5a6b61] hover:text-[#a6b1a8]'
              }`}
            >
              <span>👁️</span>
              <span>({visibleCount})</span>
            </button>
            <button
              onClick={() => setActiveFilter('hidden')}
              className={`px-2 py-1 rounded transition-colors flex items-center gap-1 ${
                activeFilter === 'hidden'
                  ? 'bg-red-950/70 text-red-300 border border-red-800'
                  : 'text-[#5a6b61] hover:text-[#a6b1a8]'
              }`}
            >
              <span>🔒</span>
              <span>({hiddenCount})</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default JournalToolbar;
