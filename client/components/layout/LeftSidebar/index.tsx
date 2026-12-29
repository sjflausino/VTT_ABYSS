import React, { useState } from 'react';
import { useGameStore } from '../../../store/gameStore';
import { useInvestigationStore } from '../../../store/investigationStore';
import { useJournalStore } from '../../../store/journalStore';
import { useBoardStore } from '../../../store/boardStore';
import { useIsKeeper } from '../../../hooks/useIsKeeper';
import { LeftSidebarProps } from './types';
import { useSidebarFilters } from './hooks/useSidebarFilters';
import { useSidebarDrag } from './hooks/useSidebarDrag';
import { useSceneForm } from './hooks/useSceneForm';
import ScenesTab from './tabs/ScenesTab';
import InvestigatorsTab from './tabs/InvestigatorsTab';
import ItemsTab from './tabs/ItemsTab';
import JournalTab from './tabs/JournalTab';
import SceneModal from './SceneModal';

const LeftSidebar: React.FC<LeftSidebarProps> = ({
  onOpenSheet,
  onCreateInvestigator,
  activeTab,
  setActiveTab,
}) => {
  const investigators = useGameStore((state) => state.investigators);
  const socket = useGameStore((state) => state.socket);
  const notes = useInvestigationStore((state) => state.notes);
  const { entries: journalEntries, orderedIds: journalOrderedIds, reorderEntries } = useJournalStore();
  const { scenes, activeSceneId } = useBoardStore();

  const isKeeper = useIsKeeper();

  const [sidebarJournalSearch, setSidebarJournalSearch] = useState('');
  const [sidebarJournalFilter, setSidebarJournalFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [sidebarSceneOnly, setSidebarSceneOnly] = useState<boolean>(false);
  const [sidebarCategoryTab, setSidebarCategoryTab] = useState<'all' | 'npc' | 'item_clue'>('all');

  const sceneForm = useSceneForm();

  const noteList = Object.values(notes);

  const { journalList, filteredJournal, visibleJournalCount } = useSidebarFilters({
    isKeeper,
    journalEntries,
    journalOrderedIds,
    activeSceneId,
    sidebarSceneOnly,
    sidebarCategoryTab,
    sidebarJournalFilter,
    sidebarJournalSearch,
  });

  const {
    draggedSceneIdx,
    setDraggedSceneIdx,
    draggedJournalId,
    setDraggedJournalId,
    dragOverJournalId,
    setDragOverJournalId,
    handleJournalDrop,
  } = useSidebarDrag({ isKeeper, journalList, socket, reorderEntries });

  // Investigadores só enxergam as scenes que o Guardião liberou (visibleToPlayers === true)
  const visibleScenes = isKeeper ? scenes : scenes.filter((s) => Boolean(s.visibleToPlayers));

  const menuItems: Array<{ id: typeof activeTab; icon: string; label: string; count: string }> = [
    { id: 'scenes', icon: '🗺️', label: 'Scenes', count: String(visibleScenes.length).padStart(2, '0') },
    {
      id: 'investigators',
      icon: '👥',
      label: 'Investigators',
      count: String(investigators.length).padStart(2, '0'),
    },
    {
      id: 'journal',
      icon: '📖',
      label: 'Journal',
      count: String(visibleJournalCount).padStart(2, '0'),
    },
    {
      id: 'items',
      icon: '🔍',
      label: 'Items & clues',
      count: String(noteList.length).padStart(2, '0'),
    },
  ];

  // Busca o objeto da aba ativa para pegar o nome dinamicamente
  const activeMenu = menuItems.find((item) => item.id === activeTab);

  return (
    <aside className="w-64 bg-[#121615] border-r border-[#1a201e] flex flex-col shrink-0 z-10">
      {/* Menu Principal de Navegação (Metade Superior) */}
      <nav className="p-4 space-y-1 border-b border-[#1a201e]">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm transition-colors ${
                isActive
                  ? 'bg-[#1a201e] text-[#d0d8d2]'
                  : 'text-[#8a9990] hover:bg-[#161a18] hover:text-[#a6b1a8]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="opacity-70">{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.count && <span className="text-[10px] text-[#4a5b51] font-mono">{item.count}</span>}
            </button>
          );
        })}
      </nav>

      {/* Conteúdo Dinâmico (Metade Inferior) */}
      <div className="p-4 flex-1 overflow-y-auto custom-scrollbar flex flex-col">
        {/* Cabeçalho Dinâmico Unificado */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <h3 className="text-[10px] uppercase tracking-widest text-[#5a6b61]">{activeMenu?.label}</h3>
          <button
            type="button"
            title={
              activeTab === 'investigators'
                ? 'Criar Novo Investigador (CoC 7e)'
                : activeTab === 'scenes' && isKeeper
                ? 'Nova Cena (Grid ou Mapa/Foto)'
                : 'Adicionar'
            }
            onClick={() => {
              if (activeTab === 'investigators' && onCreateInvestigator) {
                onCreateInvestigator();
              } else if (activeTab === 'scenes' && isKeeper) {
                sceneForm.openSceneModal();
              }
            }}
            className="text-[#5a6b61] hover:text-[#d0d8d2] transition-colors text-lg font-light leading-none"
          >
            +
          </button>
        </div>

        {/* VISUALIZAÇÃO: SCENES (Grid Tático vs Background de Foto/Mapa) */}
        {activeTab === 'scenes' && (
          <ScenesTab
            isKeeper={isKeeper}
            scenes={scenes}
            visibleScenes={visibleScenes}
            activeSceneId={activeSceneId}
            journalList={journalList}
            journalEntries={journalEntries}
            draggedSceneIdx={draggedSceneIdx}
            setDraggedSceneIdx={setDraggedSceneIdx}
            setDraggedJournalId={setDraggedJournalId}
            onOpenSceneModal={sceneForm.openSceneModal}
            setActiveTab={setActiveTab}
          />
        )}

        {/* VISUALIZAÇÃO: INVESTIGATORS (Arraste para adicionar Token) */}
        {activeTab === 'investigators' && (
          <InvestigatorsTab
            isKeeper={isKeeper}
            journalList={journalList}
            onOpenSheet={onOpenSheet}
            onCreateInvestigator={onCreateInvestigator}
            setActiveTab={setActiveTab}
          />
        )}

        {/* VISUALIZAÇÃO: ITEMS & CLUES (Pistas da Cena Ativa + Notas do Quadro) */}
        {activeTab === 'items' && (
          <ItemsTab
            isKeeper={isKeeper}
            journalList={journalList}
            draggedJournalId={draggedJournalId}
            setDraggedJournalId={setDraggedJournalId}
            dragOverJournalId={dragOverJournalId}
            setDragOverJournalId={setDragOverJournalId}
            handleJournalDrop={handleJournalDrop}
            setActiveTab={setActiveTab}
          />
        )}

        {/* VISUALIZAÇÃO: JOURNAL / ACERVO DE NPCs, CLUES E ARQUIVOS */}
        {activeTab === 'journal' && (
          <JournalTab
            isKeeper={isKeeper}
            journalList={journalList}
            filteredJournal={filteredJournal}
            sidebarSceneOnly={sidebarSceneOnly}
            setSidebarSceneOnly={setSidebarSceneOnly}
            sidebarCategoryTab={sidebarCategoryTab}
            setSidebarCategoryTab={setSidebarCategoryTab}
            sidebarJournalFilter={sidebarJournalFilter}
            setSidebarJournalFilter={setSidebarJournalFilter}
            sidebarJournalSearch={sidebarJournalSearch}
            setSidebarJournalSearch={setSidebarJournalSearch}
            draggedJournalId={draggedJournalId}
            setDraggedJournalId={setDraggedJournalId}
            dragOverJournalId={dragOverJournalId}
            setDragOverJournalId={setDragOverJournalId}
            handleJournalDrop={handleJournalDrop}
            setActiveTab={setActiveTab}
          />
        )}
      </div>

      {/* MODAL DE CRIAÇÃO DE CENA (Grid Tático vs Background de Foto/Mapa) */}
      {sceneForm.isSceneModalOpen && (
        <SceneModal form={sceneForm} onClose={sceneForm.closeSceneModal} />
      )}
    </aside>
  );
};

export default LeftSidebar;
