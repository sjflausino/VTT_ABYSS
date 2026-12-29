import db from '../db';
import { DEFAULT_SCENE_ID } from '../config';
import { emitToAll } from '../realtime';

export const getActiveSceneId = (): string => {
  try {
    const row = db.prepare('SELECT value FROM game_settings WHERE key = ?').get('active_scene_id') as
      | { value: string }
      | undefined;
    return row?.value || DEFAULT_SCENE_ID;
  } catch {
    return DEFAULT_SCENE_ID;
  }
};

export const setActiveSceneIdRecord = (sceneId: string) => {
  db.prepare('INSERT OR REPLACE INTO game_settings (key, value) VALUES (?, ?)').run('active_scene_id', sceneId);
  emitToAll('scene:selected', sceneId);
};

export const getAllSettings = (): Record<string, string> => {
  const rows = db.prepare('SELECT key, value FROM game_settings').all() as Array<{ key: string; value: string }>;
  const settings: Record<string, string> = {};
  for (const r of rows) {
    settings[r.key] = r.value;
  }
  return settings;
};

export const getSettingByKey = (key: string) => {
  return db.prepare('SELECT key, value FROM game_settings WHERE key = ?').get(key) as
    | { key: string; value: string }
    | undefined;
};

export const upsertSettingByKey = (key: string, rawValue: unknown) => {
  const value = rawValue !== undefined ? String(rawValue) : '';
  db.prepare('INSERT OR REPLACE INTO game_settings (key, value) VALUES (?, ?)').run(key, value);

  if (key === 'active_scene_id' && value) {
    emitToAll('scene:selected', value);
  }

  return { key, value };
};

export const deleteSettingByKey = (key: string): boolean => {
  const existing = db.prepare('SELECT key FROM game_settings WHERE key = ?').get(key);
  if (!existing) return false;
  db.prepare('DELETE FROM game_settings WHERE key = ?').run(key);
  return true;
};
