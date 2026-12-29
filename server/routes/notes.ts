import { Router } from 'express';
import {
  getAllNotes,
  getNoteById,
  upsertNoteAndBroadcast,
  updateNoteRecord,
  deleteNoteAndBroadcast,
} from '../services/boardService';

const router = Router();

router.get('/', (_req, res) => {
  try {
    res.json(getAllNotes());
  } catch {
    res.status(500).json({ error: 'Erro ao buscar notas de investigação' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const note = getNoteById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Nota não encontrada' });
    }
    res.json(note);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar nota' });
  }
});

router.post('/', (req, res) => {
  try {
    const note = upsertNoteAndBroadcast(req.body || {});
    res.json({ success: true, note });
  } catch {
    res.status(500).json({ error: 'Erro ao salvar nota' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const updated = updateNoteRecord(req.params.id, req.body || {});
    if (!updated) {
      return res.status(404).json({ error: 'Nota não encontrada' });
    }
    res.json({ success: true, note: updated });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar nota' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    deleteNoteAndBroadcast(req.params.id);
    res.json({ success: true, deletedId: req.params.id });
  } catch {
    res.status(500).json({ error: 'Erro ao remover nota' });
  }
});

export default router;
