import React from 'react';
import { useJournalStore } from '../../../../store/journalStore';
import { JournalEntry } from '../../../../types/journal';
import { Scene } from '../../../../types';

interface JournalSceneBarProps {
  scenes: Scene[];
  activeSceneId: string;
  effectivePlayerView: boolean;
  entryList: JournalEntry[];
  handleDropOnSceneTab: (e: React.DragEvent, targetSceneId: string) => void;
}

const JournalSceneBar: React.FC<JournalSceneBarProps> = ({
  scenes,
  activeSceneId,
  effectivePlayerView,
  entryList,
  handleDropOnSceneTab,
}) => {
  const { sceneFilter, setSceneFilter } = useJournalStore();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pt-2 border-t border-[#1a221f] pb-1">
      <span className="text-[10px] uppercase tracking-wider text-[#5a6b61] font-mono mr-1 shrink-0">
        🗺️ Cena:
      </span>
      <button
        type="button"
        onClick={() => setSceneFilter('all')}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => handleDropOnSceneTab(e, 'all')}
        className={`px-2.5 py-1 rounded text-xs transition-colors shrink-0 border ${
          sceneFilter === 'all'
            ? 'bg-[#25362a] text-[#d0d8d2] border-[#3fa35e] font-medium'
            : 'bg-[#121615] text-[#8a9990] border-[#1f2923] hover:text-[#d0d8d2]'
        }`}
      >
        Todas as Cenas ({entryList.length})
      </button>

      <button
        type="button"
        onClick={() => setSceneFilter('active')}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => handleDropOnSceneTab(e, activeSceneId)}
        className={`px-2.5 py-1 rounded text-xs transition-colors shrink-0 border flex items-center gap-1 ${
          sceneFilter === 'active'
            ? 'bg-[#1b3323] text-[#6ee7b7] border-[#3fa35e] font-medium'
            : 'bg-[#121615] text-[#86a68f] border-[#1f2923] hover:text-[#d0d8d2]'
        }`}
        title="Mostrar apenas NPCs e Pistas vinculados à cena ativa no tabuleiro"
      >
        <span>📍</span>
        <span>Cena Ativa ({entryList.filter((e) => e.sceneId === activeSceneId).length})</span>
      </button>

      {scenes
        .filter((sc) => !effectivePlayerView || Boolean(sc.visibleToPlayers))
        .map((sc) => {
          const countInScene = entryList.filter(
            (e) => e.sceneId === sc.id && (!effectivePlayerView || e.visibleToPlayers)
          ).length;
          const isSelectedScene = sceneFilter === sc.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSceneFilter(sc.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropOnSceneTab(e, sc.id)}
              title="Clique para filtrar por esta cena ou ARRASTE um NPC/Item para cá para vinculá-lo!"
              className={`px-2.5 py-1 rounded text-xs transition-colors shrink-0 border flex items-center gap-1.5 ${
                isSelectedScene
                  ? 'bg-[#25362a] text-white border-[#3fa35e] font-medium'
                  : 'bg-[#121615] text-[#8a9990] border-[#1f2923] hover:text-[#d0d8d2]'
              }`}
            >
              <span>{sc.type === 'grid' ? '📐' : '🖼️'}</span>
              <span className="max-w-[140px] truncate">{sc.name}</span>
              <span className="text-[10px] font-mono text-[#6ee7b7]">({countInScene})</span>
            </button>
          );
        })}
    </div>
  );
};

export default JournalSceneBar;
