import mongoose, { Schema } from 'mongoose';

export type UserDoc = mongoose.Document & {
  email: string;
  name: string;
  role: 'buyer' | 'seller';
  passwordHash: string;
  avatar: string;
};

const UserSchema = new Schema<UserDoc>({
  email: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['buyer', 'seller'], required: true },
  passwordHash: { type: String, required: true },
  avatar: { type: String, required: true },
}, { timestamps: true });

export const UserModel = mongoose.model<UserDoc>('User', UserSchema);


