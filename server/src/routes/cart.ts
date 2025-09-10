import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { CartModel } from '../models/Cart';

const router = Router();

// Get current user's cart
router.get('/', requireAuth, async (req, res) => {
  const userId = req.auth!.userId;
  const cart = await CartModel.findOne({ userId }).lean();
  res.json(cart || { userId, items: [] });
});

// Add item (or increase quantity)
router.post('/items', requireAuth, async (req, res) => {
  const userId = req.auth!.userId;
  const { productId, name, price, image, sellerId, quantity = 1 } = req.body as any;
  if (!productId || !name || !price || !image || !sellerId) return res.status(400).json({ message: 'Missing fields' });

  let cart = await CartModel.findOne({ userId });
  if (!cart) {
    cart = await CartModel.create({
      userId,
      items: [{ productId, name, price, image, sellerId, quantity }]
    });
    return res.status(201).json(cart);
  }

  const idx = cart.items.findIndex(i => i.productId === productId);
  if (idx >= 0) {
    cart.items[idx].quantity += quantity;
  } else {
    cart.items.push({ productId, name, price, image, sellerId, quantity });
  }
  await cart.save();
  res.status(201).json(cart);
});

// Update quantity
router.patch('/items/:productId', requireAuth, async (req, res) => {
  const userId = req.auth!.userId;
  const { productId } = req.params;
  const { quantity } = req.body as any;
  if (typeof quantity !== 'number' || quantity < 1) return res.status(400).json({ message: 'Invalid quantity' });
  const cart = await CartModel.findOneAndUpdate(
    { userId, 'items.productId': productId },
    { $set: { 'items.$.quantity': quantity } },
    { new: true }
  );
  if (!cart) return res.status(404).json({ message: 'Item not found' });
  res.json(cart);
});

// Remove item
router.delete('/items/:productId', requireAuth, async (req, res) => {
  const userId = req.auth!.userId;
  const { productId } = req.params;
  const cart = await CartModel.findOne({ userId });
  if (!cart) return res.status(204).send();
  cart.items = cart.items.filter(i => i.productId !== productId);
  await cart.save();
  res.status(204).send();
});

// Clear cart
router.delete('/', requireAuth, async (req, res) => {
  const userId = req.auth!.userId;
  await CartModel.findOneAndUpdate({ userId }, { $set: { items: [] } }, { new: true, upsert: true });
  res.status(204).send();
});

export default router;


