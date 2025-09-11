import { Router } from 'express';
import { ProductModel } from '../models/Product';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// products are imported from the in-memory store

function generateReviews(name: string, category: string) {
  const baseComments: string[] = [];
  const lower = name.toLowerCase();
  if (category === 'Electronics') {
    if (lower.includes('cable') || lower.includes('usb')) {
      baseComments.push(
        'Transfers data quickly and feels durable.',
        'Charges my phone fast; solid build.',
        'Exactly the length I needed. Works great.',
      );
    } else if (lower.includes('headphone') || lower.includes('earbud')) {
      baseComments.push(
        'Great sound and comfortable for long use.',
        'Noise cancellation is impressive at this price.',
        'Battery life easily lasts a full day.',
      );
    } else {
      baseComments.push('Quality product and good value.');
    }
  } else if (category === 'Fashion') {
    baseComments.push('Fits true to size and feels premium.', 'Fabric is breathable and comfy.');
  } else if (category === 'Home & Garden') {
    baseComments.push('Looks great at home and easy to clean.', 'Solid construction and simple setup.');
  } else if (category === 'Sports') {
    baseComments.push('Sturdy and lightweight; perfect for workouts.');
  } else if (category === 'Food') {
    baseComments.push('Fresh taste and great packaging.', 'Would definitely buy again.');
  } else if (category === 'Books') {
    baseComments.push('Informative and well written.');
  }

  const count = Math.max(3, Math.min(6, 3 + (name.length % 3)));
  const reviews = Array.from({ length: count }).map((_, i) => ({
    user: `user${i + 1}@demo.com`,
    rating: 4 - (i % 3 === 2 ? 1 : 0),
    comment: baseComments[i % baseComments.length] || 'Great product at a fair price.',
    createdAt: new Date(Date.now() - (i + 2) * 86400000),
  }));
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  return { reviews, average: Math.round(avg * 10) / 10 };
}

function inferCategory(input: string): string {
  const text = (input || '').toLowerCase();
  const tests: Array<{ cat: string; keywords: string[] }> = [
    { cat: 'Electronics', keywords: ['usb', 'cable', 'charger', 'headphone', 'earbud', 'monitor', 'laptop', 'ssd', 'webcam', 'keyboard', 'mouse', 'smart', 'bluetooth'] },
    { cat: 'Fashion', keywords: ['shirt', 'jeans', 'dress', 'hoodie', 'sneaker', 'belt', 'watch', 'sunglass', 'cotton', 'linen'] },
    { cat: 'Home & Garden', keywords: ['lamp', 'diffuser', 'planter', 'kettle', 'pan', 'pillow', 'vacuum', 'curtain', 'kitchen', 'garden'] },
    { cat: 'Sports', keywords: ['running', 'fitness', 'yoga', 'dumbbell', 'helmet', 'ball', 'racket', 'gym', 'hiking'] },
    { cat: 'Food', keywords: ['coffee', 'tea', 'chocolate', 'granola', 'olive oil', 'sauce', 'pasta', 'protein', 'mango', 'peanut'] },
    { cat: 'Books', keywords: ['book', 'guide', 'manual', 'cookbook', 'edition', 'handbook'] },
  ];
  for (const t of tests) {
    if (t.keywords.some(k => text.includes(k))) return t.cat;
  }
  return 'General';
}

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
  const { name, price, image, category, stockCount = 0, description, tags } = req.body as any;
  if (!name || !price || !image) return res.status(400).json({ message: 'Missing fields' });
  const generated = generateReviews(name, category);
  const autoCategory = category && category !== 'General'
    ? category
    : inferCategory(`${name} ${description || ''}`);
  const created = await ProductModel.create({
    name,
    price,
    image,
    rating: generated.average,
    reviews: generated.reviews.length,
    sellerId: req.auth!.userId,
    category: autoCategory,
    stockCount,
    description,
    tags,
    reviewDetails: generated.reviews,
  });
  res.status(201).json(created);
});

export default router;


