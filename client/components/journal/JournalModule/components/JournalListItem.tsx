import React from 'react';
import { useJournalStore } from '../../../../store/journalStore';
import { useGameStore } from '../../../../store/gameStore';
import { JournalEntry } from '../../../../types/journal';
import { Scene } from '../../../../types';
import { CATEGORY_MAP } from '../constants';

interface JournalListItemProps {
  entry: JournalEntry;
  isKeeper: boolean;
  effectivePlayerView: boolean;
  isSelected: boolean;
  isDragged: boolean;
  isDragOver: boolean;
  scenes: Scene[];
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  onDrop: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
  onMoveEntryToScene: (entry: JournalEntry, nextSceneId: string) => void;
}

const JournalListItem: React.FC<JournalListItemProps> = ({
  entry,
  isKeeper,
  effectivePlayerView,
  isSelected,
  isDragged,
  isDragOver,
  scenes,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMoveEntryToScene,
}) => {
  const { setSelectedEntryId, setIsCreating, setIsEditing, toggleVisibility } = useJournalStore();
  const socket = useGameStore((state) => state.socket);

  const catInfo = CATEGORY_MAP[entry.category] ?? CATEGORY_MAP.handout;
  const linkedScene = scenes.find((s) => s.id === entry.sceneId);

  return (
    <div
      draggable={isKeeper}
      onDragStart={(e) => onDragStart(e, entry.id)}
      onDragOver={(e) => onDragOver(e, entry.id)}
      onDrop={(e) => onDrop(e, entry.id)}
      onDragEnd={onDragEnd}
      onClick={() => {
        setSelectedEntryId(entry.id);
        setIsCreating(false);
        setIsEditing(false);
      }}
      className={`p-3 rounded-lg border transition-all cursor-pointer flex flex-col gap-2 select-none ${
        isDragged ? 'opacity-40 scale-95' : ''
      } ${
        isDragOver ? 'border-t-2 border-t-[#6ee7b7] bg-[#1a2a20]' : ''
      } ${
        isSelected
          ? 'bg-[#18231c] border-[#3fa35e] shadow-[0_0_12px_rgba(63,163,94,0.25)]'
          : 'bg-[#121615] border-[#1d2722] hover:border-[#2f3d35] hover:bg-[#151c18]'
      }`}
    >
      {/* Topo do Card: Alça de Arraste + Categoria + Visibilidade */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {isKeeper && (
            <span
              className="text-[#4a5b51] hover:text-[#86a68f] cursor-grab active:cursor-grabbing text-xs font-mono px-0.5"
              title="Arraste para mudar a ordem"
            >
              ⋮⋮
            </span>
          )}
          <span
            className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${catInfo.color} flex items-center gap-1 truncate`}
          >
            <span>{catInfo.icon}</span>
            <span className="truncate">{catInfo.label}</span>
          </span>
        </div>

        {isKeeper && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleVisibility(entry.id, socket);
            }}
            className={`text-[11px] px-2 py-0.5 rounded-full border flex items-center gap-1 transition-all shrink-0 ${
              entry.visibleToPlayers
                ? 'bg-[#162c1d] border-[#2b5c36] text-[#6ee7b7] hover:bg-red-950/80 hover:text-red-300 hover:border-red-800'
                : 'bg-[#1f1a18] border-[#382a24] text-[#a87a68] hover:bg-[#162c1d] hover:text-[#6ee7b7] hover:border-[#2b5c36]'
            }`}
          >
            <span>{entry.visibleToPlayers ? '👁️' : '🔒'}</span>
            <span className="text-[10px] font-mono">
              {entry.visibleToPlayers ? 'Revelado' : 'Oculto'}
            </span>
          </button>
        )}
      </div>

      {/* Título, Cena Vinculada e Subtítulo (Ocupação do NPC ou Local da Pista) */}
      <div>
        <h3 className="text-sm font-serif text-[#d0d8d2] font-medium leading-snug line-clamp-1">
          {entry.title}
        </h3>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#6b7b71] mt-1">
          {isKeeper ? (
            <select
              value={entry.sceneId || ''}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                e.stopPropagation();
                onMoveEntryToScene(entry, e.target.value);
              }}
              title="Mover este NPC/Item para outra Cena"
              className="px-1.5 py-0.5 rounded bg-[#16221b] hover:bg-[#1e3126] border border-[#26382c] text-[#86a68f] font-mono text-[10px] max-w-[175px] truncate cursor-pointer focus:outline-none focus:border-[#3fa35e]"
            >
              <option value="">🌐 Geral (Sem Cena)</option>
              {scenes.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  🗺️ {sc.name}
                </option>
              ))}
            </select>
          ) : (
            linkedScene && (
              <span className="px-1.5 py-0.2 rounded bg-[#16221b] border border-[#26382c] text-[#86a68f] font-mono truncate max-w-[160px]">
                🗺️ {linkedScene.name}
              </span>
            )
          )}
          {!effectivePlayerView && entry.category === 'npc' && entry.metadata?.hp !== undefined && (
            <span className="px-1.5 py-0.2 rounded bg-red-950/50 border border-red-900/50 text-red-300 font-mono">
              PV {entry.metadata.hp}/{entry.metadata.hpMax ?? entry.metadata.hp}
            </span>
          )}
          {entry.category === 'npc' && entry.visibleToPlayers && (
            <span
              className="px-1.5 py-0.2 rounded bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 font-mono"
              title="Token deste NPC/Criatura está posicionado no tabuleiro da cena!"
            >
              ♟️ No Mapa
            </span>
          )}
          {(entry.metadata?.role || entry.metadata?.foundLocation || entry.author) && (
            <span className="truncate">
              • {entry.metadata?.role || entry.metadata?.foundLocation || entry.author}
            </span>
          )}
        </div>
      </div>

      {/* Trecho do conteúdo */}
      <p className="text-xs text-[#8a9990] line-clamp-2 leading-relaxed">
        {entry.content || 'Sem descrição adicional.'}
      </p>
    </div>
  );
};

export default JournalListItem;
