import { Collection, Db, MongoClient } from 'mongodb';
import { SEED_ORDERS, SEED_PRODUCTS } from '../src/data/seed.ts';
import type { Order, Product } from '../src/types.ts';

export interface RiderStatsDoc {
  _id: 'rider-stats';
  earnings: number;
  deliveries: number;
  baseEarnings: number;
  tips: number;
  updatedAt: string;
}

export interface ProductDoc extends Product {
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderDoc extends Order {
  createdAt: number;
  updatedAt?: string;
}

export interface DbStatus {
  configured: boolean;
  connected: boolean;
  dbName: string;
  error?: string;
}

let client: MongoClient | null = null;
let dbInstance: Db | null = null;
let connectPromise: Promise<Db> | null = null;
let lastError: string | undefined;

export function getDbName(): string {
  const raw = (process.env.MONGODB_DB_NAME || '').trim();
  return raw || 'bucket_buy';
}

export function isMongoConfigured(): boolean {
  return Boolean((process.env.MONGODB_URI || '').trim());
}

export async function getDbStatus(): Promise<DbStatus> {
  const dbName = getDbName();
  if (!isMongoConfigured()) {
    return {
      configured: false,
      connected: false,
      dbName,
      error: 'MONGODB_URI is not configured in environment variables.',
    };
  }

  try {
    const db = await connectToMongo();
    await db.command({ ping: 1 });
    lastError = undefined;
    return { configured: true, connected: true, dbName };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to reach MongoDB.';
    lastError = msg;
    return { configured: true, connected: false, dbName, error: msg };
  }
}

export async function connectToMongo(): Promise<Db> {
  if (dbInstance) return dbInstance;
  if (connectPromise) return connectPromise;

  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  connectPromise = (async () => {
    const mongoClient = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    await mongoClient.connect();
    const db = mongoClient.db(getDbName());

    await ensureIndexesAndSeed(db);

    client = mongoClient;
    dbInstance = db;
    lastError = undefined;
    return db;
  })();

  try {
    return await connectPromise;
  } catch (err) {
    connectPromise = null;
    lastError = err instanceof Error ? err.message : 'MongoDB connection failed.';
    throw err;
  }
}

async function ensureIndexesAndSeed(db: Db): Promise<void> {
  const productsCol = db.collection<ProductDoc>('products');
  const ordersCol = db.collection<OrderDoc>('orders');
  const riderCol = db.collection<RiderStatsDoc>('rider_stats');

  await Promise.all([
    productsCol.createIndex({ id: 1 }, { unique: true }),
    productsCol.createIndex({ category: 1 }),
    ordersCol.createIndex({ id: 1 }, { unique: true }),
    ordersCol.createIndex({ createdAt: -1 }),
  ]);

  const nowIso = new Date().toISOString();

  // Idempotent first-run seed when collections are empty
  const productCount = await productsCol.estimatedDocumentCount();
  if (productCount === 0) {
    await productsCol.insertMany(
      SEED_PRODUCTS.map((p) => ({
        ...p,
        createdAt: nowIso,
        updatedAt: nowIso,
      }))
    );
  }

  const orderCount = await ordersCol.estimatedDocumentCount();
  if (orderCount === 0) {
    const nowMs = Date.now();
    await ordersCol.insertMany(
      SEED_ORDERS.map((o, idx) => ({
        ...o,
        createdAt: nowMs - idx * 60_000,
        updatedAt: nowIso,
      }))
    );
  }

  await riderCol.updateOne(
    { _id: 'rider-stats' },
    {
      $setOnInsert: {
        _id: 'rider-stats',
        earnings: 1480,
        deliveries: 14,
        baseEarnings: 1230,
        tips: 250,
        updatedAt: nowIso,
      },
    },
    { upsert: true }
  );
}

export async function getCollections(): Promise<{
  products: Collection<ProductDoc>;
  orders: Collection<OrderDoc>;
  riderStats: Collection<RiderStatsDoc>;
}> {
  const db = await connectToMongo();
  return {
    products: db.collection<ProductDoc>('products'),
    orders: db.collection<OrderDoc>('orders'),
    riderStats: db.collection<RiderStatsDoc>('rider_stats'),
  };
}

export async function closeMongo(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    dbInstance = null;
    connectPromise = null;
  }
}

export function getLastDbError(): string | undefined {
  return lastError;
}
