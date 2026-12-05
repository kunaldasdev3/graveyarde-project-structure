import { Request, Response } from 'express';

export function notImplemented(_req: Request, res: Response): void {
  res.status(501).json({ message: 'Endpoint not implemented yet.' });
}