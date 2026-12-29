import path from 'path';
import os from 'os';
import fs from 'fs';

export const IS_DEV = process.env.NODE_ENV !== 'production';
export const PORT = Number(process.env.PORT || 3000);
export const JSON_BODY_LIMIT = '50mb';
export const SOCKET_MAX_HTTP_BUFFER_SIZE = 5e7; // 50 MB
export const DEFAULT_SCENE_ID = 'scene-corbitt-tactical';
export const DEFAULT_SESSION_ID = 'session-04';
export const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 dias

export const PROJECT_ROOT = path.resolve(__dirname, '..');

export const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
export const DIST_DIR = path.join(PROJECT_ROOT, 'dist');
export const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');

// Em dev, salva os bancos na raiz do projeto. Em produção, salva na pasta do usuário do SO.
export const DB_DIR = IS_DEV ? process.cwd() : path.join(os.homedir(), '.abyssal-vtt');
export const WORLDS_DIR = path.join(DB_DIR, 'worlds');
export const REGISTRY_PATH = path.join(WORLDS_DIR, 'registry.json');

export const ensureServerDirectories = () => {
  for (const dir of [UPLOADS_DIR, DB_DIR, WORLDS_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
};
