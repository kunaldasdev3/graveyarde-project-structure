import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { readDb, writeDb, DbUser } from '../config/localDb.js';

const JWT_SECRET = process.env.JWT_SECRET || 'graveyarde_super_secret_local_key_2026';

function detectDeviceType(userAgent: string): 'mobile' | 'pc' {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)
    ? 'mobile'
    : 'pc';
}

function signPersistentToken(user: DbUser, sessionId: string): string {
  // No expiration: stays permanently logged in until user explicitly clicks Log Out
  return jwt.sign(
    {
      uid: user.uid,
      email: user.email,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      sessionId,
    },
    JWT_SECRET
  );
}

export async function registerUser(req: Request, res: Response): Promise<void> {
  const { fullName, username, email, password, bio, skills } = req.body;

  if (!fullName || !username || !email || !password) {
    res.status(400).json({ message: 'Please fill in Full Name, Username, Email, and Password.' });
    return;
  }

  if (String(password).length < 6) {
    res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    return;
  }

  const db = readDb();
  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedUsername = String(username).trim().replace(/^@/, '').toLowerCase();

  if (db.users.some((u) => u.email === normalizedEmail)) {
    res.status(409).json({ message: 'This email is already registered. Please sign in instead.' });
    return;
  }

  if (db.users.some((u) => u.username === normalizedUsername)) {
    res.status(409).json({ message: `Username "@${normalizedUsername}" is already taken.` });
    return;
  }

  const deviceType = detectDeviceType(req.headers['user-agent'] || '');
  const sessionId = crypto.randomUUID();
  const passwordHash = await bcrypt.hash(String(password), 10);

  const newUser: DbUser = {
    uid: crypto.randomUUID(),
    email: normalizedEmail,
    username: normalizedUsername,
    fullName: String(fullName).trim(),
    passwordHash,
    bio: bio ? String(bio).trim() : '',
    skills: Array.isArray(skills) ? skills : [],
    followers: [],
    following: [],
    activeSessions: [
      {
        sessionId,
        deviceType,
        deviceLabel: deviceType === 'mobile' ? 'Mobile Device' : 'PC / Web Browser',
        createdAt: new Date().toISOString(),
      },
    ],
    role: 'user',
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDb(db);

  const token = signPersistentToken(newUser, sessionId);
  const { passwordHash: _, ...safeUser } = newUser;

  res.status(201).json({ token, user: safeUser });
}

export async function loginUser(req: Request, res: Response): Promise<void> {
  const identifier = req.body.identifier || req.body.email;
  const { password } = req.body;

  if (!identifier || !String(identifier).trim()) {
    res.status(400).json({ message: 'Login failed: Please enter your Email or Username.' });
    return;
  }

  if (!password) {
    res.status(400).json({ message: 'Login failed: Please enter your Password.' });
    return;
  }

  const db = readDb();
  const cleanId = String(identifier).trim().replace(/^@/, '').toLowerCase();

  const user = db.users.find(
    (u) => u.email.toLowerCase() === cleanId || u.username.toLowerCase() === cleanId
  );

  if (!user) {
    res.status(404).json({
      message: `Login failed: No account found matching "${identifier}". Check your Email/Username or create an account.`,
    });
    return;
  }

  const isMatch = await bcrypt.compare(String(password), user.passwordHash);
  if (!isMatch) {
    res.status(401).json({
      message: 'Login failed: Incorrect password entered. Click the eye icon to verify your password.',
    });
    return;
  }

  // Allow 1 Mobile + 1 PC simultaneously. If logging in again on the same device type, refresh that slot cleanly.
  const deviceType = detectDeviceType(req.headers['user-agent'] || '');
  const otherDeviceSessions = user.activeSessions.filter((s) => s.deviceType !== deviceType);

  const sessionId = crypto.randomUUID();
  user.activeSessions = [
    ...otherDeviceSessions,
    {
      sessionId,
      deviceType,
      deviceLabel: deviceType === 'mobile' ? 'Mobile Device' : 'PC / Web Browser',
      createdAt: new Date().toISOString(),
    },
  ];
  writeDb(db);

  const token = signPersistentToken(user, sessionId);
  const { passwordHash: _, ...safeUser } = user;

  res.json({ token, user: safeUser });
}

export function logoutSession(req: Request, res: Response): void {
  if (!req.user) {
    res.json({ success: true });
    return;
  }

  const db = readDb();
  const user = db.users.find((u) => u.uid === req.user!.uid);
  if (user) {
    if (req.user.sessionId) {
      user.activeSessions = user.activeSessions.filter((s) => s.sessionId !== req.user!.sessionId);
    } else {
      user.activeSessions = [];
    }
    writeDb(db);
  }
  res.json({ success: true });
}

export function getMe(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const user = db.users.find((u) => u.uid === req.user!.uid);
  if (!user) {
    res.status(404).json({ message: 'User account not found.' });
    return;
  }

  const { passwordHash: _, ...safeUser } = user;
  res.json({ user: safeUser });
}