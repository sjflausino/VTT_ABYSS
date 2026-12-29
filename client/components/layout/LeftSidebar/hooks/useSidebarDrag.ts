import { useState } from 'react';
import { Socket } from 'socket.io-client';
import { JournalEntry } from '../../../../types';

interface UseSidebarDragParams {
  isKeeper: boolean;
  journalList: JournalEntry[];
  socket: Socket | null;
  reorderEntries: (orderedIds: string[], socket: Socket | null) => void;
}

export function useSidebarDrag({ isKeeper, journalList, socket, reorderEntries }: UseSidebarDragParams) {
  const [draggedSceneIdx, setDraggedSceneIdx] = useState<number | null>(null);
  const [draggedJournalId, setDraggedJournalId] = useState<string | null>(null);
  const [dragOverJournalId, setDragOverJournalId] = useState<string | null>(null);

  const handleJournalDrop = (targetId: string) => {
    if (!isKeeper || !draggedJournalId || draggedJournalId === targetId) {
      setDraggedJournalId(null);
      setDragOverJournalId(null);
      return;
    }
    const ids = journalList.map((e) => e.id);
    const fromIdx = ids.indexOf(draggedJournalId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx !== -1 && toIdx !== -1) {
      const next = [...ids];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      reorderEntries(next, socket);
    }
    setDraggedJournalId(null);
    setDragOverJournalId(null);
  };

  return {
    draggedSceneIdx,
    setDraggedSceneIdx,
    draggedJournalId,
    setDraggedJournalId,
    dragOverJournalId,
    setDragOverJournalId,
    handleJournalDrop,
  };
}
