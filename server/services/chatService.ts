import crypto from 'crypto';
import db from '../db';
import { DEFAULT_SESSION_ID } from '../config';
import { emitToAll } from '../realtime';

export interface ChatLogRow {
  id: string;
  sender: string;
  content: string;
  is_roll: number;
  timestamp: number;
}

export const getAllChatMessages = (limit = 200) => {
  const safeLimit = Math.max(1, Math.min(1000, Number(limit) || 200));
  const rows = db
    .prepare('SELECT * FROM chat_logs ORDER BY timestamp ASC LIMIT ?')
    .all(safeLimit) as ChatLogRow[];

  return rows.map((r) => ({
    id: r.id,
    sender: r.sender,
    content: r.content,
    isRoll: Boolean(r.is_roll),
    timestamp: r.timestamp,
  }));
};

export const getChatMessageById = (id: string) => {
  const row = db.prepare('SELECT * FROM chat_logs WHERE id = ?').get(id) as ChatLogRow | undefined;
  if (!row) return null;
  return {
    id: row.id,
    sender: row.sender,
    content: row.content,
    isRoll: Boolean(row.is_roll),
    timestamp: row.timestamp,
  };
};

export const createChatMessage = (input: {
  id?: string;
  sender?: string;
  content: string;
  isRoll?: boolean;
  sessionId?: string;
  timestamp?: number;
}) => {
  const msgId = input.id && String(input.id).trim() ? String(input.id).trim() : crypto.randomUUID();
  const timestamp = input.timestamp ?? Date.now();
  const sender = input.sender || 'Guardião';
  const content = String(input.content);
  const isRoll = Boolean(input.isRoll);

  db.prepare(`
    INSERT INTO chat_logs (id, session_id, sender, content, is_roll, timestamp)
    VALUES (@id, @session_id, @sender, @content, @is_roll, @timestamp)
  `).run({
    id: msgId,
    session_id: input.sessionId || DEFAULT_SESSION_ID,
    sender,
    content,
    is_roll: isRoll ? 1 : 0,
    timestamp,
  });

  const message = {
    id: msgId,
    sender,
    content,
    isRoll,
    timestamp,
  };
  emitToAll('chat:message', message);
  return message;
};

export const persistIncomingSocketChatMessage = (msg: Record<string, any>) => {
  try {
    db.prepare(`
      INSERT INTO chat_logs (id, session_id, sender, content, is_roll, timestamp)
      VALUES (@id, @session_id, @sender, @content, @is_roll, @timestamp)
    `).run({
      id: msg.id,
      session_id: msg.sessionId ?? DEFAULT_SESSION_ID,
      sender: msg.sender ?? 'Unknown',
      content: msg.content ?? '',
      is_roll: msg.isRoll ? 1 : 0,
      timestamp: msg.timestamp ?? Date.now(),
    });
  } catch (error) {
    console.error('[DB] Erro ao persistir mensagem de chat:', error);
  }
  emitToAll('chat:message', msg);
};

export const updateChatMessage = (
  id: string,
  changes: { sender?: string; content?: string; isRoll?: boolean }
) => {
  const existing = db.prepare('SELECT * FROM chat_logs WHERE id = ?').get(id) as ChatLogRow | undefined;
  if (!existing) return null;

  const updated = {
    id,
    sender: changes.sender ?? existing.sender,
    content: changes.content ?? existing.content,
    is_roll: changes.isRoll !== undefined ? (changes.isRoll ? 1 : 0) : existing.is_roll,
  };

  db.prepare('UPDATE chat_logs SET sender = @sender, content = @content, is_roll = @is_roll WHERE id = @id').run(
    updated
  );

  return {
    id: updated.id,
    sender: updated.sender,
    content: updated.content,
    isRoll: Boolean(updated.is_roll),
    timestamp: existing.timestamp,
  };
};

export const deleteChatMessageById = (id: string): boolean => {
  const existing = db.prepare('SELECT id FROM chat_logs WHERE id = ?').get(id);
  if (!existing) return false;
  db.prepare('DELETE FROM chat_logs WHERE id = ?').run(id);
  return true;
};

export const clearAllChatLogs = () => {
  db.prepare('DELETE FROM chat_logs').run();
};

export const postKeeperAnnouncement = (content: string) => {
  return createChatMessage({
    sender: 'Guardião',
    content,
    isRoll: false,
  });
};
