import { connectDb } from '../config/db';
import { ProductModel } from '../models/Product';
import { UserModel } from '../models/User';
import bcrypt from 'bcryptjs';

async function main() {
  await connectDb();
  // Ensure demo users
  const demoPassword = await bcrypt.hash('demo123', 10);
  const seller = await UserModel.findOneAndUpdate(
    { email: 'seller@demo.com' },
    {
      $setOnInsert: {
        email: 'seller@demo.com',
        name: 'Demo Seller',
        role: 'seller',
        passwordHash: demoPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=seller@demo.com'
      }
    },
    { new: true, upsert: true }
  );
  await UserModel.findOneAndUpdate(
    { email: 'buyer@demo.com' },
    {
      $setOnInsert: {
        email: 'buyer@demo.com',
        name: 'Demo Buyer',
        role: 'buyer',
        passwordHash: demoPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=buyer@demo.com'
      }
    },
    { new: true, upsert: true }
  );

  const count = await ProductModel.countDocuments();
  if (count === 0) {
    await ProductModel.insertMany([
      { name: 'Wireless Headphones', price: 199.99, image: 'https://images.unsplash.com/photo-1518442362160-438f36896a9b?w=400&h=400&fit=crop', rating: 4.5, reviews: 120, sellerId: seller.id, category: 'Electronics', stockCount: 15 },
      { name: 'Wireless Earbuds Pro', price: 159.99, image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400&h=400&fit=crop', rating: 4.7, reviews: 89, sellerId: seller.id, category: 'Electronics', stockCount: 35 },
      { name: 'USB-C Charging Cable', price: 24.99, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop', rating: 4.5, reviews: 203, sellerId: seller.id, category: 'Accessories', stockCount: 100 },
      { name: 'Modern Desk Lamp', price: 89.99, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop', rating: 4.3, reviews: 54, sellerId: seller.id, category: 'Home & Garden', stockCount: 20 },
      { name: 'Smart Fitness Watch', price: 199.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', rating: 4.6, reviews: 210, sellerId: seller.id, category: 'Electronics', stockCount: 40 },
      { name: 'Organic Cotton T-Shirt', price: 29.99, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop', rating: 4.2, reviews: 76, sellerId: seller.id, category: 'Fashion', stockCount: 120 },
      { name: 'Running Shoes', price: 129.99, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop', rating: 4.4, reviews: 145, sellerId: seller.id, category: 'Sports', stockCount: 60 },
      { name: 'Artisan Coffee Beans', price: 24.99, image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop', rating: 4.9, reviews: 67, sellerId: seller.id, category: 'Food', stockCount: 200 }
    ]);
    console.log('Seeded demo users and products under demo seller.');
  } else {
    console.log(`Products already seeded: ${count}`);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


