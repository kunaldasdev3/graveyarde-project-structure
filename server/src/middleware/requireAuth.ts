import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { readDb } from '../config/localDb.js';

const JWT_SECRET = process.env.JWT_SECRET || 'graveyarde_super_secret_local_key_2026';

export interface AuthPayload {
  uid: string;
  email: string;
  username: string;
  fullName: string;
  role: 'user' | 'admin';
  sessionId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Authentication required. Please sign in.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    if (decoded.sessionId) {
      const db = readDb();
      const user = db.users.find((u) => u.uid === decoded.uid);
      if (user && user.activeSessions.length > 0) {
        const stillValid = user.activeSessions.some((s) => s.sessionId === decoded.sessionId);
        if (!stillValid) {
          res.status(401).json({ message: 'Session was logged out. Please sign in again.' });
          return;
        }
      }
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid session token.' });
  }
}