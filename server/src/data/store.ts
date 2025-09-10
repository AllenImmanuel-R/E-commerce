export type User = {
  id: string;
  email: string;
  name: string;
  role: 'buyer' | 'seller';
  passwordHash: string;
  avatar: string;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  rating: number;
  reviews: number;
  sellerId: string;
  category: string;
  stockCount: number;
};

export type Order = {
  id: string;
  userId: string;
  items: Array<{ id: string; name: string; price: number; quantity: number; sellerId: string }>;
  total: number;
  status: 'processing' | 'completed' | 'failed';
  createdAt: string;
};

export const users = new Map<string, User>();
export const products: Product[] = [
  { id: '1', name: 'Wireless Headphones', price: 199.99, image: 'https://images.unsplash.com/photo-1518442362160-438f36896a9b?w=400&h=400&fit=crop', rating: 4.5, reviews: 120, sellerId: 's1', category: 'Electronics', stockCount: 15 },
  { id: '2', name: 'Wireless Earbuds Pro', price: 159.99, image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400&h=400&fit=crop', rating: 4.7, reviews: 89, sellerId: 's2', category: 'Electronics', stockCount: 35 },
  { id: '3', name: 'USB-C Charging Cable', price: 24.99, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop', rating: 4.5, reviews: 203, sellerId: 's3', category: 'Accessories', stockCount: 100 }
];
export const orders: Order[] = [];


