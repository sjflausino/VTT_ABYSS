import crypto from 'crypto';
import db from '../db';
import { DEFAULT_SCENE_ID } from '../config';
import { emitToAll } from '../realtime';
import { saveBase64Image } from './uploadService';
import { getActiveSceneId } from './settingsService';

export interface BoardTokenRow {
  id: string;
  investigator_id: string;
  x: number;
  y: number;
  scene_id?: string;
}

export interface InvestigationNoteRow {
  id: string;
  type: 'post-it' | 'image';
  x: number;
  y: number;
  content: string;
  color?: string;
}

// ============================================================================
// TOKENS DO TABULEIRO
// ============================================================================
export const getAllTokens = (sceneId?: string) => {
  const rows = (
    sceneId
      ? db.prepare('SELECT * FROM board_tokens WHERE scene_id = ?').all(sceneId)
      : db.prepare('SELECT * FROM board_tokens').all()
  ) as BoardTokenRow[];

  return rows.map((r) => ({
    id: r.id,
    investigatorId: r.investigator_id,
    x: r.x,
    y: r.y,
    sceneId: r.scene_id || DEFAULT_SCENE_ID,
  }));
};

export const getTokenById = (id: string) => {
  const row = db.prepare('SELECT * FROM board_tokens WHERE id = ?').get(id) as BoardTokenRow | undefined;
  if (!row) return null;
  return {
    id: row.id,
    investigatorId: row.investigator_id,
    x: row.x,
    y: row.y,
    sceneId: row.scene_id || DEFAULT_SCENE_ID,
  };
};

export const upsertTokenRecord = (input: {
  id?: string;
  investigatorId: string;
  x: number;
  y: number;
  sceneId?: string;
}) => {
  const tokenId = input.id && String(input.id).trim() ? String(input.id).trim() : `token-${input.investigatorId}`;
  const targetSceneId = input.sceneId || getActiveSceneId();

  db.prepare(`
    INSERT INTO board_tokens (id, investigator_id, x, y, scene_id)
    VALUES (@id, @investigator_id, @x, @y, @scene_id)
    ON CONFLICT(id) DO UPDATE SET
      investigator_id = @investigator_id,
      x = @x,
      y = @y,
      scene_id = @scene_id
  `).run({
    id: tokenId,
    investigator_id: input.investigatorId,
    x: input.x,
    y: input.y,
    scene_id: targetSceneId,
  });

  const token = { id: tokenId, investigatorId: input.investigatorId, x: input.x, y: input.y, sceneId: targetSceneId };
  emitToAll('board:tokenMoved', token);
  return token;
};

export const persistMovedToken = (data: {
  id: string;
  investigatorId?: string;
  x: number;
  y: number;
  sceneId?: string;
}) => {
  const existing = db.prepare('SELECT investigator_id, scene_id FROM board_tokens WHERE id = ?').get(data.id) as
    | { investigator_id: string; scene_id: string }
    | undefined;

  const activeSceneId = data.sceneId ?? existing?.scene_id ?? getActiveSceneId();

  db.prepare(`
    INSERT INTO board_tokens (id, investigator_id, x, y, scene_id)
    VALUES (@id, @investigator_id, @x, @y, @scene_id)
    ON CONFLICT(id) DO UPDATE SET
      x = @x,
      y = @y,
      scene_id = @scene_id
  `).run({
    id: data.id,
    investigator_id: data.investigatorId ?? existing?.investigator_id ?? 'inv-01',
    x: data.x,
    y: data.y,
    scene_id: activeSceneId,
  });
};

export const updateTokenRecord = (
  id: string,
  changes: { investigatorId?: string; x?: number; y?: number; sceneId?: string }
) => {
  const existing = db.prepare('SELECT * FROM board_tokens WHERE id = ?').get(id) as BoardTokenRow | undefined;
  if (!existing) return null;

  const updated = {
    id,
    investigator_id: changes.investigatorId ?? existing.investigator_id,
    x: typeof changes.x === 'number' ? changes.x : existing.x,
    y: typeof changes.y === 'number' ? changes.y : existing.y,
    scene_id: changes.sceneId ?? existing.scene_id ?? getActiveSceneId(),
  };

  db.prepare(`
    UPDATE board_tokens
    SET investigator_id = @investigator_id, x = @x, y = @y, scene_id = @scene_id
    WHERE id = @id
  `).run(updated);

  const token = {
    id: updated.id,
    investigatorId: updated.investigator_id,
    x: updated.x,
    y: updated.y,
    sceneId: updated.scene_id,
  };
  emitToAll('board:tokenMoved', token);
  return token;
};

export const deleteTokenById = (id: string): boolean => {
  const existing = db.prepare('SELECT id FROM board_tokens WHERE id = ?').get(id);
  if (!existing) return false;
  db.prepare('DELETE FROM board_tokens WHERE id = ?').run(id);
  emitToAll('board:tokenRemoved', id);
  return true;
};

export const removeTokenFromSocket = (id: string) => {
  db.prepare('DELETE FROM board_tokens WHERE id = ?').run(id);
  emitToAll('board:tokenRemoved', id);
};

export const removeTokensForEntity = (entityId: string) => {
  const existingTokens = db
    .prepare('SELECT id FROM board_tokens WHERE investigator_id = ?')
    .all(entityId) as Array<{ id: string }>;

  for (const tok of existingTokens) {
    db.prepare('DELETE FROM board_tokens WHERE id = ?').run(tok.id);
    emitToAll('board:tokenRemoved', tok.id);
  }
};

// Sincroniza automaticamente o token de um NPC/Criatura no tabuleiro conforme visibilidade e cena associada
export const syncNpcBoardToken = (
  entryId: string,
  category: string,
  sceneId: string | undefined,
  visibleToPlayers: boolean
) => {
  if (category !== 'npc') return;

  try {
    const existingTokens = db
      .prepare('SELECT id, x, y, scene_id FROM board_tokens WHERE investigator_id = ?')
      .all(entryId) as Array<{ id: string; x: number; y: number; scene_id: string }>;

    if (visibleToPlayers) {
      const targetSceneId = sceneId && sceneId.trim() ? sceneId.trim() : getActiveSceneId();

      if (existingTokens.length > 0) {
        const current = existingTokens[0];
        if (current.scene_id !== targetSceneId) {
          db.prepare('UPDATE board_tokens SET scene_id = ? WHERE id = ?').run(targetSceneId, current.id);
          emitToAll('board:tokenMoved', {
            id: current.id,
            investigatorId: entryId,
            x: current.x,
            y: current.y,
            sceneId: targetSceneId,
          });
        }
      } else {
        const countInScene = (
          db.prepare('SELECT COUNT(*) as count FROM board_tokens WHERE scene_id = ?').get(targetSceneId) as {
            count: number;
          }
        ).count;

        const sceneRow = db.prepare('SELECT grid_cell FROM scenes WHERE id = ?').get(targetSceneId) as
          | { grid_cell?: number }
          | undefined;
        const cell = sceneRow?.grid_cell || 60;

        const col = 5 + (countInScene % 6);
        const row = 4 + Math.floor(countInScene / 6);
        const posX = col * cell + cell / 2;
        const posY = row * cell + cell / 2;

        const newToken = {
          id: `token-${entryId}`,
          investigator_id: entryId,
          x: posX,
          y: posY,
          scene_id: targetSceneId,
        };

        db.prepare(
          'INSERT INTO board_tokens (id, investigator_id, x, y, scene_id) VALUES (@id, @investigator_id, @x, @y, @scene_id)'
        ).run(newToken);

        emitToAll('board:tokenMoved', {
          id: newToken.id,
          investigatorId: newToken.investigator_id,
          x: newToken.x,
          y: newToken.y,
          sceneId: newToken.scene_id,
        });
      }
    } else {
      for (const tok of existingTokens) {
        db.prepare('DELETE FROM board_tokens WHERE id = ?').run(tok.id);
        emitToAll('board:tokenRemoved', tok.id);
      }
    }
  } catch (err) {
    console.error('[DB] Erro ao sincronizar token do NPC no tabuleiro:', err);
  }
};

// ============================================================================
// NOTAS DE INVESTIGAÇÃO (CORKBOARD)
// ============================================================================
export const getAllNotes = (): InvestigationNoteRow[] => {
  return db.prepare('SELECT * FROM investigation_notes').all() as InvestigationNoteRow[];
};

export const getNoteById = (id: string): InvestigationNoteRow | undefined => {
  return db.prepare('SELECT * FROM investigation_notes WHERE id = ?').get(id) as InvestigationNoteRow | undefined;
};

export const persistNoteRecord = (raw: Record<string, any>): InvestigationNoteRow => {
  const id = raw.id && String(raw.id).trim() ? String(raw.id).trim() : `note-${crypto.randomUUID().slice(0, 8)}`;
  const type = (raw.type ?? 'post-it') as 'post-it' | 'image';
  let content = raw.content ?? '';
  if (type === 'image' && typeof content === 'string' && content.startsWith('data:')) {
    content = saveBase64Image(content);
  }

  const note: InvestigationNoteRow = {
    id,
    type,
    x: typeof raw.x === 'number' ? raw.x : 200,
    y: typeof raw.y === 'number' ? raw.y : 160,
    content,
    color: raw.color ?? '#16201a',
  };

  db.prepare(`
    INSERT INTO investigation_notes (id, type, x, y, content, color)
    VALUES (@id, @type, @x, @y, @content, @color)
    ON CONFLICT(id) DO UPDATE SET
      type = @type,
      x = @x,
      y = @y,
      content = @content,
      color = @color
  `).run(note);

  return note;
};

export const upsertNoteAndBroadcast = (raw: Record<string, any>) => {
  const note = persistNoteRecord(raw);
  emitToAll('note:upserted', note);
  return note;
};

export const updateNoteRecord = (id: string, changes: Record<string, any>) => {
  const existing = getNoteById(id);
  if (!existing) return null;

  const type = (changes?.type ?? existing.type) as 'post-it' | 'image';
  let content = changes?.content ?? existing.content;
  if (type === 'image' && typeof content === 'string' && content.startsWith('data:')) {
    content = saveBase64Image(content);
  }

  const updated: InvestigationNoteRow = {
    id,
    type,
    x: typeof changes?.x === 'number' ? changes.x : existing.x,
    y: typeof changes?.y === 'number' ? changes.y : existing.y,
    content,
    color: changes?.color ?? existing.color ?? '#16201a',
  };

  db.prepare(`
    UPDATE investigation_notes
    SET type = @type, x = @x, y = @y, content = @content, color = @color
    WHERE id = @id
  `).run(updated);

  emitToAll('note:upserted', updated);
  return updated;
};

export const deleteNoteFromDb = (id: string) => {
  db.prepare('DELETE FROM investigation_notes WHERE id = ?').run(id);
};

export const deleteNoteAndBroadcast = (id: string) => {
  deleteNoteFromDb(id);
  emitToAll('note:deleted', id);
};
