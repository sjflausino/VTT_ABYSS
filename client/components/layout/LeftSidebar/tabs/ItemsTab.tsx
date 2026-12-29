import React from 'react';
import { useBoardStore } from '../../../../store/boardStore';
import { useJournalStore } from '../../../../store/journalStore';
import { useInvestigationStore } from '../../../../store/investigationStore';
import { useGameStore } from '../../../../store/gameStore';
import { JournalEntry } from '../../../../types';

interface ItemsTabProps {
  isKeeper: boolean;
  journalList: JournalEntry[];
  draggedJournalId: string | null;
  setDraggedJournalId: (v: string | null) => void;
  dragOverJournalId: string | null;
  setDragOverJournalId: (v: string | null) => void;
  handleJournalDrop: (targetId: string) => void;
  setActiveTab: (tab: string) => void;
}

const ItemsTab: React.FC<ItemsTabProps> = ({
  isKeeper,
  journalList,
  setDraggedJournalId,
  dragOverJournalId,
  setDragOverJournalId,
  handleJournalDrop,
  setActiveTab,
}) => {
  const { scenes, activeSceneId } = useBoardStore();
  const { setIsCreating, setSelectedEntryId } = useJournalStore();
  const notes = useInvestigationStore((state) => state.notes);
  const socket = useGameStore((state) => state.socket);

  const noteList = Object.values(notes);

  return (
    <div className="space-y-3 flex-1 flex flex-col">
      {isKeeper && (
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsCreating(true, 'clue', activeSceneId);
              setActiveTab('journal');
            }}
            className="py-1.5 px-2 rounded bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-800/60 text-[11px] text-cyan-200 font-medium transition-colors flex items-center justify-center gap-1"
          >
            <span>🔍</span> + Pista/Clue
          </button>
          <button
            type="button"
            onClick={() => {
              setIsCreating(true, 'item', activeSceneId);
              setActiveTab('journal');
            }}
            className="py-1.5 px-2 rounded bg-teal-950/50 hover:bg-teal-900/60 border border-teal-800/60 text-[11px] text-teal-200 font-medium transition-colors flex items-center justify-center gap-1"
          >
            <span>🗝️</span> + Item
          </button>
        </div>
      )}

      <div className="text-[10px] uppercase tracking-wider text-[#86a68f] font-mono flex items-center justify-between">
        <span>🔍 Itens & Clues no Journal</span>
        {isKeeper && <span className="text-[9px] text-[#5a6b61]">⋮⋮ Arraste</span>}
      </div>

      <div className="space-y-1.5">
        {journalList.filter((e) => ['item', 'clue'].includes(e.category) && (isKeeper || e.visibleToPlayers))
          .length === 0 ? (
          <div className="text-xs text-[#4a5b51] italic py-2">Nenhum item ou pista cadastrado...</div>
        ) : (
          journalList
            .filter((e) => ['item', 'clue'].includes(e.category) && (isKeeper || e.visibleToPlayers))
            .map((entry) => {
              const sc = scenes.find((s) => s.id === entry.sceneId);
              return (
                <div
                  key={entry.id}
                  draggable={isKeeper}
                  onDragStart={() => setDraggedJournalId(entry.id)}
                  onDragOver={(e) => {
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
                  className={`p-2 rounded bg-[#141a18] hover:bg-[#19231f] border cursor-pointer text-xs transition-all ${
                    dragOverJournalId === entry.id ? 'border-t-2 border-t-[#6ee7b7]' : 'border-[#1f2b25]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[#d0d8d2] font-medium truncate">
                      {isKeeper && <span className="text-[#4a5b51] mr-1 font-mono">⋮⋮</span>}
                      {entry.category === 'item' ? '🗝️' : '🔍'} {entry.title}
                    </span>
                    {isKeeper && (
                      <span className="text-[10px]">{entry.visibleToPlayers ? '👁️' : '🔒'}</span>
                    )}
                  </div>
                  {sc && (
                    <div className="text-[9px] text-[#86a68f] font-mono truncate mt-0.5">
                      🗺️ {sc.name}
                    </div>
                  )}
                </div>
              );
            })
        )}
      </div>

      <div className="text-[10px] uppercase tracking-wider text-[#5a6b61] font-mono pt-2 border-t border-[#1a201e]">
        📌 Post-its no Quadro ({noteList.length})
      </div>
      <div className="space-y-1.5">
        {noteList.length === 0 ? (
          <div className="text-xs text-[#4a5b51] italic">Nenhum post-it no quadro...</div>
        ) : (
          noteList.map((note) => (
            <div
              key={note.id}
              className="p-2 rounded bg-[#161a18] border border-[#1a201e] text-xs text-[#a6b1a8] truncate"
            >
              {note.content || 'Nota sem texto...'}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ItemsTab;
