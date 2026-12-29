import crypto from 'crypto';
import db, { hashPassword, verifyPassword, updateKeeperMasterPassword } from '../db';
import { SESSION_TTL_MS } from '../config';
import { emitToAll } from '../realtime';
import { HttpError } from '../middlewares/errorHandler';

export interface UserRow {
  id: string;
  username: string;
  password_hash: string | null;
  role: 'keeper' | 'player';
  assigned_investigator_id: string | null;
  avatar_color: string | null;
  created_at: number;
  last_login: number | null;
}

export const sanitizeUser = (user: UserRow) => ({
  id: user.id,
  username: user.username,
  role: user.role,
  assignedInvestigatorId: user.assigned_investigator_id,
  avatarColor: user.avatar_color || '#86a68f',
  createdAt: user.created_at,
  lastLogin: user.last_login,
  hasPassword: Boolean(user.password_hash && user.password_hash.length > 0),
});

export const getAllUsers = () => {
  const rows = db.prepare('SELECT * FROM users ORDER BY role ASC, username ASC').all() as UserRow[];
  return rows.map(sanitizeUser);
};

export const getUserById = (id: string) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
  return row ? sanitizeUser(row) : null;
};

export const getUserByToken = (token: string) => {
  if (!token) return null;
  const session = db
    .prepare('SELECT user_id FROM user_sessions WHERE token = ? AND (expires_at IS NULL OR expires_at > ?)')
    .get(token, Date.now()) as { user_id: string } | undefined;
  if (!session) return null;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id) as UserRow | undefined;
  return user ? sanitizeUser(user) : null;
};

export const createUserRecord = (input: {
  username: string;
  password?: string;
  role?: 'keeper' | 'player';
  assignedInvestigatorId?: string | null;
  avatarColor?: string;
}) => {
  const cleanName = input.username?.trim();
  if (!cleanName) {
    throw new HttpError(400, 'Nome de usuário obrigatório');
  }

  const existing = db.prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)').get(cleanName);
  if (existing) {
    throw new HttpError(409, 'Nome de usuário já em uso');
  }

  const role = input.role || 'player';
  const id = `user-${crypto.randomUUID().slice(0, 8)}`;
  const passwordHash = input.password ? hashPassword(input.password) : '';
  const now = Date.now();
  const color = input.avatarColor || (role === 'keeper' ? '#86a68f' : '#38bdf8');

  db.prepare(`
    INSERT INTO users (id, username, password_hash, role, assigned_investigator_id, avatar_color, created_at, last_login)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, cleanName, passwordHash, role, input.assignedInvestigatorId || null, color, now, null);

  const created = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow;
  const sanitized = sanitizeUser(created);
  emitToAll('user:registered', sanitized);
  return sanitized;
};

export const updateUserRecord = (
  id: string,
  changes: {
    username?: string;
    role?: 'keeper' | 'player';
    assignedInvestigatorId?: string | null;
    avatarColor?: string;
    password?: string;
  }
) => {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
  if (!existing) {
    throw new HttpError(404, 'Usuário não encontrado');
  }

  const nextUsername = changes.username ? String(changes.username).trim() : existing.username;
  const conflict = db
    .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ?')
    .get(nextUsername, id);
  if (conflict) {
    throw new HttpError(409, 'Nome de usuário já em uso por outro perfil');
  }

  const nextRole = changes.role === 'keeper' || changes.role === 'player' ? changes.role : existing.role;
  const nextAssigned =
    changes.assignedInvestigatorId !== undefined
      ? changes.assignedInvestigatorId || null
      : existing.assigned_investigator_id;
  const nextColor = changes.avatarColor ?? existing.avatar_color ?? '#86a68f';
  const nextHash =
    changes.password !== undefined
      ? changes.password
        ? hashPassword(changes.password)
        : ''
      : existing.password_hash;

  db.prepare(`
    UPDATE users
    SET username = ?, role = ?, assigned_investigator_id = ?, avatar_color = ?, password_hash = ?
    WHERE id = ?
  `).run(nextUsername, nextRole, nextAssigned, nextColor, nextHash, id);

  const updated = sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow);
  emitToAll('users:updated', getAllUsers());
  return updated;
};

export const deleteUserRecord = (id: string) => {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
  if (!existing) {
    throw new HttpError(404, 'Usuário não encontrado');
  }

  if (existing.role === 'keeper') {
    const keeperCount = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'keeper'").get() as { c: number }).c;
    if (keeperCount <= 1) {
      throw new HttpError(400, 'Não é permitido remover o único Guardião da mesa');
    }
  }

  db.prepare('DELETE FROM user_sessions WHERE user_id = ?').run(id);
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  emitToAll('users:updated', getAllUsers());
};

export const assignInvestigatorToUser = (userId: string, investigatorId?: string | null) => {
  if (!userId) {
    throw new HttpError(400, 'userId obrigatório');
  }
  const normalizedInvId = investigatorId || null;
  db.prepare('UPDATE users SET assigned_investigator_id = ? WHERE id = ?').run(normalizedInvId, userId);
  emitToAll('user:assigned', { userId, investigatorId: normalizedInvId });
};

export const loginUser = (username: string, password?: string) => {
  if (!username) {
    throw new HttpError(400, 'Nome de usuário obrigatório');
  }

  const user = db.prepare('SELECT * FROM users WHERE LOWER(username) = LOWER(?)').get(username) as UserRow | undefined;
  if (!user) {
    throw new HttpError(404, 'Usuário não encontrado');
  }

  if (user.password_hash && user.password_hash.length > 0) {
    if (!verifyPassword(password || '', user.password_hash)) {
      throw new HttpError(401, 'Senha incorreta');
    }
  }

  const now = Date.now();
  const token = crypto.randomUUID();
  const expiresAt = now + SESSION_TTL_MS;

  db.prepare('INSERT INTO user_sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(
    token,
    user.id,
    now,
    expiresAt
  );
  db.prepare('UPDATE users SET last_login = ? WHERE id = ?').run(now, user.id);

  return {
    token,
    user: sanitizeUser({ ...user, last_login: now }),
  };
};

export const logoutByToken = (token: string) => {
  if (token) {
    db.prepare('DELETE FROM user_sessions WHERE token = ?').run(token);
  }
};

export const registerAndLoginUser = (input: {
  username: string;
  password?: string;
  role?: 'keeper' | 'player';
  assignedInvestigatorId?: string | null;
  avatarColor?: string;
}) => {
  const cleanName = input.username?.trim();
  if (!cleanName) {
    throw new HttpError(400, 'Nome de usuário obrigatório');
  }

  const existing = db.prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)').get(cleanName);
  if (existing) {
    throw new HttpError(409, 'Nome de usuário já em uso');
  }

  const role = input.role || 'player';
  const id = `user-${crypto.randomUUID().slice(0, 8)}`;
  const passwordHash = input.password ? hashPassword(input.password) : '';
  const now = Date.now();
  const color = input.avatarColor || (role === 'keeper' ? '#86a68f' : '#38bdf8');

  db.prepare(`
    INSERT INTO users (id, username, password_hash, role, assigned_investigator_id, avatar_color, created_at, last_login)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, cleanName, passwordHash, role, input.assignedInvestigatorId || null, color, now, now);

  const token = crypto.randomUUID();
  db.prepare('INSERT INTO user_sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(
    token,
    id,
    now,
    now + SESSION_TTL_MS
  );

  const newUser = {
    id,
    username: cleanName,
    role,
    assignedInvestigatorId: input.assignedInvestigatorId || null,
    avatarColor: color,
    hasPassword: Boolean(input.password && input.password.length > 0),
    createdAt: now,
    lastLogin: now,
  };

  emitToAll('user:registered', newUser);
  return { token, user: newUser };
};

export const changePasswordRecord = (input: {
  userId?: string;
  currentPassword?: string;
  newPassword?: string;
  isKeeperMaster?: boolean;
}) => {
  if (input.isKeeperMaster) {
    const keeperRow = db.prepare("SELECT * FROM users WHERE role = 'keeper' LIMIT 1").get() as UserRow | undefined;
    if (keeperRow && keeperRow.password_hash && input.currentPassword !== undefined) {
      if (!verifyPassword(input.currentPassword || '', keeperRow.password_hash)) {
        throw new HttpError(401, 'Senha atual do Guardião incorreta');
      }
    }
    updateKeeperMasterPassword(input.newPassword || '');
    const users = getAllUsers();
    emitToAll('users:updated', users);
    return users;
  }

  if (!input.userId) {
    throw new HttpError(400, 'userId obrigatório');
  }

  const hash = input.newPassword ? hashPassword(input.newPassword) : '';
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, input.userId);
  const targetUser = db.prepare('SELECT * FROM users WHERE id = ?').get(input.userId) as UserRow | undefined;
  if (targetUser?.role === 'keeper') {
    updateKeeperMasterPassword(input.newPassword || '');
  }

  const users = getAllUsers();
  emitToAll('users:updated', users);
  return users;
};
