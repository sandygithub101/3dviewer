import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

// Local storage fallback path when MongoDB is not connected
const DATA_DIR = path.resolve(process.cwd(), 'data');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const MODELS_FILE = path.join(DATA_DIR, 'models.json');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let isMongoConnected = false;

export async function connectDB(): Promise<boolean> {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    console.log('[Database] No MONGODB_URI provided in environment. Using robust local JSON database engine.');
    return false;
  }

  try {
    console.log('[Database] Connecting to MongoDB...');
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 4000,
    });
    isMongoConnected = true;
    console.log('[Database] Successfully connected to MongoDB cluster.');
    return true;
  } catch (err: any) {
    console.warn('[Database] MongoDB connection error:', err.message);
    console.log('[Database] Falling back to local persistent store for smooth continuous operation.');
    isMongoConnected = false;
    return false;
  }
}

export function getDBStatus() {
  return {
    connected: isMongoConnected,
    mode: isMongoConnected ? 'MongoDB (Mongoose)' : 'Local Persistent Store (JSON DB)',
    database: isMongoConnected ? mongoose.connection.name : 'local_store',
  };
}

// Fallback persistence helpers for local mode
export function readLocalData<T>(fileName: string, fallback: T): T {
  const filePath = path.join(DATA_DIR, fileName);
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data) as T;
    }
  } catch (err) {
    console.error(`Failed to read ${fileName}:`, err);
  }
  return fallback;
}

export function writeLocalData<T>(fileName: string, data: T): void {
  const filePath = path.join(DATA_DIR, fileName);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Failed to write ${fileName}:`, err);
  }
}
