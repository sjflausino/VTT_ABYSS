import { Router } from 'express';
import {
  getWorldsOverview,
  createWorldAndBroadcast,
  switchWorldAndBroadcast,
  updateWorldAndNotify,
  clearWorldChatHistory,
  exportWorldBackupById,
  deleteWorldAndBroadcast,
} from '../services/worldService';

const router = Router();

router.get('/', (_req, res) => {
  try {
    res.json(getWorldsOverview());
  } catch (error) {
    console.error('[WORLDS] Erro ao listar mesas:', error);
    res.status(500).json({ error: 'Erro ao listar mesas' });
  }
});

router.post('/switch', (req, res, next) => {
  try {
    const overview = switchWorldAndBroadcast(req.body?.worldId);
    res.json({ success: true, ...overview });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res) => {
  try {
    const { worlds } = getWorldsOverview();
    const world = worlds.find((w) => w.id === req.params.id);
    if (!world) {
      return res.status(404).json({ error: 'Mesa não encontrada' });
    }
    res.json(world);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar mesa' });
  }
});

router.post('/', (req, res, next) => {
  try {
    const overview = createWorldAndBroadcast(req.body || {});
    res.status(201).json({ success: true, ...overview });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const overview = updateWorldAndNotify(req.params.id, req.body || {});
    res.json({ success: true, ...overview });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/history', (req, res, next) => {
  try {
    const overview = clearWorldChatHistory(req.params.id);
    res.json({ success: true, ...overview });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/export', (req, res, next) => {
  try {
    res.json(exportWorldBackupById(req.params.id));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const overview = deleteWorldAndBroadcast(req.params.id);
    res.json({ success: true, ...overview });
  } catch (err) {
    next(err);
  }
});

export default router;
