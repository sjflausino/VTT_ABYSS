import crypto from 'crypto';
import db from '../db';
import { emitToAll } from '../realtime';
import { saveBase64Image } from './uploadService';
import { removeTokensForEntity, syncNpcBoardToken } from './boardService';
import { postKeeperAnnouncement } from './chatService';

export interface JournalEntryRow {
  id: string;
  scene_id: string | null;
  title: string;
  category: string;
  content: string | null;
  image_url: string | null;
  file_name: string | null;
  file_type: string | null;
  visible_to_players: number;
  date: string | null;
  author: string | null;
  metadata: string | null;
  sort_order: number | null;
  created_at: number | null;
  updated_at: number | null;
}

export const mapRowToJournalEntry = (r: JournalEntryRow, fallbackOrder = 0) => {
  let parsedMetadata: Record<string, any> = {};
  if (r.metadata) {
    try {
      parsedMetadata = JSON.parse(r.metadata);
    } catch {
      parsedMetadata = {};
    }
  }

  return {
    id: r.id,
    sceneId: r.scene_id || '',
    title: r.title,
    category: r.category,
    content: r.content,
    imageUrl: r.image_url,
    fileName: r.file_name,
    fileType: r.file_type,
    visibleToPlayers: Boolean(r.visible_to_players),
    date: r.date,
    author: r.author,
    metadata: parsedMetadata,
    sortOrder: r.sort_order ?? fallbackOrder,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
};

export const getAllJournalEntries = () => {
  try {
    const rows = db
      .prepare('SELECT * FROM journal_entries ORDER BY sort_order ASC, created_at DESC')
      .all() as JournalEntryRow[];
    return rows.map((r, index) => mapRowToJournalEntry(r, index));
  } catch (error) {
    console.error('[DB] Erro ao buscar entradas do Journal:', error);
    return [];
  }
};

export const getJournalEntryById = (id: string) => {
  const row = db.prepare('SELECT * FROM journal_entries WHERE id = ?').get(id) as JournalEntryRow | undefined;
  return row ? mapRowToJournalEntry(row, row.sort_order ?? 0) : null;
};

export const reorderJournalEntriesRecord = (orderedIds: string[]) => {
  const stmt = db.prepare('UPDATE journal_entries SET sort_order = ? WHERE id = ?');
  const tx = db.transaction((ids: string[]) => {
    ids.forEach((id, idx) => stmt.run(idx, id));
  });
  tx(orderedIds);
  emitToAll('journal:reordered', orderedIds);
  return orderedIds;
};

export const upsertJournalRecord = (entry: Record<string, any>) => {
  const id =
    entry.id && String(entry.id).trim() ? String(entry.id).trim() : `journal-${crypto.randomUUID().slice(0, 8)}`;
  let imageUrl = entry.imageUrl || '';
  if (imageUrl && typeof imageUrl === 'string' && imageUrl.startsWith('data:')) {
    imageUrl = saveBase64Image(imageUrl);
  }

  const now = Date.now();
  const existing = db.prepare('SELECT sort_order, created_at FROM journal_entries WHERE id = ?').get(id) as
    | { sort_order: number; created_at: number }
    | undefined;
  const maxOrderRow = db
    .prepare('SELECT COALESCE(MAX(sort_order), -1) as maxOrder FROM journal_entries')
    .get() as { maxOrder: number };

  const sortOrder =
    typeof entry.sortOrder === 'number' ? entry.sortOrder : existing?.sort_order ?? maxOrderRow.maxOrder + 1;

  const metadataStr = typeof entry.metadata === 'string' ? entry.metadata : JSON.stringify(entry.metadata ?? {});

  db.prepare(`
    INSERT INTO journal_entries (
      id, scene_id, title, category, content, image_url, file_name, file_type,
      visible_to_players, date, author, metadata, sort_order, created_at, updated_at
    ) VALUES (
      @id, @scene_id, @title, @category, @content, @image_url, @file_name, @file_type,
      @visible_to_players, @date, @author, @metadata, @sort_order, @created_at, @updated_at
    )
    ON CONFLICT(id) DO UPDATE SET
      scene_id = @scene_id,
      title = @title,
      category = @category,
      content = @content,
      image_url = @image_url,
      file_name = @file_name,
      file_type = @file_type,
      visible_to_players = @visible_to_players,
      date = @date,
      author = @author,
      metadata = @metadata,
      sort_order = @sort_order,
      updated_at = @updated_at
  `).run({
    id,
    scene_id: entry.sceneId ?? '',
    title: entry.title || 'Documento Sem Título',
    category: entry.category || 'handout',
    content: entry.content || '',
    image_url: imageUrl,
    file_name: entry.fileName || '',
    file_type: entry.fileType || '',
    visible_to_players: entry.visibleToPlayers ? 1 : 0,
    date: entry.date || '',
    author: entry.author || '',
    metadata: metadataStr,
    sort_order: sortOrder,
    created_at: entry.createdAt || existing?.created_at || now,
    updated_at: now,
  });

  const saved = getJournalEntryById(id)!;
  emitToAll('journal:upserted', saved);
  syncNpcBoardToken(saved.id, saved.category, saved.sceneId, saved.visibleToPlayers);
  return saved;
};

export const toggleJournalVisibilityRecord = (id: string, visibleToPlayers: boolean, announce = true) => {
  db.prepare('UPDATE journal_entries SET visible_to_players = ?, updated_at = ? WHERE id = ?').run(
    visibleToPlayers ? 1 : 0,
    Date.now(),
    id
  );

  const entry = db.prepare('SELECT * FROM journal_entries WHERE id = ?').get(id) as JournalEntryRow | undefined;
  emitToAll('journal:visibilityToggled', { id, visibleToPlayers: Boolean(visibleToPlayers) });

  if (entry && entry.category === 'npc') {
    syncNpcBoardToken(entry.id, entry.category, entry.scene_id || undefined, Boolean(visibleToPlayers));
  }

  if (visibleToPlayers && announce && entry) {
    const title = entry.title || 'Novo Registro';
    const isNpc = entry.category === 'npc';
    const sceneRow = entry.scene_id
      ? (db.prepare('SELECT name FROM scenes WHERE id = ?').get(entry.scene_id) as { name: string } | undefined)
      : undefined;
    const sceneSuffix = sceneRow?.name ? ` na cena "${sceneRow.name}"` : '';

    postKeeperAnnouncement(
      isNpc
        ? `♟️ [NPC / CRIATURA REVELADA] "${title}" foi revelado${sceneSuffix} e seu token foi posicionado no tabuleiro!`
        : `📜 [NOVO DOCUMENTO REVELADO] O Guardião disponibilizou "${title}" no Diário para todos os investigadores!`
    );
  }

  return entry ? mapRowToJournalEntry(entry, entry.sort_order ?? 0) : null;
};

export const deleteJournalEntryRecord = (id: string): boolean => {
  const existing = getJournalEntryById(id);
  if (!existing) return false;

  removeTokensForEntity(id);
  db.prepare('DELETE FROM journal_entries WHERE id = ?').run(id);
  emitToAll('journal:deleted', id);
  return true;
};

export const syncAllRevealedNpcTokens = () => {
  try {
    const revealedNpcs = db
      .prepare("SELECT id, category, scene_id FROM journal_entries WHERE category = 'npc' AND visible_to_players = 1")
      .all() as Array<{ id: string; category: string; scene_id: string }>;
    for (const npc of revealedNpcs) {
      syncNpcBoardToken(npc.id, npc.category, npc.scene_id, true);
    }
  } catch (err) {
    console.error('[DB] Erro ao sincronizar tokens iniciais de NPCs:', err);
  }
};
