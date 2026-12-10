import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the provided connection URI.
 */
export async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is missing. Copy server/.env.example to server/.env and set MONGO_URI.');
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}
