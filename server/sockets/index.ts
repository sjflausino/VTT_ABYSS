import type { Server } from 'socket.io';
import { buildFullState } from '../services/worldService';
import { persistIncomingSocketChatMessage } from '../services/chatService';
import {
  persistMovedToken,
  removeTokenFromSocket,
  persistNoteRecord,
  deleteNoteFromDb,
} from '../services/boardService';
import { setActiveSceneIdRecord } from '../services/settingsService';
import {
  upsertSceneRecord,
  toggleSceneVisibilityRecord,
  deleteSceneRecord,
  reorderScenesRecord,
} from '../services/sceneService';
import { reorderInvestigatorsRecord, upsertInvestigator } from '../services/investigatorService';
import {
  upsertJournalRecord,
  reorderJournalEntriesRecord,
  deleteJournalEntryRecord,
  toggleJournalVisibilityRecord,
} from '../services/journalService';

export const registerSocketHandlers = (io: Server) => {
  io.on('connection', (socket) => {
    console.log(`[VTT] Usuário conectado: ${socket.id}`);

    // Envia o estado persistido atual para o cliente recém-conectado
    socket.emit('state:init', buildFullState());

    // --- CHAT ---
    socket.on('chat:message', (msg) => {
      persistIncomingSocketChatMessage(msg);
    });

    // --- TABULEIRO & TOKENS ---
    socket.on(
      'board:moveToken',
      (data: { id: string; investigatorId?: string; x: number; y: number; sceneId?: string }) => {
        try {
          persistMovedToken(data);
        } catch (error) {
          console.error('[DB] Erro ao persistir posição do token:', error);
        }
        socket.broadcast.emit('board:tokenMoved', data);
      }
    );

    socket.on('board:removeToken', (id: string) => {
      try {
        removeTokenFromSocket(id);
      } catch (error) {
        console.error('[DB] Erro ao remover token:', error);
      }
    });

    // --- CENAS ---
    socket.on('scene:select', (sceneId: string) => {
      try {
        setActiveSceneIdRecord(sceneId);
      } catch (error) {
        console.error('[DB] Erro ao selecionar cena:', error);
      }
    });

    socket.on('scene:upsert', (scene: Record<string, any>) => {
      try {
        upsertSceneRecord(scene);
      } catch (error) {
        console.error('[DB] Erro ao upsert cena:', error);
      }
    });

    socket.on('scene:toggleVisibility', (data: { id: string; visibleToPlayers: boolean }) => {
      try {
        toggleSceneVisibilityRecord(data.id, data.visibleToPlayers, true);
      } catch (error) {
        console.error('[DB] Erro ao alternar visibilidade da cena:', error);
      }
    });

    socket.on('scene:delete', (sceneId: string) => {
      try {
        deleteSceneRecord(sceneId);
      } catch (error) {
        console.error('[DB] Erro ao deletar cena:', error);
      }
    });

    socket.on('scenes:reorder', (orderedIds: string[]) => {
      try {
        reorderScenesRecord(orderedIds);
      } catch (error) {
        console.error('[DB] Erro ao reordenar cenas:', error);
      }
    });

    // --- INVESTIGADORES ---
    socket.on('investigators:reorder', (orderedIds: string[]) => {
      try {
        reorderInvestigatorsRecord(orderedIds);
      } catch (error) {
        console.error('[DB] Erro ao reordenar investigadores:', error);
      }
    });

    socket.on('investigator:update', (inv: Record<string, any>) => {
      try {
        const saved = upsertInvestigator(inv);
        io.emit('investigator:updated', saved);
      } catch (error) {
        console.error('[DB] Erro ao atualizar investigador via socket:', error);
      }
    });

    // --- QUADRO DE INVESTIGAÇÃO (CORKBOARD) ---
    socket.on('note:upsert', (note: Record<string, any>) => {
      try {
        const saved = persistNoteRecord(note);
        socket.broadcast.emit('note:upserted', saved);
      } catch (error) {
        console.error('[DB] Erro ao persistir nota de investigação:', error);
        socket.broadcast.emit('note:upserted', note);
      }
    });

    socket.on('note:delete', (noteId: string) => {
      try {
        deleteNoteFromDb(noteId);
      } catch (error) {
        console.error('[DB] Erro ao remover nota de investigação:', error);
      }
      socket.broadcast.emit('note:deleted', noteId);
    });

    // --- JOURNAL (ACERVO, NPCs & CLUES) ---
    socket.on('journal:upsert', (entry: Record<string, any>) => {
      try {
        upsertJournalRecord(entry);
      } catch (error) {
        console.error('[DB] Erro ao salvar entrada do journal:', error);
      }
    });

    socket.on('journal:reorder', (orderedIds: string[]) => {
      try {
        reorderJournalEntriesRecord(orderedIds);
      } catch (error) {
        console.error('[DB] Erro ao reordenar entradas do journal:', error);
      }
    });

    socket.on('journal:delete', (entryId: string) => {
      try {
        deleteJournalEntryRecord(entryId);
      } catch (error) {
        console.error('[DB] Erro ao deletar entrada do journal:', error);
      }
    });

    socket.on('journal:toggleVisibility', (data: { id: string; visibleToPlayers: boolean; announce?: boolean }) => {
      try {
        toggleJournalVisibilityRecord(data.id, data.visibleToPlayers, data.announce !== false);
      } catch (error) {
        console.error('[DB] Erro ao alternar visibilidade do journal:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[VTT] Usuário desconectado: ${socket.id}`);
    });
  });
};
