import { Router } from 'express';
import {
  getAllTokens,
  getTokenById,
  upsertTokenRecord,
  updateTokenRecord,
  deleteTokenById,
} from '../services/boardService';

const router = Router();

router.get('/', (req, res) => {
  try {
    const sceneId = typeof req.query.sceneId === 'string' ? req.query.sceneId : undefined;
    res.json(getAllTokens(sceneId));
  } catch {
    res.status(500).json({ error: 'Erro ao buscar tokens' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const token = getTokenById(req.params.id);
    if (!token) {
      return res.status(404).json({ error: 'Token não encontrado' });
    }
    res.json(token);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar token' });
  }
});

router.post('/', (req, res) => {
  try {
    const { id, investigatorId, x, y, sceneId } = req.body || {};
    if (!investigatorId || typeof x !== 'number' || typeof y !== 'number') {
      return res.status(400).json({ error: 'investigatorId, x e y numéricos são obrigatórios' });
    }
    const token = upsertTokenRecord({ id, investigatorId, x, y, sceneId });
    res.status(201).json({ success: true, token });
  } catch {
    res.status(500).json({ error: 'Erro ao criar token' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const token = updateTokenRecord(req.params.id, req.body || {});
    if (!token) {
      return res.status(404).json({ error: 'Token não encontrado' });
    }
    res.json({ success: true, token });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar token' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = deleteTokenById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Token não encontrado' });
    }
    res.json({ success: true, deletedId: req.params.id });
  } catch {
    res.status(500).json({ error: 'Erro ao remover token' });
  }
});

export default router;
