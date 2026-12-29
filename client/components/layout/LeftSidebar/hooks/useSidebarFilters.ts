import { useMemo } from 'react';
import { JournalEntry } from '../../../../types';

interface UseSidebarFiltersParams {
  isKeeper: boolean;
  journalEntries: Record<string, JournalEntry>;
  journalOrderedIds: string[];
  activeSceneId: string;
  sidebarSceneOnly: boolean;
  sidebarCategoryTab: 'all' | 'npc' | 'item_clue';
  sidebarJournalFilter: 'all' | 'visible' | 'hidden';
  sidebarJournalSearch: string;
}

export function useSidebarFilters({
  isKeeper,
  journalEntries,
  journalOrderedIds,
  activeSceneId,
  sidebarSceneOnly,
  sidebarCategoryTab,
  sidebarJournalFilter,
  sidebarJournalSearch,
}: UseSidebarFiltersParams) {
  const journalList = useMemo(() => {
    const list: JournalEntry[] = journalOrderedIds
      .map((id) => journalEntries[id])
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
    for (const e of Object.values(journalEntries)) {
      if (!journalOrderedIds.includes(e.id)) {
        list.push(e);
      }
    }
    return list;
  }, [journalEntries, journalOrderedIds]);

  const filteredJournal = useMemo(
    () =>
      journalList.filter((entry) => {
        // Jogadores NUNCA veem arquivos ocultos
        if (!isKeeper && !entry.visibleToPlayers) return false;

        if (sidebarSceneOnly && entry.sceneId !== activeSceneId) return false;
        if (sidebarCategoryTab === 'npc' && entry.category !== 'npc') return false;
        if (sidebarCategoryTab === 'item_clue' && !['item', 'clue'].includes(entry.category)) return false;

        if (sidebarJournalFilter === 'visible' && !entry.visibleToPlayers) return false;
        if (sidebarJournalFilter === 'hidden' && entry.visibleToPlayers) return false;
        if (sidebarJournalSearch.trim()) {
          const q = sidebarJournalSearch.toLowerCase();
          return (
            entry.title.toLowerCase().includes(q) ||
            (entry.author?.toLowerCase().includes(q) ?? false) ||
            (entry.metadata?.role?.toLowerCase().includes(q) ?? false) ||
            (entry.metadata?.foundLocation?.toLowerCase().includes(q) ?? false)
          );
        }
        return true;
      }),
    [
      journalList,
      isKeeper,
      activeSceneId,
      sidebarSceneOnly,
      sidebarCategoryTab,
      sidebarJournalFilter,
      sidebarJournalSearch,
    ]
  );

  const visibleJournalCount = isKeeper
    ? journalList.length
    : journalList.filter((e) => e.visibleToPlayers).length;

  return { journalList, filteredJournal, visibleJournalCount };
}
