import { Router } from 'express';
import { ProductModel } from '../models/Product';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// products are imported from the in-memory store

router.get('/', async (_req, res) => {
  const items = await ProductModel.find().lean();
  res.json({ items });
});

router.get('/:id', async (req, res) => {
  const product = await ProductModel.findById(req.params.id).lean();
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

router.post('/', requireAuth, requireRole('seller'), async (req, res) => {
  const { name, price, image, category = 'General', stockCount = 0 } = req.body as any;
  if (!name || !price || !image) return res.status(400).json({ message: 'Missing fields' });
  const created = await ProductModel.create({
    name,
    price,
    image,
    rating: 0,
    reviews: 0,
    sellerId: req.auth!.userId,
    category,
    stockCount,
  });
  res.status(201).json(created);
});

export default router;


