import type { NextFunction, Request, Response } from 'express';

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  console.error('[SERVER] Erro não tratado:', err);
  const message = err instanceof Error && err.message ? err.message : 'Erro interno do servidor';
  res.status(500).json({ error: message });
};
