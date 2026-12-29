import { Socket } from 'socket.io-client';
import { JournalEntry } from '../../../../types/journal';
import { InvestigationNote } from '../../../../store/investigationStore';
import { CATEGORY_MAP } from '../constants';

interface UseJournalActionsParams {
  socket: Socket | null;
  upsertEntry: (entry: JournalEntry, socket?: Socket | null) => void;
  addInvestigationNote: (note: InvestigationNote) => void;
  setBoardToast: (v: string | null) => void;
  getSceneName: (sceneId?: string) => string;
}

export function useJournalActions({
  socket,
  upsertEntry,
  addInvestigationNote,
  setBoardToast,
  getSceneName,
}: UseJournalActionsParams) {
  // Ajuste rápido de HP de um NPC na visualização
  const handleAdjustNpcHp = (entry: JournalEntry, delta: number) => {
    const curHp = entry.metadata?.hp ?? 10;
    const maxHp = entry.metadata?.hpMax ?? 10;
    const nextHp = Math.max(0, Math.min(maxHp + 10, curHp + delta));
    upsertEntry(
      {
        ...entry,
        metadata: {
          ...entry.metadata,
          hp: nextHp,
          hpMax: maxHp,
        },
      },
      socket
    );
  };

  // Enviar pista/item ou NPC para o Quadro de Investigação (InvestigationBoard)
  const handlePinToInvestigationBoard = (entry: JournalEntry) => {
    const sceneLabel = entry.sceneId ? `[Cena: ${getSceneName(entry.sceneId)}]\n` : '';
    const prefix = entry.category === 'npc' ? '👤 NPC: ' : '🔍 PISTA: ';
    const loc = entry.metadata?.foundLocation ? `Local: ${entry.metadata.foundLocation}\n` : '';
    const noteContent = `${prefix}${entry.title}\n${sceneLabel}${loc}${entry.content}`;

    const newNote: InvestigationNote = {
      id: `note-${crypto.randomUUID().slice(0, 8)}`,
      type: (entry.imageUrl ? 'image' : 'post-it') as 'post-it' | 'image',
      x: 180 + Math.floor(Math.random() * 240),
      y: 140 + Math.floor(Math.random() * 180),
      content: entry.imageUrl || noteContent,
      color: entry.category === 'npc' ? '#2c1d24' : '#16201a',
    };

    addInvestigationNote(newNote);
    socket?.emit('note:upsert', newNote);
    setBoardToast(`"${entry.title}" enviado para o Quadro de Investigação (Items & Clues)!`);
    setTimeout(() => setBoardToast(null), 3500);
  };

  const handleShareInChat = (entry: JournalEntry) => {
    if (!socket) return;

    const catLabel = CATEGORY_MAP[entry.category]?.label ?? 'Registro';
    const sceneText = entry.sceneId ? ` • Cena: ${getSceneName(entry.sceneId)}` : '';
    const snippet = entry.content.length > 220 ? `${entry.content.slice(0, 220)}...` : entry.content;
    const chatContent = `📜 [${catLabel.toUpperCase()}${sceneText}] ${entry.title}\n${
      entry.author ? `${entry.author}\n` : ''
    }"${snippet}"`;

    socket.emit('chat:message', {
      id: crypto.randomUUID(),
      sender: 'Guardião',
      content: chatContent,
      isRoll: false,
      timestamp: Date.now(),
    });
  };

  return {
    handleAdjustNpcHp,
    handlePinToInvestigationBoard,
    handleShareInChat,
  };
}
