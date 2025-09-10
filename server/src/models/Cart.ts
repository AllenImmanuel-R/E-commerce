import mongoose, { Schema } from 'mongoose';

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  sellerId: string;
};

export type CartDoc = mongoose.Document & {
  userId: string;
  items: CartItem[];
  updatedAt: Date;
};

const CartSchema = new Schema<CartDoc>({
  userId: { type: String, required: true, unique: true, index: true },
  items: [{
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    sellerId: { type: String, required: true },
  }],
}, { timestamps: true });

export const CartModel = mongoose.model<CartDoc>('Cart', CartSchema);


