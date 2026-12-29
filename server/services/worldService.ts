import Database from 'better-sqlite3';
import path from 'path';
import db, {
  listWorldsWithStats,
  getActiveWorld,
  switchActiveWorld,
  createNewWorld,
  updateWorldMetadata,
  deleteWorldById,
  loadRegistry,
} from '../db';
import { DB_DIR, DEFAULT_SCENE_ID } from '../config';
import { emitToAll } from '../realtime';
import { getAllInvestigators, mapRowToInvestigator, InvestigatorRow } from './investigatorService';
import { getAllChatMessages, clearAllChatLogs, ChatLogRow } from './chatService';
import { getAllTokens, getAllNotes, BoardTokenRow, InvestigationNoteRow } from './boardService';
import { getAllJournalEntries, syncAllRevealedNpcTokens, mapRowToJournalEntry, JournalEntryRow } from './journalService';
import { getAllUsers } from './authService';
import { getAllScenes, mapRowToScene, SceneRow } from './sceneService';
import { getActiveSceneId } from './settingsService';
import { HttpError } from '../middlewares/errorHandler';

export const buildFullState = () => {
  const worlds = listWorldsWithStats();
  const activeWorld = worlds.find((w) => w.isActive) || worlds[0];
  return {
    investigators: getAllInvestigators(),
    messages: getAllChatMessages(),
    tokens: getAllTokens(),
    notes: getAllNotes(),
    journalEntries: getAllJournalEntries(),
    users: getAllUsers(),
    scenes: getAllScenes(),
    activeSceneId: getActiveSceneId(),
    worlds,
    activeWorld,
  };
};

export const broadcastFullState = () => {
  emitToAll('state:init', buildFullState());
};

export const getWorldsOverview = () => {
  const worlds = listWorldsWithStats();
  const activeWorld = worlds.find((w) => w.isActive) || worlds[0];
  return { worlds, activeWorld };
};

export const createWorldAndBroadcast = (body: Record<string, any>) => {
  if (!body?.name || !String(body.name).trim()) {
    throw new HttpError(400, 'Nome da história/mesa é obrigatório');
  }

  createNewWorld({
    name: body.name,
    era: body.era,
    sessionLabel: body.sessionLabel,
    inGameDate: body.inGameDate,
    description: body.description,
    seedStarterContent: Boolean(body.seedStarterContent),
    activateImmediately: body.activateImmediately !== false,
  });

  const overview = getWorldsOverview();
  broadcastFullState();
  return overview;
};

export const switchWorldAndBroadcast = (worldId: string) => {
  if (!worldId) {
    throw new HttpError(400, 'worldId obrigatório');
  }
  switchActiveWorld(worldId);
  syncAllRevealedNpcTokens();

  const overview = getWorldsOverview();
  broadcastFullState();
  return overview;
};

export const updateWorldAndNotify = (worldId: string, changes: Record<string, any>) => {
  try {
    updateWorldMetadata(worldId, changes);
    const overview = getWorldsOverview();
    emitToAll('worlds:updated', overview);
    return overview;
  } catch (err: any) {
    if (String(err?.message || '').includes('não encontrada')) {
      throw new HttpError(404, err.message);
    }
    throw err;
  }
};

export const clearWorldChatHistory = (worldId: string) => {
  const active = getActiveWorld();
  if (worldId === active.id) {
    clearAllChatLogs();
  } else {
    const registry = loadRegistry();
    const target = registry.worlds.find((w) => w.id === worldId);
    if (!target) {
      throw new HttpError(404, 'Mesa não encontrada');
    }
    const targetDb = new Database(path.join(DB_DIR, target.dbFile));
    try {
      targetDb.prepare('DELETE FROM chat_logs').run();
    } finally {
      targetDb.close();
    }
  }

  const overview = getWorldsOverview();
  broadcastFullState();
  return overview;
};

export const exportWorldBackupById = (worldId: string) => {
  const active = getActiveWorld();
  if (!worldId || worldId === active.id) {
    return {
      exportedAt: new Date().toISOString(),
      world: active,
      investigators: getAllInvestigators(),
      scenes: getAllScenes(),
      tokens: getAllTokens(),
      journalEntries: getAllJournalEntries(),
      notes: getAllNotes(),
      chatHistory: getAllChatMessages(),
    };
  }

  const registry = loadRegistry();
  const target = registry.worlds.find((w) => w.id === worldId);
  if (!target) {
    throw new HttpError(404, 'Mesa não encontrada');
  }

  const targetDb = new Database(path.join(DB_DIR, target.dbFile), { readonly: true });
  try {
    const investigators = (
      targetDb.prepare('SELECT * FROM investigators ORDER BY sort_order ASC, rowid ASC').all() as InvestigatorRow[]
    ).map(mapRowToInvestigator);
    const scenes = (targetDb.prepare('SELECT * FROM scenes ORDER BY sort_order ASC, rowid ASC').all() as SceneRow[]).map(
      mapRowToScene
    );
    const tokens = (targetDb.prepare('SELECT * FROM board_tokens').all() as BoardTokenRow[]).map((r) => ({
      id: r.id,
      investigatorId: r.investigator_id,
      x: r.x,
      y: r.y,
      sceneId: r.scene_id || DEFAULT_SCENE_ID,
    }));
    const journalEntries = (
      targetDb
        .prepare('SELECT * FROM journal_entries ORDER BY sort_order ASC, created_at DESC')
        .all() as JournalEntryRow[]
    ).map((r, i) => mapRowToJournalEntry(r, i));
    const notes = targetDb.prepare('SELECT * FROM investigation_notes').all() as InvestigationNoteRow[];
    const chatHistory = (
      targetDb.prepare('SELECT * FROM chat_logs ORDER BY timestamp ASC LIMIT 1000').all() as ChatLogRow[]
    ).map((r) => ({
      id: r.id,
      sender: r.sender,
      content: r.content,
      isRoll: Boolean(r.is_roll),
      timestamp: r.timestamp,
    }));

    return {
      exportedAt: new Date().toISOString(),
      world: target,
      investigators,
      scenes,
      tokens,
      journalEntries,
      notes,
      chatHistory,
    };
  } finally {
    targetDb.close();
  }
};

export const deleteWorldAndBroadcast = (worldId: string) => {
  try {
    deleteWorldById(worldId);
    const overview = getWorldsOverview();
    broadcastFullState();
    return overview;
  } catch (err: any) {
    throw new HttpError(400, err?.message || 'Erro ao excluir mesa');
  }
};

export { db };
