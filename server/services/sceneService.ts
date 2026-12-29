import crypto from 'crypto';
import db from '../db';
import { emitToAll } from '../realtime';
import { saveBase64Image } from './uploadService';
import { getActiveSceneId, setActiveSceneIdRecord } from './settingsService';
import { postKeeperAnnouncement } from './chatService';

export interface SceneRow {
  id: string;
  name: string;
  type: 'grid' | 'image';
  image_url: string | null;
  grid_size: number;
  grid_cell: number;
  grid_offset_x?: number;
  grid_offset_y?: number;
  grid_cols?: number | null;
  token_size?: number | null;
  show_grid: number;
  grid_opacity: number;
  background_color: string | null;
  description: string | null;
  visible_to_players?: number;
  sort_order?: number;
}

export const mapRowToScene = (s: SceneRow) => ({
  id: s.id,
  name: s.name,
  type: s.type,
  imageUrl: s.image_url || undefined,
  gridSize: s.grid_size ?? 5000,
  gridCell: s.grid_cell ?? 60,
  gridOffsetX: s.grid_offset_x ?? 0,
  gridOffsetY: s.grid_offset_y ?? 0,
  gridCols: s.grid_cols ?? undefined,
  tokenSize: s.token_size ?? 24,
  showGrid: Boolean(s.show_grid),
  gridOpacity: s.grid_opacity ?? 0.5,
  backgroundColor: s.background_color || '#0a0c0a',
  description: s.description || undefined,
  visibleToPlayers: Boolean(s.visible_to_players),
});

export const getAllScenes = () => {
  try {
    const rows = db.prepare('SELECT * FROM scenes ORDER BY sort_order ASC, rowid ASC').all() as SceneRow[];
    return rows.map(mapRowToScene);
  } catch (e) {
    console.error('[DB] Erro ao buscar scenes:', e);
    return [];
  }
};

export const getSceneById = (id: string) => {
  const row = db.prepare('SELECT * FROM scenes WHERE id = ?').get(id) as SceneRow | undefined;
  return row ? mapRowToScene(row) : null;
};

export const reorderScenesRecord = (orderedIds: string[]) => {
  const stmt = db.prepare('UPDATE scenes SET sort_order = ? WHERE id = ?');
  const tx = db.transaction((ids: string[]) => {
    ids.forEach((id, idx) => stmt.run(idx, id));
  });
  tx(orderedIds);
  emitToAll('scenes:reordered', orderedIds);
  return orderedIds;
};

export const upsertSceneRecord = (scene: Record<string, any>) => {
  const id = scene.id && String(scene.id).trim() ? String(scene.id).trim() : `scene-${crypto.randomUUID().slice(0, 8)}`;
  let imageUrl = scene.imageUrl;
  if (imageUrl && typeof imageUrl === 'string' && imageUrl.startsWith('data:')) {
    imageUrl = saveBase64Image(imageUrl);
  }

  db.prepare(`
    INSERT INTO scenes (
      id, name, type, image_url, grid_size, grid_cell,
      grid_offset_x, grid_offset_y, grid_cols, token_size,
      show_grid, grid_opacity, background_color, description, visible_to_players
    )
    VALUES (
      @id, @name, @type, @image_url, @grid_size, @grid_cell,
      @grid_offset_x, @grid_offset_y, @grid_cols, @token_size,
      @show_grid, @grid_opacity, @background_color, @description, @visible_to_players
    )
    ON CONFLICT(id) DO UPDATE SET
      name = @name,
      type = @type,
      image_url = @image_url,
      grid_size = @grid_size,
      grid_cell = @grid_cell,
      grid_offset_x = @grid_offset_x,
      grid_offset_y = @grid_offset_y,
      grid_cols = @grid_cols,
      token_size = @token_size,
      show_grid = @show_grid,
      grid_opacity = @grid_opacity,
      background_color = @background_color,
      description = @description,
      visible_to_players = @visible_to_players
  `).run({
    id,
    name: scene.name || 'Nova Cena',
    type: scene.type || 'grid',
    image_url: imageUrl || null,
    grid_size: scene.gridSize ?? 5000,
    grid_cell: scene.gridCell ?? 60,
    grid_offset_x: scene.gridOffsetX ?? 0,
    grid_offset_y: scene.gridOffsetY ?? 0,
    grid_cols: typeof scene.gridCols === 'number' ? Math.round(scene.gridCols) : null,
    token_size:
      typeof scene.tokenSize === 'number' ? Math.max(8, Math.min(100, Math.round(scene.tokenSize))) : 24,
    show_grid: (scene.showGrid ?? true) ? 1 : 0,
    grid_opacity: scene.gridOpacity ?? 0.5,
    background_color: scene.backgroundColor || '#0a0c0a',
    description: scene.description || null,
    visible_to_players: scene.visibleToPlayers ? 1 : 0,
  });

  const saved = getSceneById(id)!;
  emitToAll('scene:upserted', saved);
  return saved;
};

export const toggleSceneVisibilityRecord = (id: string, visibleToPlayers: boolean, announce = true) => {
  const existing = getSceneById(id);
  if (!existing) return null;

  db.prepare('UPDATE scenes SET visible_to_players = ? WHERE id = ?').run(visibleToPlayers ? 1 : 0, id);
  emitToAll('scene:visibilityToggled', { id, visibleToPlayers });

  if (visibleToPlayers && announce) {
    postKeeperAnnouncement(
      `🗺️ [CENA LIBERADA] O Guardião liberou a visualização da cena "${existing.name}" para os investigadores!`
    );
  }

  return getSceneById(id);
};

export const deleteSceneRecord = (id: string): boolean => {
  const existing = getSceneById(id);
  if (!existing) return false;

  db.prepare('DELETE FROM scenes WHERE id = ?').run(id);
  db.prepare('DELETE FROM board_tokens WHERE scene_id = ?').run(id);
  emitToAll('scene:deleted', id);

  if (getActiveSceneId() === id) {
    const remaining = getAllScenes();
    if (remaining.length > 0) {
      setActiveSceneIdRecord(remaining[0].id);
    }
  }

  return true;
};
