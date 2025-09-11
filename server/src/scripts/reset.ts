import { connectDb } from '../config/db';
import mongoose from 'mongoose';
import '../config/env';

async function reset() {
  await connectDb();
  const dbName = mongoose.connection.db.databaseName;
  await mongoose.connection.db.dropDatabase();
  console.log(`Dropped database: ${dbName}`);
  await mongoose.disconnect();
}

reset().then(() => process.exit(0)).catch((err) => {
  console.error(err);
  process.exit(1);
});


