import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  getUserByToken,
  createUserRecord,
  updateUserRecord,
  deleteUserRecord,
  assignInvestigatorToUser,
  loginUser,
  logoutByToken,
  registerAndLoginUser,
  changePasswordRecord,
} from '../services/authService';
import { HttpError } from '../middlewares/errorHandler';

const router = Router();

// ============================================================================
// USUÁRIOS (/api/users)
// ============================================================================
router.get('/users', (_req, res) => {
  try {
    res.json(getAllUsers());
  } catch {
    res.status(500).json({ error: 'Erro ao listar usuários' });
  }
});

router.post('/users/assign', (req, res, next) => {
  try {
    assignInvestigatorToUser(req.body?.userId, req.body?.investigatorId);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.get('/users/:id', (req, res) => {
  try {
    const user = getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    res.json(user);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar usuário' });
  }
});

router.post('/users', (req, res, next) => {
  try {
    const user = createUserRecord(req.body || {});
    res.status(201).json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

router.put('/users/:id', (req, res, next) => {
  try {
    const user = updateUserRecord(req.params.id, req.body || {});
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', (req, res, next) => {
  try {
    deleteUserRecord(req.params.id);
    res.json({ success: true, deletedId: req.params.id });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// AUTENTICAÇÃO (/api/auth)
// ============================================================================
router.post('/auth/login', (req, res, next) => {
  try {
    const { token, user } = loginUser(req.body?.username, req.body?.password);
    res.json({ success: true, token, user });
  } catch (err) {
    if (err instanceof HttpError) {
      return next(err);
    }
    console.error('[AUTH] Erro no login:', err);
    res.status(500).json({ error: 'Falha ao autenticar usuário' });
  }
});

router.get('/auth/me', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader ? authHeader.replace(/^Bearer\s+/i, '').trim() : '';
    const user = getUserByToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Sessão inválida ou expirada' });
    }
    res.json({ success: true, user });
  } catch {
    res.status(500).json({ error: 'Erro ao validar sessão' });
  }
});

router.post('/auth/logout', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader ? authHeader.replace(/^Bearer\s+/i, '').trim() : '';
    logoutByToken(token);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Erro ao efetuar logout' });
  }
});

router.post('/auth/register', (req, res, next) => {
  try {
    const { token, user } = registerAndLoginUser(req.body || {});
    res.json({ success: true, token, user });
  } catch (err) {
    if (err instanceof HttpError) {
      return next(err);
    }
    console.error('[AUTH] Erro ao registrar:', err);
    res.status(500).json({ error: 'Erro ao registrar usuário' });
  }
});

router.post('/auth/password', (req, res, next) => {
  try {
    const users = changePasswordRecord(req.body || {});
    res.json({ success: true, users });
  } catch (err) {
    if (err instanceof HttpError) {
      return next(err);
    }
    console.error('[AUTH] Erro ao alterar senha:', err);
    res.status(500).json({ error: 'Erro ao alterar senha' });
  }
});

export default router;
