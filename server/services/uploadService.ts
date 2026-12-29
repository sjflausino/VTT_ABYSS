import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { UPLOADS_DIR, ensureServerDirectories } from '../config';

// Converte Base64 (Data URL) para arquivo físico permanente em /uploads
export const saveBase64Image = (dataUrl: string): string => {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
    return dataUrl;
  }
  try {
    ensureServerDirectories();
    const matches = dataUrl.match(/^data:([A-Za-z0-9-+/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return dataUrl;
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');

    let ext = 'png';
    if (mimeType.includes('jpeg') || mimeType.includes('jpg')) ext = 'jpg';
    else if (mimeType.includes('webp')) ext = 'webp';
    else if (mimeType.includes('svg')) ext = 'svg';
    else if (mimeType.includes('gif')) ext = 'gif';

    const filename = `img_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filePath, buffer);

    console.log(`[UPLOAD] Imagem salva fisicamente em disco: /uploads/${filename} (${buffer.length} bytes)`);
    return `/uploads/${filename}`;
  } catch (err) {
    console.error('[UPLOAD] Erro ao converter base64 para arquivo:', err);
    return dataUrl;
  }
};

export const listUploadedFiles = () => {
  const files = fs.existsSync(UPLOADS_DIR) ? fs.readdirSync(UPLOADS_DIR) : [];
  return files
    .filter((f) => !f.startsWith('.'))
    .map((filename) => {
      const fullPath = path.join(UPLOADS_DIR, filename);
      const stat = fs.statSync(fullPath);
      return {
        filename,
        url: `/uploads/${filename}`,
        sizeBytes: stat.size,
      };
    });
};

export const deleteUploadedFile = (rawFilename: string): string | null => {
  const safeName = path.basename(rawFilename);
  const fullPath = path.join(UPLOADS_DIR, safeName);
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  fs.unlinkSync(fullPath);
  return safeName;
};
