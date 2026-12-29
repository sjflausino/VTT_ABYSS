import React from 'react';
import { JournalEntry } from '../../../../types/journal';
import { Scene } from '../../../../types';
import JournalListItem from './JournalListItem';

interface JournalListProps {
  filteredEntries: JournalEntry[];
  isKeeper: boolean;
  effectivePlayerView: boolean;
  selectedEntry: JournalEntry | null;
  isCreating: boolean;
  scenes: Scene[];
  draggedEntryId: string | null;
  dragOverEntryId: string | null;
  setDraggedEntryId: (v: string | null) => void;
  setDragOverEntryId: (v: string | null) => void;
  handleDragStartEntry: (e: React.DragEvent, id: string) => void;
  handleDragOverEntry: (e: React.DragEvent, targetId: string) => void;
  handleDropOnEntry: (e: React.DragEvent, targetId: string) => void;
  onMoveEntryToScene: (entry: JournalEntry, nextSceneId: string) => void;
}

const JournalList: React.FC<JournalListProps> = ({
  filteredEntries,
  isKeeper,
  effectivePlayerView,
  selectedEntry,
  isCreating,
  scenes,
  draggedEntryId,
  dragOverEntryId,
  setDraggedEntryId,
  setDragOverEntryId,
  handleDragStartEntry,
  handleDragOverEntry,
  handleDropOnEntry,
  onMoveEntryToScene,
}) => {
  return (
    <div className="w-80 md:w-96 border-r border-[#1a221f] bg-[#0c100e] flex flex-col shrink-0 overflow-y-auto custom-scrollbar p-3 space-y-2">
      {isKeeper && filteredEntries.length > 1 && (
        <div className="text-[10px] text-[#5a6b61] font-mono px-1 flex items-center justify-between">
          <span>⋮⋮ Arraste os cartões para reordenar</span>
          <span>ou solte sobre uma cena acima</span>
        </div>
      )}

      {filteredEntries.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-xs text-[#5a6b61] italic gap-2">
          <span>📭</span>
          <span>Nenhum NPC, item ou pista encontrado para este filtro.</span>
        </div>
      ) : (
        filteredEntries.map((entry) => (
          <JournalListItem
            key={entry.id}
            entry={entry}
            isKeeper={isKeeper}
            effectivePlayerView={effectivePlayerView}
            isSelected={selectedEntry?.id === entry.id && !isCreating}
            isDragged={draggedEntryId === entry.id}
            isDragOver={dragOverEntryId === entry.id}
            scenes={scenes}
            onDragStart={handleDragStartEntry}
            onDragOver={handleDragOverEntry}
            onDrop={handleDropOnEntry}
            onDragEnd={() => {
              setDraggedEntryId(null);
              setDragOverEntryId(null);
            }}
            onMoveEntryToScene={onMoveEntryToScene}
          />
        ))
      )}
    </div>
  );
};

export default JournalList;
