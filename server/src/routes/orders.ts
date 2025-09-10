import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { OrderModel } from '../models/Order';

const router = Router();

router.post('/', requireAuth, async (req, res) => {
  const { userId, items, total } = req.body as { userId: string; items: any[]; total: number };
  const order = await OrderModel.create({ userId, items, total, status: 'completed' });
  res.status(201).json(order);
});

router.get('/user/:userId', requireAuth, async (req, res) => {
  const items = await OrderModel.find({ userId: req.params.userId }).lean();
  res.json(items);
});

export default router;


