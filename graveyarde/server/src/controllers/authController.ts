import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { readDb, writeDb, DbUser } from '../config/localDb.js';
import { env } from '../config/env.js';

function signUserToken(user: DbUser): string {
  return jwt.sign(
    {
      uid: user.uid,
      email: user.email,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function registerUser(req: Request, res: Response): Promise<void> {
  const { fullName, username, email, password, bio, skills } = req.body;

  if (!fullName || !username || !email || !password) {
    res.status(400).json({ message: 'Full name, username, email, and password are required.' });
    return;
  }

  const db = readDb();
  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedUsername = String(username).trim().toLowerCase();

  if (db.users.some((u) => u.email === normalizedEmail)) {
    res.status(409).json({ message: 'An account with this email already exists.' });
    return;
  }

  if (db.users.some((u) => u.username === normalizedUsername)) {
    res.status(409).json({ message: 'This username is already taken.' });
    return;
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  const newUser: DbUser = {
    uid: crypto.randomUUID(),
    email: normalizedEmail,
    username: normalizedUsername,
    fullName: String(fullName).trim(),
    passwordHash,
    bio: bio ? String(bio).trim() : '',
    skills: Array.isArray(skills) ? skills : [],
    role: 'user',
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDb(db);

  const token = signUserToken(newUser);
  const { passwordHash: _, ...safeUser } = newUser;

  res.status(201).json({ token, user: safeUser });
}

export async function loginUser(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' });
    return;
  }

  const db = readDb();
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = db.users.find((u) => u.email === normalizedEmail);

  if (!user) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  const isMatch = await bcrypt.compare(String(password), user.passwordHash);
  if (!isMatch) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  const token = signUserToken(user);
  const { passwordHash: _, ...safeUser } = user;

  res.json({ token, user: safeUser });
}

export function getMe(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const db = readDb();
  const user = db.users.find((u) => u.uid === req.user!.uid);
  if (!user) {
    res.status(404).json({ message: 'User not found.' });
    return;
  }

  const { passwordHash: _, ...safeUser } = user;
  res.json({ user: safeUser });
}