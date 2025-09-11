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
  description?: string;
  tags?: string[];
  reviewDetails?: Array<{
    user: string;
    rating: number;
    comment: string;
    createdAt: Date;
  }>;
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
  description: { type: String },
  tags: [{ type: String }],
  reviewDetails: [{
    user: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

export const ProductModel = mongoose.model<ProductDoc>('Product', ProductSchema);


