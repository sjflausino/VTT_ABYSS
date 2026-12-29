import React from 'react';
import { Socket } from 'socket.io-client';
import { JournalEntry, Scene } from '../../../../types';
import { useJournalStore } from '../../../../store/journalStore';

interface NpcSceneTransferPanelProps {
  isKeeper: boolean;
  selectedNpcId: string | null;
  journalEntries: Record<string, JournalEntry>;
  scenes: Scene[];
  activeScene: Scene | undefined;
  socket: Socket | null;
  showToast: (msg: string) => void;
  onClose: () => void;
}

const NpcSceneTransferPanel: React.FC<NpcSceneTransferPanelProps> = ({
  isKeeper,
  selectedNpcId,
  journalEntries,
  scenes,
  activeScene,
  socket,
  showToast,
  onClose,
}) => {
  if (!isKeeper || !selectedNpcId || !journalEntries[selectedNpcId] || !activeScene) return null;

  const npc = journalEntries[selectedNpcId];

  return (
    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-40 bg-[#0f1512]/95 border border-rose-800/70 rounded-xl px-4 py-2.5 shadow-2xl backdrop-blur-md flex items-center gap-3 text-xs text-[#d0d8d2]">
      <div className="flex items-center gap-1.5">
        <span>👤</span>
        <strong className="font-serif text-rose-200">{npc.title}</strong>
      </div>

      <div className="h-4 w-px bg-[#25362a]" />

      <div className="flex items-center gap-1.5">
        <span className="text-[11px] font-mono text-[#86a68f]">🗺️ Mover para Cena:</span>
        <select
          value={npc.sceneId || activeScene.id}
          onChange={(e) => {
            const nextSceneId = e.target.value;
            const npcTitle = npc.title;
            const destScene = scenes.find((s) => s.id === nextSceneId);
            useJournalStore.getState().moveEntryToScene(selectedNpcId, nextSceneId, socket);
            showToast(`NPC "${npcTitle}" movido para a cena "${destScene?.name || 'Geral'}"!`);
            if (nextSceneId && nextSceneId !== activeScene.id) {
              onClose();
            }
          }}
          className="bg-[#141d18] border border-[#3b5945] rounded px-2 py-1 text-xs text-[#a7f3d0] font-mono cursor-pointer focus:outline-none focus:border-[#4ade80]"
        >
          {scenes.map((sc) => (
            <option key={sc.id} value={sc.id}>
              {sc.name} {sc.id === activeScene.id ? '(Atual)' : ''}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="text-[#5a6b61] hover:text-white text-sm leading-none ml-1"
        title="Fechar painel do NPC"
      >
        ×
      </button>
    </div>
  );
};

export default NpcSceneTransferPanel;
