import mongoose from 'mongoose';
import { seedDatabase } from '../seeds/seed';

let isConnected = false;
let isInMemoryFallback = false;

function redactMongoUri(uri: string): string {
  return uri.replace(/\/\/([^:/@]+):([^@]+)@/, '//$1:***@');
}

export async function connectDatabase(): Promise<boolean> {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_wall_paint_visualizer';

  try {
    mongoose.set('strictQuery', false);
    console.log(`[Database] Attempting MongoDB connection to: ${redactMongoUri(uri)}`);

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });

    isConnected = true;
    isInMemoryFallback = false;
    console.log('[Database] MongoDB connected successfully via Mongoose.');

    // Seed database with sample colors, patterns and admin user
    await seedDatabase();
    return true;
  } catch (error: any) {
    console.warn(`[Database] MongoDB server not reachable (${error.message}).`);
    console.log('[Database] Activating integrated document store fallback so application remains 100% operational.');
    isConnected = false;
    isInMemoryFallback = true;

    // Seed in-memory store
    await seedDatabase();
    return false;
  }
}

export function getDatabaseStatus() {
  return {
    connected: isConnected,
    mode: isConnected ? 'mongodb' : 'embedded-store',
  };
}
