import { Router } from 'express';
import { emitToAll } from '../realtime';
import {
  getAllInvestigators,
  getInvestigatorById,
  reorderInvestigatorsRecord,
  upsertInvestigator,
  mergeAndUpdateInvestigator,
  deleteInvestigatorRecord,
} from '../services/investigatorService';
import { broadcastFullState } from '../services/worldService';

const router = Router();

router.get('/', (_req, res) => {
  try {
    res.json(getAllInvestigators());
  } catch {
    res.status(500).json({ error: 'Erro ao buscar investigadores' });
  }
});

router.put('/reorder', (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds deve ser um array de IDs' });
    }
    reorderInvestigatorsRecord(orderedIds);
    res.json({ success: true, orderedIds });
  } catch {
    res.status(500).json({ error: 'Erro ao reordenar investigadores' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const inv = getInvestigatorById(req.params.id);
    if (!inv) {
      return res.status(404).json({ error: 'Investigador não encontrado' });
    }
    res.json(inv);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar investigador' });
  }
});

router.post('/', (req, res) => {
  try {
    if (!req.body?.name || !String(req.body.name).trim()) {
      return res.status(400).json({ error: 'Nome do investigador é obrigatório' });
    }
    const saved = upsertInvestigator(req.body);
    emitToAll('investigator:updated', saved);
    res.json({ success: true, investigator: saved });
  } catch {
    res.status(500).json({ error: 'Erro ao salvar investigador' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const saved = mergeAndUpdateInvestigator(req.params.id, req.body || {});
    if (!saved) {
      return res.status(404).json({ error: 'Investigador não encontrado' });
    }
    res.json({ success: true, investigator: saved });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar investigador' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = deleteInvestigatorRecord(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Investigador não encontrado' });
    }
    broadcastFullState();
    res.json({ success: true, deletedId: req.params.id });
  } catch {
    res.status(500).json({ error: 'Erro ao remover investigador' });
  }
});

export default router;
