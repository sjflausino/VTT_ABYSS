import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { DB_DIR, REGISTRY_PATH, ensureServerDirectories } from '../config';
import { applyDatabaseSchema } from './schema';

ensureServerDirectories();

export const hashPassword = (password: string): string => {
  if (!password) return '';
  const salt = 'abyssal_vtt_salt_1925';
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
};

export const verifyPassword = (password: string, hash: string): boolean => {
  if (!hash && !password) return true;
  if (!hash && password) return false;
  return hashPassword(password) === hash;
};

export interface WorldMetadata {
  id: string;
  name: string;
  era: string;
  sessionLabel: string;
  inGameDate: string;
  description: string;
  dbFile: string;
  createdAt: number;
  lastPlayedAt: number;
}

export interface WorldStats {
  investigatorsCount: number;
  scenesCount: number;
  journalCount: number;
  npcsCount: number;
  chatMessagesCount: number;
  notesCount: number;
  dbSizeKB: number;
  recentLogs: Array<{ id: string; sender: string; content: string; isRoll: boolean; timestamp: number }>;
}

export interface WorldWithStats extends WorldMetadata {
  isActive: boolean;
  stats: WorldStats;
}

export interface WorldRegistry {
  activeWorldId: string;
  keeperPasswordHash: string;
  worlds: WorldMetadata[];
}

const DEFAULT_WORLD: WorldMetadata = {
  id: 'world-the-haunting',
  name: 'The Haunting',
  era: 'Call of Cthulhu 7E • 1920s',
  sessionLabel: 'Session 04',
  inGameDate: 'Wednesday, October 14, 1925',
  description: 'A investigação da misteriosa Casa Corbitt em Boston.',
  dbFile: 'abyssal.db',
  createdAt: Date.now() - 86400000 * 7,
  lastPlayedAt: Date.now(),
};

export const loadRegistry = (): WorldRegistry => {
  if (fs.existsSync(REGISTRY_PATH)) {
    try {
      const raw = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf-8')) as WorldRegistry;
      if (raw && Array.isArray(raw.worlds) && raw.worlds.length > 0) {
        return raw;
      }
    } catch (e) {
      console.error('[DB] Erro ao ler registry.json:', e);
    }
  }
  const initial: WorldRegistry = {
    activeWorldId: DEFAULT_WORLD.id,
    keeperPasswordHash: hashPassword('keeper'),
    worlds: [DEFAULT_WORLD],
  };
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(initial, null, 2), 'utf-8');
  return initial;
};

export const saveRegistry = (reg: WorldRegistry) => {
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(reg, null, 2), 'utf-8');
};

let registry = loadRegistry();
const activeWorldMeta = registry.worlds.find((w) => w.id === registry.activeWorldId) || registry.worlds[0];
let currentDbPath = path.join(DB_DIR, activeWorldMeta.dbFile);
let currentDb = new Database(currentDbPath);
currentDb.pragma('journal_mode = WAL');

// Proxy transparente para que todo `db.prepare(...)` aponte para o banco SQLite da mesa ativa
const db = new Proxy({} as Database.Database, {
  get(_target, prop) {
    const value = (currentDb as unknown as Record<PropertyKey, unknown>)[prop];
    return typeof value === 'function' ? value.bind(currentDb) : value;
  },
});

export const initDatabaseSchema = (
  targetDb: Database.Database,
  options: { seedStarterContent?: boolean; keeperPasswordHash?: string } = {}
) => {
  applyDatabaseSchema(targetDb, {
    seedStarterContent: options.seedStarterContent ?? true,
    keeperPasswordHash: options.keeperPasswordHash ?? (registry.keeperPasswordHash || hashPassword('keeper')),
  });
};

export const initDB = () => {
  initDatabaseSchema(currentDb, { seedStarterContent: true });
  console.log(`[DB] SQLite inicializado em: ${currentDbPath}`);
};

export const inspectWorldStats = (world: WorldMetadata): WorldStats => {
  const fullPath = path.join(DB_DIR, world.dbFile);
  let dbSizeKB = 0;
  if (fs.existsSync(fullPath)) {
    try {
      dbSizeKB = Math.round(fs.statSync(fullPath).size / 1024);
    } catch {
      dbSizeKB = 0;
    }
  }

  const isCurrent = world.id === registry.activeWorldId;
  let tempDb: Database.Database | null = null;
  try {
    const target = isCurrent ? currentDb : (tempDb = new Database(fullPath));
    initDatabaseSchema(target, { seedStarterContent: world.dbFile === 'abyssal.db' });

    const investigatorsCount = (target.prepare('SELECT COUNT(*) as c FROM investigators').get() as { c: number }).c;
    const scenesCount = (target.prepare('SELECT COUNT(*) as c FROM scenes').get() as { c: number }).c;
    const journalCount = (target.prepare('SELECT COUNT(*) as c FROM journal_entries').get() as { c: number }).c;
    const npcsCount = (
      target.prepare("SELECT COUNT(*) as c FROM journal_entries WHERE category = 'npc'").get() as { c: number }
    ).c;
    const chatMessagesCount = (target.prepare('SELECT COUNT(*) as c FROM chat_logs').get() as { c: number }).c;
    const notesCount = (target.prepare('SELECT COUNT(*) as c FROM investigation_notes').get() as { c: number }).c;

    const recentRows = target
      .prepare('SELECT id, sender, content, is_roll, timestamp FROM chat_logs ORDER BY timestamp DESC LIMIT 20')
      .all() as Array<{ id: string; sender: string; content: string; is_roll: number; timestamp: number }>;

    const recentLogs = recentRows.map((r) => ({
      id: r.id,
      sender: r.sender,
      content: r.content,
      isRoll: Boolean(r.is_roll),
      timestamp: r.timestamp,
    }));

    if (fs.existsSync(fullPath)) {
      dbSizeKB = Math.round(fs.statSync(fullPath).size / 1024);
    }

    return {
      investigatorsCount,
      scenesCount,
      journalCount,
      npcsCount,
      chatMessagesCount,
      notesCount,
      dbSizeKB,
      recentLogs,
    };
  } catch (e) {
    console.error(`[DB] Erro ao inspecionar mundo ${world.name}:`, e);
    return {
      investigatorsCount: 0,
      scenesCount: 0,
      journalCount: 0,
      npcsCount: 0,
      chatMessagesCount: 0,
      notesCount: 0,
      dbSizeKB,
      recentLogs: [],
    };
  } finally {
    if (tempDb) {
      try {
        tempDb.close();
      } catch {
        // ignore
      }
    }
  }
};

export const listWorldsWithStats = (): WorldWithStats[] => {
  registry = loadRegistry();
  return registry.worlds.map((w) => ({
    ...w,
    isActive: w.id === registry.activeWorldId,
    stats: inspectWorldStats(w),
  }));
};

export const getActiveWorld = (): WorldMetadata => {
  registry = loadRegistry();
  return registry.worlds.find((w) => w.id === registry.activeWorldId) || registry.worlds[0];
};

export const switchActiveWorld = (worldId: string): WorldMetadata => {
  registry = loadRegistry();
  const target = registry.worlds.find((w) => w.id === worldId);
  if (!target) {
    throw new Error('Mesa/História não encontrada');
  }

  let activeSessions: Array<{ token: string; username: string; role: string; expires_at: number }> = [];
  try {
    activeSessions = currentDb
      .prepare('SELECT s.token, u.username, u.role, s.expires_at FROM user_sessions s JOIN users u ON u.id = s.user_id')
      .all() as Array<{ token: string; username: string; role: string; expires_at: number }>;
  } catch {
    activeSessions = [];
  }

  const nextDbPath = path.join(DB_DIR, target.dbFile);
  const nextDb = new Database(nextDbPath);
  initDatabaseSchema(nextDb, {
    seedStarterContent: target.dbFile === 'abyssal.db',
    keeperPasswordHash: registry.keeperPasswordHash,
  });

  try {
    nextDb.prepare("UPDATE users SET password_hash = ? WHERE role = 'keeper'").run(registry.keeperPasswordHash);

    for (const sess of activeSessions) {
      const matchedUser = nextDb
        .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR (role = ? AND ? = "keeper")')
        .get(sess.username, sess.role, sess.role) as { id: string } | undefined;
      if (matchedUser) {
        nextDb
          .prepare('INSERT OR REPLACE INTO user_sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
          .run(sess.token, matchedUser.id, Date.now(), sess.expires_at);
      }
    }
  } catch (e) {
    console.warn('[DB] Aviso ao migrar sessão para nova mesa:', e);
  }

  const oldDb = currentDb;
  currentDb = nextDb;
  currentDbPath = nextDbPath;
  try {
    oldDb.close();
  } catch {
    // ignore
  }

  target.lastPlayedAt = Date.now();
  registry.activeWorldId = target.id;
  saveRegistry(registry);

  console.log(`[DB] Mesa ativa alterada para "${target.name}" (${nextDbPath})`);
  return target;
};

export const createNewWorld = (payload: {
  name: string;
  era?: string;
  sessionLabel?: string;
  inGameDate?: string;
  description?: string;
  seedStarterContent?: boolean;
  activateImmediately?: boolean;
}): WorldMetadata => {
  registry = loadRegistry();
  const slug =
    payload.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'campanha';

  const uniqueSuffix = Date.now().toString(36).slice(-4);
  const id = `world-${slug}-${uniqueSuffix}`;
  const dbFile = path.join('worlds', `${slug}-${uniqueSuffix}.db`).replace(/\\/g, '/');
  const fullPath = path.join(DB_DIR, dbFile);

  const newDb = new Database(fullPath);
  initDatabaseSchema(newDb, {
    seedStarterContent: Boolean(payload.seedStarterContent),
    keeperPasswordHash: registry.keeperPasswordHash,
  });
  newDb.close();

  const newWorld: WorldMetadata = {
    id,
    name: payload.name.trim(),
    era: payload.era?.trim() || 'Call of Cthulhu 7E • 1920s',
    sessionLabel: payload.sessionLabel?.trim() || 'Session 01',
    inGameDate: payload.inGameDate?.trim() || 'October 1925',
    description: payload.description?.trim() || 'Nova campanha de Call of Cthulhu.',
    dbFile,
    createdAt: Date.now(),
    lastPlayedAt: Date.now(),
  };

  registry.worlds.push(newWorld);
  saveRegistry(registry);

  if (payload.activateImmediately !== false) {
    return switchActiveWorld(newWorld.id);
  }
  return newWorld;
};

export const updateWorldMetadata = (
  worldId: string,
  changes: Partial<Pick<WorldMetadata, 'name' | 'era' | 'sessionLabel' | 'inGameDate' | 'description'>>
): WorldMetadata => {
  registry = loadRegistry();
  const target = registry.worlds.find((w) => w.id === worldId);
  if (!target) {
    throw new Error('Mesa não encontrada');
  }
  if (changes.name !== undefined) target.name = changes.name.trim() || target.name;
  if (changes.era !== undefined) target.era = changes.era.trim();
  if (changes.sessionLabel !== undefined) target.sessionLabel = changes.sessionLabel.trim();
  if (changes.inGameDate !== undefined) target.inGameDate = changes.inGameDate.trim();
  if (changes.description !== undefined) target.description = changes.description.trim();

  saveRegistry(registry);
  return target;
};

export const deleteWorldById = (worldId: string) => {
  registry = loadRegistry();
  if (registry.worlds.length <= 1) {
    throw new Error('Não é possível excluir a única mesa existente.');
  }
  const target = registry.worlds.find((w) => w.id === worldId);
  if (!target) {
    throw new Error('Mesa não encontrada');
  }
  if (target.dbFile === 'abyssal.db') {
    throw new Error('A mesa principal (abyssal.db) não pode ser excluída.');
  }

  if (registry.activeWorldId === worldId) {
    const fallback = registry.worlds.find((w) => w.id !== worldId)!;
    switchActiveWorld(fallback.id);
  }

  registry.worlds = registry.worlds.filter((w) => w.id !== worldId);
  saveRegistry(registry);

  const fullPath = path.join(DB_DIR, target.dbFile);
  for (const suffix of ['', '-wal', '-shm']) {
    if (fs.existsSync(fullPath + suffix)) {
      try {
        fs.unlinkSync(fullPath + suffix);
      } catch {
        // ignore
      }
    }
  }
};

export const updateKeeperMasterPassword = (newPassword: string) => {
  registry = loadRegistry();
  const newHash = newPassword ? hashPassword(newPassword) : '';
  registry.keeperPasswordHash = newHash;
  saveRegistry(registry);

  currentDb.prepare("UPDATE users SET password_hash = ? WHERE role = 'keeper'").run(newHash);
};

export default db;
