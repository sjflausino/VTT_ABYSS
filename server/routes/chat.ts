import { Router } from 'express';
import {
  getAllChatMessages,
  getChatMessageById,
  createChatMessage,
  updateChatMessage,
  deleteChatMessageById,
  clearAllChatLogs,
} from '../services/chatService';
import { broadcastFullState } from '../services/worldService';

const router = Router();

router.get('/', (req, res) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 200;
    res.json(getAllChatMessages(limit));
  } catch {
    res.status(500).json({ error: 'Erro ao buscar histórico de chat' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const message = getChatMessageById(req.params.id);
    if (!message) {
      return res.status(404).json({ error: 'Mensagem não encontrada' });
    }
    res.json(message);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar mensagem' });
  }
});

router.post('/', (req, res) => {
  try {
    const { id, sender, content, isRoll, sessionId } = req.body || {};
    if (!content || !String(content).trim()) {
      return res.status(400).json({ error: 'Conteúdo da mensagem é obrigatório' });
    }
    const message = createChatMessage({ id, sender, content, isRoll, sessionId });
    res.status(201).json({ success: true, message });
  } catch {
    res.status(500).json({ error: 'Erro ao enviar mensagem ao chat' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const message = updateChatMessage(req.params.id, req.body || {});
    if (!message) {
      return res.status(404).json({ error: 'Mensagem não encontrada' });
    }
    broadcastFullState();
    res.json({ success: true, message });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar mensagem de chat' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = deleteChatMessageById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Mensagem não encontrada' });
    }
    broadcastFullState();
    res.json({ success: true, deletedId: req.params.id });
  } catch {
    res.status(500).json({ error: 'Erro ao remover mensagem' });
  }
});

router.delete('/', (_req, res) => {
  try {
    clearAllChatLogs();
    broadcastFullState();
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Erro ao limpar histórico de chat' });
  }
});

export default router;
