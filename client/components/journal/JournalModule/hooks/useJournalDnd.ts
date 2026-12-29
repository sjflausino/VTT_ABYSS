import React, { useState } from 'react';
import { Socket } from 'socket.io-client';
import { JournalEntry } from '../../../../types/journal';

interface UseJournalDndParams {
  isKeeper: boolean;
  entryList: JournalEntry[];
  entries: Record<string, JournalEntry>;
  socket: Socket | null;
  reorderEntries: (orderedIds: string[], socket?: Socket | null) => void;
  upsertEntry: (entry: JournalEntry, socket?: Socket | null) => void;
  setBoardToast: (v: string | null) => void;
  getSceneName: (sceneId?: string) => string;
}

export function useJournalDnd({
  isKeeper,
  entryList,
  entries,
  socket,
  reorderEntries,
  upsertEntry,
  setBoardToast,
  getSceneName,
}: UseJournalDndParams) {
  const [draggedEntryId, setDraggedEntryId] = useState<string | null>(null);
  const [dragOverEntryId, setDragOverEntryId] = useState<string | null>(null);

  // Drag & Drop para reordenar entradas do Journal
  const handleDragStartEntry = (e: React.DragEvent, id: string) => {
    if (!isKeeper) return;
    setDraggedEntryId(id);
    e.dataTransfer.setData('text/journal-entry-id', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOverEntry = (e: React.DragEvent, targetId: string) => {
    if (!isKeeper || !draggedEntryId || draggedEntryId === targetId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverEntryId !== targetId) {
      setDragOverEntryId(targetId);
    }
  };

  const handleDropOnEntry = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId = draggedEntryId || e.dataTransfer.getData('text/journal-entry-id');
    setDraggedEntryId(null);
    setDragOverEntryId(null);

    if (!isKeeper || !sourceId || sourceId === targetId) return;

    const currentOrder = entryList.map((item) => item.id);
    const fromIdx = currentOrder.indexOf(sourceId);
    const toIdx = currentOrder.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const updatedOrder = [...currentOrder];
    const [moved] = updatedOrder.splice(fromIdx, 1);
    updatedOrder.splice(toIdx, 0, moved);

    reorderEntries(updatedOrder, socket);
  };

  // Drag & Drop de um card sobre uma aba de Cena para reassociar o NPC/Item àquela Cena
  const handleDropOnSceneTab = (e: React.DragEvent, targetSceneId: string) => {
    e.preventDefault();
    const sourceId = draggedEntryId || e.dataTransfer.getData('text/journal-entry-id');
    setDraggedEntryId(null);
    setDragOverEntryId(null);

    if (!isKeeper || !sourceId) return;
    const targetEntry = entries[sourceId];
    if (!targetEntry) return;

    const newSceneId = targetSceneId === 'all' ? '' : targetSceneId;
    upsertEntry({ ...targetEntry, sceneId: newSceneId }, socket);
    setBoardToast(`"${targetEntry.title}" associado à cena: ${getSceneName(newSceneId)}`);
    setTimeout(() => setBoardToast(null), 3000);
  };

  return {
    draggedEntryId,
    setDraggedEntryId,
    dragOverEntryId,
    setDragOverEntryId,
    handleDragStartEntry,
    handleDragOverEntry,
    handleDropOnEntry,
    handleDropOnSceneTab,
  };
}
