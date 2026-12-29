import crypto from 'crypto';
import db from '../db';
import { emitToAll } from '../realtime';
import { saveBase64Image } from './uploadService';
import { getActiveSceneId } from './settingsService';
import { removeTokensForEntity } from './boardService';

export interface InvestigatorRow {
  id: string;
  name: string;
  occupation: string;
  hp_current: number;
  hp_max: number;
  san_current: number;
  san_max: number;
  mp_current: number;
  mp_max: number;
  luck: number;
  characteristics: string | null;
  details: string | null;
}

export const DEFAULT_CHARACTERISTICS = {
  str: 50,
  dex: 50,
  int: 50,
  con: 50,
  app: 50,
  pow: 50,
  siz: 50,
  edu: 50,
  moveRate: 8,
};

export const mapRowToInvestigator = (row: InvestigatorRow) => {
  let parsedChars = DEFAULT_CHARACTERISTICS;
  if (row.characteristics) {
    try {
      parsedChars = { ...DEFAULT_CHARACTERISTICS, ...JSON.parse(row.characteristics) };
    } catch {
      parsedChars = DEFAULT_CHARACTERISTICS;
    }
  }

  let parsedDetails: Record<string, any> = {};
  if (row.details) {
    try {
      parsedDetails = JSON.parse(row.details);
    } catch {
      parsedDetails = {};
    }
  }

  return {
    id: row.id,
    name: row.name,
    occupation: row.occupation || '',
    avatarUrl: parsedDetails.avatarUrl,
    age: parsedDetails.age ?? 32,
    gender: parsedDetails.gender ?? '',
    residence: parsedDetails.residence ?? 'Boston, MA',
    birthplace: parsedDetails.birthplace ?? 'Arkham, MA',
    characteristics: parsedChars,
    hp: { current: row.hp_current ?? 10, max: row.hp_max ?? 10 },
    sanity: { current: row.san_current ?? 50, max: row.san_max ?? 50 },
    magicPoints: { current: row.mp_current ?? 10, max: row.mp_max ?? 10 },
    luck: row.luck ?? 50,
    combat: parsedDetails.combat,
    skills: parsedDetails.skills,
    backstory: parsedDetails.backstory,
    finances: parsedDetails.finances,
    equipment: parsedDetails.equipment,
    fellowInvestigators: parsedDetails.fellowInvestigators,
  };
};

export const getAllInvestigators = () => {
  const rows = db.prepare('SELECT * FROM investigators ORDER BY sort_order ASC, rowid ASC').all() as InvestigatorRow[];
  return rows.map(mapRowToInvestigator);
};

export const getInvestigatorById = (id: string) => {
  const row = db.prepare('SELECT * FROM investigators WHERE id = ?').get(id) as InvestigatorRow | undefined;
  return row ? mapRowToInvestigator(row) : null;
};

export const reorderInvestigatorsRecord = (orderedIds: string[]) => {
  const stmt = db.prepare('UPDATE investigators SET sort_order = ? WHERE id = ?');
  const tx = db.transaction((ids: string[]) => {
    ids.forEach((id, idx) => stmt.run(idx, id));
  });
  tx(orderedIds);
  emitToAll('investigators:reordered', orderedIds);
  return orderedIds;
};

export const upsertInvestigator = (body: Record<string, any>) => {
  const id = body.id && String(body.id).trim() ? String(body.id).trim() : `inv-${crypto.randomUUID().slice(0, 8)}`;
  const avatarUrl =
    body.avatarUrl && typeof body.avatarUrl === 'string' && body.avatarUrl.startsWith('data:')
      ? saveBase64Image(body.avatarUrl)
      : body.avatarUrl;

  const detailsObj = {
    avatarUrl,
    age: body.age,
    gender: body.gender,
    residence: body.residence,
    birthplace: body.birthplace,
    combat: body.combat,
    skills: body.skills,
    backstory: body.backstory,
    finances: body.finances,
    equipment: body.equipment,
    fellowInvestigators: body.fellowInvestigators,
  };

  const payload = {
    id,
    name: body.name || 'Novo Investigador',
    occupation: body.occupation ?? '',
    hp_current: body.hp?.current ?? body.hp_current ?? 10,
    hp_max: body.hp?.max ?? body.hp_max ?? 10,
    san_current: body.sanity?.current ?? body.san_current ?? 50,
    san_max: body.sanity?.max ?? body.san_max ?? 50,
    mp_current: body.magicPoints?.current ?? body.mp_current ?? 10,
    mp_max: body.magicPoints?.max ?? body.mp_max ?? 10,
    luck: body.luck ?? 50,
    characteristics:
      typeof body.characteristics === 'string'
        ? body.characteristics
        : JSON.stringify(body.characteristics ?? DEFAULT_CHARACTERISTICS),
    details: JSON.stringify(detailsObj),
  };

  db.prepare(`
    INSERT INTO investigators (
      id, name, occupation,
      hp_current, hp_max, san_current, san_max,
      mp_current, mp_max, luck, characteristics, details
    )
    VALUES (
      @id, @name, @occupation,
      @hp_current, @hp_max, @san_current, @san_max,
      @mp_current, @mp_max, @luck, @characteristics, @details
    )
    ON CONFLICT(id) DO UPDATE SET
      name = @name,
      occupation = @occupation,
      hp_current = @hp_current,
      hp_max = @hp_max,
      san_current = @san_current,
      san_max = @san_max,
      mp_current = @mp_current,
      mp_max = @mp_max,
      luck = @luck,
      characteristics = @characteristics,
      details = @details
  `).run(payload);

  // Garante um token no tabuleiro para novos investigadores
  const existingToken = db.prepare('SELECT id FROM board_tokens WHERE investigator_id = ?').get(payload.id) as
    | { id: string }
    | undefined;
  if (!existingToken) {
    const tokenCount = (db.prepare('SELECT COUNT(*) as count FROM board_tokens').get() as { count: number }).count;
    const activeScene = getActiveSceneId();
    const newToken = {
      id: `token-${payload.id}`,
      investigator_id: payload.id,
      x: 250 + (tokenCount % 5) * 100,
      y: 250 + Math.floor(tokenCount / 5) * 100,
      scene_id: activeScene,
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

  const updatedRow = db.prepare('SELECT * FROM investigators WHERE id = ?').get(payload.id) as InvestigatorRow;
  return mapRowToInvestigator(updatedRow);
};

export const mergeAndUpdateInvestigator = (id: string, body: Record<string, any>) => {
  const existing = getInvestigatorById(id);
  if (!existing) return null;

  const merged = {
    ...existing,
    ...body,
    id,
    characteristics: {
      ...existing.characteristics,
      ...(typeof body.characteristics === 'object' ? body.characteristics : {}),
    },
    hp: { ...existing.hp, ...(body.hp || {}) },
    sanity: { ...existing.sanity, ...(body.sanity || {}) },
    magicPoints: { ...existing.magicPoints, ...(body.magicPoints || {}) },
  };

  const saved = upsertInvestigator(merged);
  emitToAll('investigator:updated', saved);
  return saved;
};

export const deleteInvestigatorRecord = (id: string): boolean => {
  const existing = getInvestigatorById(id);
  if (!existing) return false;

  removeTokensForEntity(id);
  db.prepare('UPDATE users SET assigned_investigator_id = NULL WHERE assigned_investigator_id = ?').run(id);
  db.prepare('DELETE FROM investigators WHERE id = ?').run(id);
  emitToAll('investigator:deleted', id);
  return true;
};
