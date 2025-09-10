import mongoose, { Schema } from 'mongoose';

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  sellerId: string;
};

export type OrderDoc = mongoose.Document & {
  userId: string;
  items: OrderItem[];
  total: number;
  status: 'processing' | 'completed' | 'failed';
};

const OrderSchema = new Schema<OrderDoc>({
  userId: { type: String, required: true, index: true },
  items: [{
    id: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    sellerId: { type: String, required: true },
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'completed' },
}, { timestamps: true });

export const OrderModel = mongoose.model<OrderDoc>('Order', OrderSchema);


