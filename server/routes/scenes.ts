import { Router } from 'express';
import {
  getAllScenes,
  getSceneById,
  reorderScenesRecord,
  upsertSceneRecord,
  toggleSceneVisibilityRecord,
  deleteSceneRecord,
} from '../services/sceneService';
import { getActiveSceneId, setActiveSceneIdRecord } from '../services/settingsService';

const router = Router();

router.get('/', (_req, res) => {
  try {
    res.json(getAllScenes());
  } catch {
    res.status(500).json({ error: 'Erro ao listar cenas' });
  }
});

router.get('/active', (_req, res) => {
  try {
    const activeSceneId = getActiveSceneId();
    const scene = getSceneById(activeSceneId);
    res.json({ activeSceneId, scene });
  } catch {
    res.status(500).json({ error: 'Erro ao consultar cena ativa' });
  }
});

router.put('/active', (req, res) => {
  try {
    const { sceneId } = req.body;
    if (!sceneId) {
      return res.status(400).json({ error: 'sceneId é obrigatório' });
    }
    const target = getSceneById(sceneId);
    if (!target) {
      return res.status(404).json({ error: 'Cena não encontrada' });
    }
    setActiveSceneIdRecord(sceneId);
    res.json({ success: true, activeSceneId: sceneId, scene: target });
  } catch {
    res.status(500).json({ error: 'Erro ao definir cena ativa' });
  }
});

router.put('/reorder', (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds deve ser um array de IDs' });
    }
    reorderScenesRecord(orderedIds);
    res.json({ success: true, orderedIds });
  } catch {
    res.status(500).json({ error: 'Erro ao reordenar cenas' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const scene = getSceneById(req.params.id);
    if (!scene) {
      return res.status(404).json({ error: 'Cena não encontrada' });
    }
    res.json(scene);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar cena' });
  }
});

router.post('/', (req, res) => {
  try {
    if (!req.body?.name || !String(req.body.name).trim()) {
      return res.status(400).json({ error: 'Nome da cena é obrigatório' });
    }
    const saved = upsertSceneRecord(req.body);
    res.status(201).json({ success: true, scene: saved });
  } catch {
    res.status(500).json({ error: 'Erro ao criar cena' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const existing = getSceneById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Cena não encontrada' });
    }
    const saved = upsertSceneRecord({ ...existing, ...req.body, id: req.params.id });
    res.json({ success: true, scene: saved });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar cena' });
  }
});

router.patch('/:id/visibility', (req, res) => {
  try {
    const updated = toggleSceneVisibilityRecord(
      req.params.id,
      Boolean(req.body?.visibleToPlayers),
      req.body?.announce !== false
    );
    if (!updated) {
      return res.status(404).json({ error: 'Cena não encontrada' });
    }
    res.json({ success: true, scene: updated });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar visibilidade da cena' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = deleteSceneRecord(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Cena não encontrada' });
    }
    res.json({ success: true, deletedId: req.params.id });
  } catch {
    res.status(500).json({ error: 'Erro ao excluir cena' });
  }
});

export default router;
