import { Router } from 'express';
import {
  getAllSettings,
  getSettingByKey,
  upsertSettingByKey,
  deleteSettingByKey,
} from '../services/settingsService';
import { saveBase64Image, listUploadedFiles, deleteUploadedFile } from '../services/uploadService';

const router = Router();

// ============================================================================
// CONFIGURAÇÕES DA MESA (/api/settings)
// ============================================================================
router.get('/settings', (_req, res) => {
  try {
    res.json(getAllSettings());
  } catch {
    res.status(500).json({ error: 'Erro ao buscar configurações' });
  }
});

router.get('/settings/:key', (req, res) => {
  try {
    const row = getSettingByKey(req.params.key);
    if (!row) {
      return res.status(404).json({ error: 'Configuração não encontrada' });
    }
    res.json(row);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar configuração' });
  }
});

router.put('/settings/:key', (req, res) => {
  try {
    const saved = upsertSettingByKey(req.params.key, req.body?.value);
    res.json({ success: true, ...saved });
  } catch {
    res.status(500).json({ error: 'Erro ao salvar configuração' });
  }
});

router.delete('/settings/:key', (req, res) => {
  try {
    const deleted = deleteSettingByKey(req.params.key);
    if (!deleted) {
      return res.status(404).json({ error: 'Configuração não encontrada' });
    }
    res.json({ success: true, deletedKey: req.params.key });
  } catch {
    res.status(500).json({ error: 'Erro ao remover configuração' });
  }
});

// ============================================================================
// UPLOADS DE IMAGENS (/api/uploads e /api/upload)
// ============================================================================
router.get('/uploads', (_req, res) => {
  try {
    res.json(listUploadedFiles());
  } catch {
    res.status(500).json({ error: 'Erro ao listar arquivos de upload' });
  }
});

router.post('/upload', (req, res) => {
  try {
    const { image } = req.body || {};
    if (!image) {
      return res.status(400).json({ error: 'Nenhuma imagem fornecida' });
    }
    const fileUrl = saveBase64Image(image);
    res.json({ success: true, url: fileUrl });
  } catch (error) {
    console.error('[API/UPLOAD] Erro no upload:', error);
    res.status(500).json({ error: 'Falha no processamento da imagem' });
  }
});

router.delete('/upload/:filename', (req, res) => {
  try {
    const deletedFilename = deleteUploadedFile(req.params.filename);
    if (!deletedFilename) {
      return res.status(404).json({ error: 'Arquivo não encontrado' });
    }
    res.json({ success: true, deletedFilename });
  } catch {
    res.status(500).json({ error: 'Erro ao remover arquivo' });
  }
});

export default router;
