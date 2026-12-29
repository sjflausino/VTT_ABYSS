import React, { useState } from 'react';
import { useJournalStore } from '../../../store/journalStore';
import { useGameStore } from '../../../store/gameStore';
import { useBoardStore } from '../../../store/boardStore';
import { useInvestigationStore } from '../../../store/investigationStore';
import { useIsKeeper } from '../../../hooks/useIsKeeper';
import { JournalEntry } from '../../../types/journal';
import { useJournalFilters } from './hooks/useJournalFilters';
import { useJournalForm } from './hooks/useJournalForm';
import { useJournalDnd } from './hooks/useJournalDnd';
import { useJournalActions } from './hooks/useJournalActions';
import JournalToolbar from './components/JournalToolbar';
import JournalList from './components/JournalList';
import JournalEditor from './components/JournalEditor';
import JournalViewer from './components/JournalViewer';

interface JournalModuleProps {
  isLeftSidebarOpen?: boolean;
  isRightSidebarOpen?: boolean;
}

const JournalModule: React.FC<JournalModuleProps> = ({
  isLeftSidebarOpen = true,
  isRightSidebarOpen = true,
}) => {
  const socket = useGameStore((state) => state.socket);
  const scenes = useBoardStore((state) => state.scenes);
  const activeSceneId = useBoardStore((state) => state.activeSceneId);
  const addInvestigationNote = useInvestigationStore((state) => state.addNote);

  const {
    entries,
    orderedIds,
    selectedEntryId,
    activeFilter,
    typeFilter,
    sceneFilter,
    searchQuery,
    isEditing,
    isCreating,
    createPresetCategory,
    createPresetSceneId,
    isPlayerViewMode,
    upsertEntry,
    moveEntryToScene,
    deleteEntry,
    reorderEntries,
    toggleVisibility,
    setIsEditing,
    setIsCreating,
  } = useJournalStore();

  const isKeeper = useIsKeeper();
  const effectivePlayerView = !isKeeper || isPlayerViewMode;

  const [previewImageModal, setPreviewImageModal] = useState<string | null>(null);
  const [boardToast, setBoardToast] = useState<string | null>(null);

  const {
    entryList,
    filteredEntries,
    selectedEntry,
    resolvedSceneFilterId,
    totalCount,
    visibleCount,
    hiddenCount,
    getSceneName,
  } = useJournalFilters({
    entries,
    orderedIds,
    selectedEntryId,
    activeFilter,
    typeFilter,
    sceneFilter,
    searchQuery,
    activeSceneId,
    scenes,
    effectivePlayerView,
  });

  const {
    draggedEntryId,
    setDraggedEntryId,
    dragOverEntryId,
    setDragOverEntryId,
    handleDragStartEntry,
    handleDragOverEntry,
    handleDropOnEntry,
    handleDropOnSceneTab,
  } = useJournalDnd({
    isKeeper,
    entryList,
    entries,
    socket,
    reorderEntries,
    upsertEntry,
    setBoardToast,
    getSceneName,
  });

  const form = useJournalForm({
    isCreating,
    createPresetCategory,
    createPresetSceneId,
    activeSceneId,
    resolvedSceneFilterId,
    entryList,
    selectedEntry,
    socket,
    upsertEntry,
    setIsCreating,
    setIsEditing,
  });

  const { handleAdjustNpcHp, handlePinToInvestigationBoard, handleShareInChat } = useJournalActions({
    socket,
    upsertEntry,
    addInvestigationNote,
    setBoardToast,
    getSceneName,
  });

  const displayTotalCount = isKeeper ? totalCount : visibleCount;

  const handleMoveEntryWithToast = (entry: JournalEntry, nextScId: string) => {
    moveEntryToScene(entry.id, nextScId, socket);
    setBoardToast(`"${entry.title}" movido para: ${getSceneName(nextScId)}`);
    setTimeout(() => setBoardToast(null), 3000);
  };

  const handleCancelForm = () => {
    setIsCreating(false);
    setIsEditing(false);
  };

  return (
    <div
      className={`absolute inset-0 bg-[#090c0a] text-gray-200 transition-all duration-300 ease-in-out flex flex-col overflow-hidden z-0 ${
        isLeftSidebarOpen ? 'left-64' : 'left-0'
      } ${isRightSidebarOpen ? 'right-80' : 'right-0'}`}
    >
      {/* TOAST DE FEEDBACK */}
      {boardToast && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 bg-[#182c20] border border-[#3fa35e] text-[#a7f3d0] px-4 py-2 rounded-lg shadow-2xl text-xs font-medium flex items-center gap-2">
          <span>✓</span>
          <span>{boardToast}</span>
        </div>
      )}

      {/* BARRA SUPERIOR DO ACERVO */}
      <JournalToolbar
        isKeeper={isKeeper}
        displayTotalCount={displayTotalCount}
        totalCount={totalCount}
        visibleCount={visibleCount}
        hiddenCount={hiddenCount}
        entryList={entryList}
        scenes={scenes}
        activeSceneId={activeSceneId}
        effectivePlayerView={effectivePlayerView}
        handleStartCreate={form.handleStartCreate}
        handleDropOnSceneTab={handleDropOnSceneTab}
      />

      {/* ÁREA PRINCIPAL: LISTA ORDENÁVEL POR DRAG & DROP NA ESQUERDA + DETALHES/EDITOR NA DIREITA */}
      <div className="flex-1 flex overflow-hidden">
        {/* COLUNA ESQUERDA: LISTA DE NPCs, ITENS/CLUES E DOCUMENTOS */}
        <JournalList
          filteredEntries={filteredEntries}
          isKeeper={isKeeper}
          effectivePlayerView={effectivePlayerView}
          selectedEntry={selectedEntry}
          isCreating={isCreating}
          scenes={scenes}
          draggedEntryId={draggedEntryId}
          dragOverEntryId={dragOverEntryId}
          setDraggedEntryId={setDraggedEntryId}
          setDragOverEntryId={setDragOverEntryId}
          handleDragStartEntry={handleDragStartEntry}
          handleDragOverEntry={handleDragOverEntry}
          handleDropOnEntry={handleDropOnEntry}
          onMoveEntryToScene={handleMoveEntryWithToast}
        />

        {/* COLUNA DIREITA: VISUALIZADOR OU FORMULÁRIO DE CRIAÇÃO/EDIÇÃO */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-[#0a0d0c] flex flex-col">
          {isCreating || isEditing ? (
            <JournalEditor
              form={form}
              scenes={scenes}
              isCreating={isCreating}
              selectedEntry={selectedEntry}
              onCancel={handleCancelForm}
            />
          ) : selectedEntry ? (
            <JournalViewer
              selectedEntry={selectedEntry}
              isKeeper={isKeeper}
              effectivePlayerView={effectivePlayerView}
              scenes={scenes}
              getSceneName={getSceneName}
              onToggleVisibility={() => toggleVisibility(selectedEntry.id, socket)}
              onPinToBoard={() => handlePinToInvestigationBoard(selectedEntry)}
              onShareInChat={() => handleShareInChat(selectedEntry)}
              onStartEdit={() => form.handleStartEdit(selectedEntry)}
              onDelete={() => {
                if (confirm(`Excluir permanentemente "${selectedEntry.title}"?`)) {
                  deleteEntry(selectedEntry.id, socket);
                }
              }}
              onAdjustHp={(delta) => handleAdjustNpcHp(selectedEntry, delta)}
              onMoveEntryToScene={(nextScId) => handleMoveEntryWithToast(selectedEntry, nextScId)}
              onPreviewImage={setPreviewImageModal}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12 text-[#5a6b61] italic gap-3">
              <span className="text-3xl">📖</span>
              <p>
                Selecione um NPC, item/pista ou handout na lista à esquerda ou use os botões "+ Novo NPC" e "+ Item /
                Clue" acima.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL DE AMPLIAÇÃO DE IMAGEM */}
      {previewImageModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6"
          onClick={() => setPreviewImageModal(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setPreviewImageModal(null)}
              className="absolute -top-10 right-0 text-white text-xl hover:text-red-400"
            >
              ✕ Fechar
            </button>
            <img
              src={previewImageModal}
              alt="Handout ampliado"
              className="max-h-[85vh] rounded-lg shadow-2xl object-contain border border-[#3b4741]"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default JournalModule;
