import { Router } from 'express';
import {
  getAllJournalEntries,
  getJournalEntryById,
  reorderJournalEntriesRecord,
  upsertJournalRecord,
  toggleJournalVisibilityRecord,
  deleteJournalEntryRecord,
} from '../services/journalService';

const router = Router();

router.get('/', (req, res) => {
  try {
    let entries = getAllJournalEntries();
    if (typeof req.query.category === 'string' && req.query.category) {
      entries = entries.filter((e) => e.category === req.query.category);
    }
    if (typeof req.query.sceneId === 'string') {
      entries = entries.filter((e) => e.sceneId === req.query.sceneId);
    }
    if (typeof req.query.visibleToPlayers === 'string') {
      const wantVisible = req.query.visibleToPlayers === 'true';
      entries = entries.filter((e) => e.visibleToPlayers === wantVisible);
    }
    res.json(entries);
  } catch {
    res.status(500).json({ error: 'Erro ao listar entradas do diário' });
  }
});

router.put('/reorder', (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds deve ser um array de IDs' });
    }
    reorderJournalEntriesRecord(orderedIds);
    res.json({ success: true, orderedIds });
  } catch {
    res.status(500).json({ error: 'Erro ao reordenar entradas do diário' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const entry = getJournalEntryById(req.params.id);
    if (!entry) {
      return res.status(404).json({ error: 'Registro do diário não encontrado' });
    }
    res.json(entry);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar registro do diário' });
  }
});

router.post('/', (req, res) => {
  try {
    if (!req.body?.title || !String(req.body.title).trim()) {
      return res.status(400).json({ error: 'Título é obrigatório' });
    }
    const saved = upsertJournalRecord(req.body);
    res.status(201).json({ success: true, entry: saved });
  } catch {
    res.status(500).json({ error: 'Erro ao criar entrada no diário' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const existing = getJournalEntryById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Registro do diário não encontrado' });
    }
    const merged = {
      ...existing,
      ...req.body,
      id: req.params.id,
      metadata:
        req.body?.metadata && typeof req.body.metadata === 'object'
          ? { ...existing.metadata, ...req.body.metadata }
          : existing.metadata,
    };
    const saved = upsertJournalRecord(merged);
    res.json({ success: true, entry: saved });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar entrada do diário' });
  }
});

router.patch('/:id/visibility', (req, res) => {
  try {
    const existing = getJournalEntryById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Registro do diário não encontrado' });
    }
    const updated = toggleJournalVisibilityRecord(
      req.params.id,
      Boolean(req.body?.visibleToPlayers),
      req.body?.announce !== false
    );
    res.json({ success: true, entry: updated });
  } catch {
    res.status(500).json({ error: 'Erro ao alterar visibilidade do registro' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = deleteJournalEntryRecord(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Registro do diário não encontrado' });
    }
    res.json({ success: true, deletedId: req.params.id });
  } catch {
    res.status(500).json({ error: 'Erro ao remover entrada do diário' });
  }
});

export default router;
