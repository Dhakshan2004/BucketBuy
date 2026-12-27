import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  closeMongo,
  connectToMongo,
  getCollections,
  getDbName,
  getDbStatus,
  isMongoConfigured,
  type ProductDoc,
} from './server/db.ts';
import {
  DIETARY_TAGS,
  ORDER_STATUSES,
  PRODUCT_CATEGORIES,
  createOrderSchema,
  createProductSchema,
  escapeRegex,
  riderCompleteSchema,
  safeIdSchema,
  updateOrderItemSchema,
  updateOrderStatusSchema,
  updateStockSchema,
} from './server/validation.ts';
import { FALLBACK_NEW_SKU_IMAGE } from './src/data/seed.ts';
import type { OrderItem, Product } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DEFAULT_RIDER_STATS = {
  earnings: 1480,
  deliveries: 14,
  baseEarnings: 1230,
  tips: 250,
};

function stripMongoMeta<T extends Record<string, unknown>>(doc: T): Omit<T, '_id' | 'createdAt' | 'updatedAt'> {
  const { _id: _omitId, createdAt: _omitCreated, updatedAt: _omitUpdated, ...rest } = doc;
  return rest;
}

async function ensureCollectionsOrRespond(res: Response) {
  if (!isMongoConfigured()) {
    res.status(503).json({
      error: 'MONGODB_URI is not configured. Add it in Settings → Secrets to enable MongoDB persistence.',
      configured: false,
      connected: false,
    });
    return null;
  }

  try {
    return await getCollections();
  } catch (err) {
    console.error('[MongoDB] Connection unavailable:', err instanceof Error ? err.message : 'Unknown error');
    res.status(503).json({
      error: 'Unable to connect to MongoDB. Verify your MONGODB_URI secret and network access list.',
      configured: true,
      connected: false,
    });
    return null;
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Eagerly attempt MongoDB connection when configured, without blocking startup on errors
  if (isMongoConfigured()) {
    connectToMongo()
      .then(() => console.log(`[MongoDB] Connected to database "${getDbName()}".`))
      .catch((err) => {
        console.warn(
          '[MongoDB] Initial connection failed (will retry on request):',
          err instanceof Error ? err.message : 'Unknown error'
        );
      });
  } else {
    console.log('[MongoDB] MONGODB_URI not set — running with local fallback until secret is configured.');
  }

  // Health & DB connectivity status
  app.get('/api/health', async (_req: Request, res: Response) => {
    const status = await getDbStatus();
    res.status(status.connected ? 200 : 200).json({
      ok: true,
      mode: status.connected ? 'mongodb' : 'local',
      configured: status.configured,
      connected: status.connected,
      dbName: status.dbName,
      message: status.connected
        ? `Connected to MongoDB (${status.dbName}).`
        : status.configured
        ? 'MONGODB_URI is set, waiting for database reachability.'
        : 'Add MONGODB_URI in Settings → Secrets to connect MongoDB.',
    });
  });

  // Full store bootstrap payload (products, orders, rider earnings)
  app.get('/api/store', async (_req: Request, res: Response) => {
    const cols = await ensureCollectionsOrRespond(res);
    if (!cols) return;

    try {
      const [productsRaw, ordersRaw, riderDoc] = await Promise.all([
        cols.products.find({}).sort({ createdAt: -1 }).limit(200).toArray(),
        cols.orders.find({}).sort({ createdAt: -1 }).limit(50).toArray(),
        cols.riderStats.findOne({ _id: 'rider-stats' }),
      ]);

      res.json({
        mode: 'mongodb',
        dbName: getDbName(),
        products: productsRaw.map((p) => stripMongoMeta(p as unknown as Record<string, unknown>)),
        orders: ordersRaw.map((o) => stripMongoMeta(o as unknown as Record<string, unknown>)),
        rider: riderDoc
          ? {
              earnings: riderDoc.earnings,
              deliveries: riderDoc.deliveries,
              baseEarnings: riderDoc.baseEarnings,
              tips: riderDoc.tips,
            }
          : DEFAULT_RIDER_STATS,
      });
    } catch (err) {
      console.error('[API] GET /api/store failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Failed to load store data from MongoDB.' });
    }
  });

  // Products catalog query
  app.get('/api/products', async (req: Request, res: Response) => {
    const cols = await ensureCollectionsOrRespond(res);
    if (!cols) return;

    try {
      const filter: Record<string, unknown> = {};

      const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
      if (category && category !== 'All' && (PRODUCT_CATEGORIES as readonly string[]).includes(category)) {
        filter.category = category;
      }

      const dietary = typeof req.query.dietary === 'string' ? req.query.dietary.trim() : '';
      if (dietary && (DIETARY_TAGS as readonly string[]).includes(dietary)) {
        filter.tags = dietary;
      }

      const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : '';
      if (search) {
        const pattern = new RegExp(escapeRegex(search), 'i');
        filter.$or = [{ name: pattern }, { category: pattern }, { tags: pattern }];
      }

      const sortParam = typeof req.query.sort === 'string' ? req.query.sort : 'featured';
      let sort: Record<string, 1 | -1> = { createdAt: -1 };
      if (sortParam === 'price-asc') sort = { price: 1 };
      else if (sortParam === 'price-desc') sort = { price: -1 };

      const rows = await cols.products.find(filter).sort(sort).limit(200).toArray();
      const mapped = rows.map((p) => stripMongoMeta(p as unknown as Record<string, unknown>)) as unknown as Product[];

      if (sortParam === 'discount') {
        mapped.sort((a, b) => (b.mrp - b.price) / Math.max(1, b.mrp) - (a.mrp - a.price) / Math.max(1, a.mrp));
      }

      res.json({ products: mapped });
    } catch (err) {
      console.error('[API] GET /api/products failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Failed to load products.' });
    }
  });

  // Create a new SKU in MongoDB
  app.post('/api/products', async (req: Request, res: Response) => {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product payload.' });
      return;
    }

    const cols = await ensureCollectionsOrRespond(res);
    if (!cols) return;

    try {
      const nowIso = new Date().toISOString();
      const data = parsed.data;
      const newProduct: ProductDoc = {
        id: `sku-${Date.now()}`,
        name: data.name,
        category: data.category,
        price: data.price,
        mrp: data.mrp && data.mrp >= data.price ? data.mrp : Math.round(data.price * 1.2),
        unit: data.unit || '500 g',
        weights: ['250 g', '500 g', '1 kg'],
        stock: data.stock,
        tags: data.tags && data.tags.length > 0 ? data.tags : ['Organic'],
        img: FALLBACK_NEW_SKU_IMAGE,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      await cols.products.insertOne(newProduct);
      res.status(201).json({ product: stripMongoMeta(newProduct as unknown as Record<string, unknown>) });
    } catch (err) {
      console.error('[API] POST /api/products failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Failed to create product.' });
    }
  });

  // Adjust or set product stock
  app.patch('/api/products/:id/stock', async (req: Request, res: Response) => {
    const idParsed = safeIdSchema.safeParse(req.params.id);
    const bodyParsed = updateStockSchema.safeParse(req.body);
    if (!idParsed.success || !bodyParsed.success) {
      res.status(400).json({ error: 'Invalid product ID or stock value.' });
      return;
    }

    const cols = await ensureCollectionsOrRespond(res);
    if (!cols) return;

    try {
      const existing = await cols.products.findOne({ id: idParsed.data });
      if (!existing) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }

      const nextStock =
        'stock' in bodyParsed.data
          ? Math.max(0, bodyParsed.data.stock)
          : Math.max(0, existing.stock + bodyParsed.data.delta);

      await cols.products.updateOne(
        { id: idParsed.data },
        { $set: { stock: nextStock, updatedAt: new Date().toISOString() } }
      );

      res.json({
        product: {
          ...stripMongoMeta(existing as unknown as Record<string, unknown>),
          stock: nextStock,
        },
      });
    } catch (err) {
      console.error('[API] PATCH /api/products/:id/stock failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Failed to update stock.' });
    }
  });

  // List recent orders
  app.get('/api/orders', async (_req: Request, res: Response) => {
    const cols = await ensureCollectionsOrRespond(res);
    if (!cols) return;

    try {
      const rows = await cols.orders.find({}).sort({ createdAt: -1 }).limit(50).toArray();
      res.json({
        orders: rows.map((o) => stripMongoMeta(o as unknown as Record<string, unknown>)),
      });
    } catch (err) {
      console.error('[API] GET /api/orders failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Failed to fetch orders.' });
    }
  });

  // Place a new order with server-authoritative pricing & stock update
  app.post('/api/orders', async (req: Request, res: Response) => {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid order payload.' });
      return;
    }

    const cols = await ensureCollectionsOrRespond(res);
    if (!cols) return;

    try {
      const requestedIds = Array.from(new Set(parsed.data.items.map((it) => it.productId)));
      const dbProducts = await cols.products.find({ id: { $in: requestedIds } }).toArray();
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));

      let subtotal = 0;
      const orderItems: OrderItem[] = [];
      const stockOps = [];

      for (const reqItem of parsed.data.items) {
        const product = productMap.get(reqItem.productId);
        if (!product) {
          res.status(400).json({ error: `Product "${reqItem.productId}" is no longer available.` });
          return;
        }
        if (product.stock < reqItem.qty) {
          res.status(409).json({
            error: `Insufficient stock for ${product.name} (${product.stock} left).`,
          });
          return;
        }

        subtotal += product.price * reqItem.qty;
        orderItems.push({
          id: product.id,
          name: product.name,
          qty: reqItem.qty,
          picked: false,
        });
        stockOps.push({
          updateOne: {
            filter: { id: product.id, stock: { $gte: reqItem.qty } },
            update: { $inc: { stock: -reqItem.qty }, $set: { updatedAt: new Date().toISOString() } },
          },
        });
      }

      const delivery = subtotal >= 199 ? 0 : 25;
      const gst = Math.round(subtotal * 0.05);
      const promoDiscount =
        parsed.data.promoCode && parsed.data.promoCode.toUpperCase() === 'FRESH50' ? 50 : 0;
      const total = Math.max(0, subtotal + delivery + gst - promoDiscount);

      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const newOrder = {
        id: `FB-${Math.floor(2400 + Math.random() * 7599)}`,
        customer: parsed.data.customer,
        address: parsed.data.address,
        status: 'Confirmed' as const,
        stepIndex: 0,
        total,
        slot: parsed.data.slot,
        paymentMethod: parsed.data.paymentMethod,
        items: orderItems,
        createdAt: nowMs,
        updatedAt: nowIso,
      };

      await cols.products.bulkWrite(stockOps);
      await cols.orders.insertOne(newOrder);

      const updatedProducts = await cols.products.find({}).sort({ createdAt: -1 }).limit(200).toArray();

      res.status(201).json({
        order: stripMongoMeta(newOrder as unknown as Record<string, unknown>),
        products: updatedProducts.map((p) => stripMongoMeta(p as unknown as Record<string, unknown>)),
      });
    } catch (err) {
      console.error('[API] POST /api/orders failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Failed to place order.' });
    }
  });

  // Update picked / substituted flag on an order line item
  app.patch('/api/orders/:id/item', async (req: Request, res: Response) => {
    const idParsed = safeIdSchema.safeParse(req.params.id);
    const bodyParsed = updateOrderItemSchema.safeParse(req.body);
    if (!idParsed.success || !bodyParsed.success) {
      res.status(400).json({ error: 'Invalid order ID or item update.' });
      return;
    }

    const cols = await ensureCollectionsOrRespond(res);
    if (!cols) return;

    try {
      const existing = await cols.orders.findOne({ id: idParsed.data });
      if (!existing) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      const idx = bodyParsed.data.itemIndex;
      if (idx < 0 || idx >= existing.items.length) {
        res.status(400).json({ error: 'Order item index out of range.' });
        return;
      }

      const nextItems = existing.items.map((it, i) => {
        if (i !== idx) return it;
        return {
          ...it,
          picked: bodyParsed.data.picked !== undefined ? bodyParsed.data.picked : it.picked,
          substituted:
            bodyParsed.data.substituted !== undefined ? bodyParsed.data.substituted : it.substituted,
        };
      });

      await cols.orders.updateOne(
        { id: idParsed.data },
        { $set: { items: nextItems, updatedAt: new Date().toISOString() } }
      );

      res.json({
        order: {
          ...stripMongoMeta(existing as unknown as Record<string, unknown>),
          items: nextItems,
        },
      });
    } catch (err) {
      console.error('[API] PATCH /api/orders/:id/item failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Failed to update order item.' });
    }
  });

  // Update order lifecycle step / status
  app.patch('/api/orders/:id/status', async (req: Request, res: Response) => {
    const idParsed = safeIdSchema.safeParse(req.params.id);
    const bodyParsed = updateOrderStatusSchema.safeParse(req.body);
    if (!idParsed.success || !bodyParsed.success) {
      res.status(400).json({ error: 'Invalid order ID or status.' });
      return;
    }

    const cols = await ensureCollectionsOrRespond(res);
    if (!cols) return;

    try {
      const existing = await cols.orders.findOne({ id: idParsed.data });
      if (!existing) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      const stepIndex = bodyParsed.data.stepIndex;
      const status = ORDER_STATUSES[stepIndex];

      await cols.orders.updateOne(
        { id: idParsed.data },
        { $set: { stepIndex, status, updatedAt: new Date().toISOString() } }
      );

      res.json({
        order: {
          ...stripMongoMeta(existing as unknown as Record<string, unknown>),
          stepIndex,
          status,
        },
      });
    } catch (err) {
      console.error('[API] PATCH /api/orders/:id/status failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Failed to update order status.' });
    }
  });

  // Rider delivery OTP verification & earnings increment
  app.post('/api/rider/complete', async (req: Request, res: Response) => {
    const parsed = riderCompleteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid OTP payload.' });
      return;
    }

    if (parsed.data.otp !== '1234') {
      res.status(400).json({ error: 'Invalid OTP. Use 1234 to complete delivery.' });
      return;
    }

    const cols = await ensureCollectionsOrRespond(res);
    if (!cols) return;

    try {
      const nowIso = new Date().toISOString();
      const targetOrder = parsed.data.orderId
        ? await cols.orders.findOne({ id: parsed.data.orderId })
        : await cols.orders.findOne({}, { sort: { createdAt: -1 } });

      let updatedOrder = null;
      if (targetOrder) {
        await cols.orders.updateOne(
          { id: targetOrder.id },
          { $set: { status: 'Delivered', stepIndex: 3, updatedAt: nowIso } }
        );
        updatedOrder = {
          ...stripMongoMeta(targetOrder as unknown as Record<string, unknown>),
          status: 'Delivered',
          stepIndex: 3,
        };
      }

      const riderUpdate = await cols.riderStats.findOneAndUpdate(
        { _id: 'rider-stats' },
        {
          $inc: { earnings: 65, baseEarnings: 55, tips: 10, deliveries: 1 },
          $set: { updatedAt: nowIso },
        },
        { upsert: true, returnDocument: 'after' }
      );

      res.json({
        order: updatedOrder,
        rider: riderUpdate
          ? {
              earnings: riderUpdate.earnings,
              deliveries: riderUpdate.deliveries,
              baseEarnings: riderUpdate.baseEarnings,
              tips: riderUpdate.tips,
            }
          : DEFAULT_RIDER_STATS,
      });
    } catch (err) {
      console.error('[API] POST /api/rider/complete failed:', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({ error: 'Failed to complete delivery.' });
    }
  });

  // Unknown API route 404 handler
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Vite dev middleware vs static production build
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Bucket Buy] Server listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    server.close();
    await closeMongo().catch(() => undefined);
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('[Bucket Buy] Fatal startup error:', err);
  process.exit(1);
});
