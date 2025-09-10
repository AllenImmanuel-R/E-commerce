import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export type AuthPayload = {
  userId: string;
  role: 'buyer' | 'seller';
};

declare module 'express-serve-static-core' {
  interface Request {
    auth?: AuthPayload;
  }
}

const JWT_SECRET = env.jwtSecret;

export const signToken = (payload: AuthPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

export const verifyToken = (token: string): AuthPayload => {
  return jwt.verify(token, JWT_SECRET) as AuthPayload;
};

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing or invalid Authorization header' });
  }
  const token = header.slice('Bearer '.length);
  try {
    const payload = verifyToken(token);
    req.auth = payload;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const requireRole = (role: 'buyer' | 'seller') => (req: Request, res: Response, next: NextFunction) => {
  if (!req.auth) return res.status(401).json({ message: 'Unauthorized' });
  if (req.auth.role !== role) return res.status(403).json({ message: 'Forbidden' });
  next();
};


