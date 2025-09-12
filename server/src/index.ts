import express from 'express';
import cors from 'cors';
import { connectDb } from './config/db';
import { env } from './config/env';

import authRouter from './routes/auth';
import productsRouter from './routes/products';
import ordersRouter from './routes/orders';
import uploadRouter from './routes/upload';
import cartRouter from './routes/cart';
import usersRouter from './routes/users';
import { errorHandler, notFound } from './middleware/errors';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', authRouter);
app.use('/products', productsRouter);
app.use('/orders', ordersRouter);
app.use('/upload', uploadRouter);
app.use('/cart', cartRouter);
app.use('/users', usersRouter);
app.use('/uploads', express.static('server/uploads'));

app.use(notFound);
app.use(errorHandler);

connectDb().then(() => {
  app.listen(env.port, () => {
    console.log(`API server listening on http://localhost:${env.port}`);
  });
}).catch((err) => {
  console.error('Failed to connect to MongoDB', err);
  process.exit(1);
});


