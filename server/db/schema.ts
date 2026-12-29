import type Database from 'better-sqlite3';
import { seedDatabaseContent } from './seed';

const ensureColumnOn = (targetDb: Database.Database, table: string, column: string, definition: string) => {
  const columns = targetDb.pragma(`table_info(${table})`) as Array<{ name: string }>;
  if (!columns.some((c) => c.name === column)) {
    targetDb.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
};

export const applyDatabaseSchema = (
  targetDb: Database.Database,
  options: { seedStarterContent?: boolean; keeperPasswordHash: string }
) => {
  const { seedStarterContent = true, keeperPasswordHash } = options;

  targetDb.pragma('journal_mode = WAL');

  targetDb.exec(`
    CREATE TABLE IF NOT EXISTS investigators (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      occupation TEXT,
      hp_current INTEGER,
      hp_max INTEGER,
      san_current INTEGER,
      san_max INTEGER,
      mp_current INTEGER DEFAULT 10,
      mp_max INTEGER DEFAULT 10,
      luck INTEGER DEFAULT 50,
      characteristics TEXT,
      details TEXT
    );

    CREATE TABLE IF NOT EXISTS chat_logs (
      id TEXT PRIMARY KEY,
      session_id TEXT,
      sender TEXT,
      content TEXT,
      is_roll INTEGER DEFAULT 0,
      timestamp INTEGER
    );

    CREATE TABLE IF NOT EXISTS investigation_notes (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      x REAL NOT NULL,
      y REAL NOT NULL,
      content TEXT NOT NULL,
      color TEXT
    );

    CREATE TABLE IF NOT EXISTS board_tokens (
      id TEXT PRIMARY KEY,
      investigator_id TEXT NOT NULL,
      x REAL NOT NULL,
      y REAL NOT NULL,
      scene_id TEXT DEFAULT 'scene-corbitt-tactical'
    );

    CREATE TABLE IF NOT EXISTS scenes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'grid',
      image_url TEXT,
      grid_size INTEGER DEFAULT 5000,
      grid_cell INTEGER DEFAULT 60,
      grid_offset_x INTEGER DEFAULT 0,
      grid_offset_y INTEGER DEFAULT 0,
      grid_cols INTEGER,
      token_size INTEGER DEFAULT 24,
      show_grid INTEGER DEFAULT 1,
      grid_opacity REAL DEFAULT 0.5,
      background_color TEXT DEFAULT '#0a0c0a',
      description TEXT,
      visible_to_players INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS game_settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS journal_entries (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT DEFAULT 'handout',
      content TEXT,
      image_url TEXT,
      file_name TEXT,
      file_type TEXT,
      visible_to_players INTEGER DEFAULT 0,
      date TEXT,
      author TEXT,
      created_at INTEGER,
      updated_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'player',
      assigned_investigator_id TEXT,
      avatar_color TEXT,
      created_at INTEGER,
      last_login INTEGER
    );

    CREATE TABLE IF NOT EXISTS user_sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at INTEGER,
      expires_at INTEGER
    );
  `);

  // Migrações incrementais seguras em bancos existentes
  ensureColumnOn(targetDb, 'investigators', 'mp_current', 'INTEGER DEFAULT 10');
  ensureColumnOn(targetDb, 'investigators', 'mp_max', 'INTEGER DEFAULT 10');
  ensureColumnOn(targetDb, 'investigators', 'luck', 'INTEGER DEFAULT 50');
  ensureColumnOn(targetDb, 'investigators', 'characteristics', 'TEXT');
  ensureColumnOn(targetDb, 'investigators', 'details', 'TEXT');
  ensureColumnOn(targetDb, 'investigators', 'sort_order', 'INTEGER DEFAULT 0');
  ensureColumnOn(targetDb, 'chat_logs', 'is_roll', 'INTEGER DEFAULT 0');
  ensureColumnOn(targetDb, 'board_tokens', 'scene_id', "TEXT DEFAULT 'scene-corbitt-tactical'");
  ensureColumnOn(targetDb, 'scenes', 'grid_offset_x', 'INTEGER DEFAULT 0');
  ensureColumnOn(targetDb, 'scenes', 'grid_offset_y', 'INTEGER DEFAULT 0');
  ensureColumnOn(targetDb, 'scenes', 'grid_cols', 'INTEGER');
  ensureColumnOn(targetDb, 'scenes', 'token_size', 'INTEGER DEFAULT 24');
  ensureColumnOn(targetDb, 'scenes', 'sort_order', 'INTEGER DEFAULT 0');
  ensureColumnOn(targetDb, 'scenes', 'visible_to_players', 'INTEGER DEFAULT 0');
  ensureColumnOn(targetDb, 'journal_entries', 'scene_id', "TEXT DEFAULT ''");
  ensureColumnOn(targetDb, 'journal_entries', 'metadata', "TEXT DEFAULT '{}'");
  ensureColumnOn(targetDb, 'journal_entries', 'sort_order', 'INTEGER DEFAULT 0');

  seedDatabaseContent(targetDb, { seedStarterContent, keeperPasswordHash });
};
