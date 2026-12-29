import { useMemo } from 'react';
import { JournalEntry } from '../../../../types/journal';
import { JournalTypeFilter } from '../../../../store/journalStore';
import { Scene } from '../../../../types';

interface UseJournalFiltersParams {
  entries: Record<string, JournalEntry>;
  orderedIds: string[];
  selectedEntryId: string | null;
  activeFilter: 'all' | 'visible' | 'hidden';
  typeFilter: JournalTypeFilter;
  sceneFilter: string;
  searchQuery: string;
  activeSceneId: string;
  scenes: Scene[];
  effectivePlayerView: boolean;
}

export function useJournalFilters({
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
}: UseJournalFiltersParams) {
  const entryList = useMemo(() => {
    const list: JournalEntry[] = orderedIds
      .map((id) => entries[id])
      .filter((e): e is JournalEntry => Boolean(e));

    for (const e of Object.values(entries)) {
      if (!orderedIds.includes(e.id)) {
        list.push(e);
      }
    }
    return list;
  }, [entries, orderedIds]);

  const resolvedSceneFilterId = sceneFilter === 'active' ? activeSceneId : sceneFilter;

  const filteredEntries = useMemo(
    () =>
      entryList.filter((entry) => {
        if (effectivePlayerView && !entry.visibleToPlayers) {
          return false;
        }

        if (activeFilter === 'visible' && !entry.visibleToPlayers) return false;
        if (activeFilter === 'hidden' && entry.visibleToPlayers) return false;

        // Filtro por Tipo (NPC, Item/Clue, Documentos)
        if (typeFilter === 'npc' && entry.category !== 'npc') return false;
        if (typeFilter === 'item_clue' && !['item', 'clue'].includes(entry.category)) return false;
        if (typeFilter === 'documents' && ['npc', 'item', 'clue'].includes(entry.category)) return false;

        // Filtro por Cena associada
        if (resolvedSceneFilterId !== 'all') {
          if ((entry.sceneId || '') !== resolvedSceneFilterId) return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = entry.title.toLowerCase().includes(q);
          const matchAuthor = entry.author?.toLowerCase().includes(q) ?? false;
          const matchContent = entry.content.toLowerCase().includes(q);
          const matchRole = entry.metadata?.role?.toLowerCase().includes(q) ?? false;
          const matchLoc = entry.metadata?.foundLocation?.toLowerCase().includes(q) ?? false;
          if (!matchTitle && !matchAuthor && !matchContent && !matchRole && !matchLoc) return false;
        }

        return true;
      }),
    [entryList, effectivePlayerView, activeFilter, typeFilter, resolvedSceneFilterId, searchQuery]
  );

  const selectedEntry = entryList.find((e) => e.id === selectedEntryId) ?? filteredEntries[0] ?? null;

  const totalCount = entryList.length;
  const visibleCount = entryList.filter((e) => e.visibleToPlayers).length;
  const hiddenCount = totalCount - visibleCount;

  const getSceneName = (sceneId?: string) => {
    if (!sceneId) return 'Geral / Sem Cena Específica';
    const found = scenes.find((s) => s.id === sceneId);
    return found ? found.name : 'Cena Desconhecida';
  };

  return {
    entryList,
    filteredEntries,
    selectedEntry,
    resolvedSceneFilterId,
    totalCount,
    visibleCount,
    hiddenCount,
    getSceneName,
  };
}
