import mongoose, { Schema } from 'mongoose';

export type ProductDoc = mongoose.Document & {
  name: string;
  price: number;
  image: string;
  rating: number;
  reviews: number;
  sellerId: string;
  category: string;
  stockCount: number;
};

const ProductSchema = new Schema<ProductDoc>({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  rating: { type: Number, required: true },
  reviews: { type: Number, required: true },
  sellerId: { type: String, required: true },
  category: { type: String, required: true },
  stockCount: { type: Number, required: true },
}, { timestamps: true });

export const ProductModel = mongoose.model<ProductDoc>('Product', ProductSchema);


