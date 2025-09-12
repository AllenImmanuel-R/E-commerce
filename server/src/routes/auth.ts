import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { signToken, requireAuth } from '../middleware/auth';
import { UserModel } from '../models/User';

const router = Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  const user = await UserModel.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const token = signToken({ userId: user.id, role: user.role });
  const { passwordHash, ...safeUser } = user.toObject();
  res.json({ user: safeUser, token });
});

router.post('/register', async (req, res) => {
  try {
    const { email, name, role, password } = req.body as { email: string; name: string; role: 'buyer' | 'seller'; password: string };
    if (!email || !password || !name || !role) return res.status(400).json({ message: 'Missing fields' });
    const exists = await UserModel.exists({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      email,
      name,
      role,
      passwordHash,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
    });
    const token = signToken({ userId: user.id, role: user.role });
    const { passwordHash: _ph, ...safeUser } = user.toObject();
    res.status(201).json({ user: safeUser, token });
  } catch (err: any) {
    // Handle common mongoose duplicate key error
    if (err?.code === 11000) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    // Mongoose validation error
    if (err?.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    // Log useful info for debugging in development
    // eslint-disable-next-line no-console
    console.error('Register route error:', err, 'request body:', req.body);
    res.status(500).json({ message: err?.message || 'Internal server error' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await UserModel.findById(req.auth!.userId).lean();
  if (!user) return res.status(404).json({ message: 'User not found' });
  // Omit passwordHash if present
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...safeUser } = user as any;
  res.json({ user: safeUser });
});

router.post('/logout', (_req, res) => {
  res.status(204).send();
});

export default router;


