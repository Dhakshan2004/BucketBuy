import { DEFAULT_STATE, SEED_PRODUCTS } from '../data/seed';
import { AppState, CartMetrics, Product } from '../types';

export const STORAGE_KEY = 'freshbasket_ai_state_v2';

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    // Ensure seeded product image URLs stay fresh after upgrades
    const seedImgMap = new Map(SEED_PRODUCTS.map((p) => [p.id, p.img]));
    const products = Array.isArray(parsed.products)
      ? parsed.products.map((p) => ({
          ...p,
          img: seedImgMap.get(p.id) ?? p.img,
        }))
      : DEFAULT_STATE.products;

    return {
      ...DEFAULT_STATE,
      ...parsed,
      products,
      cart: parsed.cart ?? DEFAULT_STATE.cart,
      selectedWeights: parsed.selectedWeights ?? DEFAULT_STATE.selectedWeights,
      orders: Array.isArray(parsed.orders) && parsed.orders.length > 0 ? parsed.orders : DEFAULT_STATE.orders,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeCartMetrics(
  cart: Record<string, number>,
  products: Product[],
  promoApplied: boolean
): CartMetrics {
  let count = 0;
  let subtotal = 0;
  let mrpTotal = 0;

  for (const [id, qty] of Object.entries(cart)) {
    if (qty <= 0) continue;
    const product = products.find((p) => p.id === id);
    if (!product) continue;
    count += qty;
    subtotal += product.price * qty;
    mrpTotal += product.mrp * qty;
  }

  const delivery = subtotal === 0 || subtotal >= 199 ? 0 : 25;
  const gst = Math.round(subtotal * 0.05);
  const promoDiscount = promoApplied && subtotal > 0 ? 50 : 0;
  const savings = Math.max(0, mrpTotal - subtotal) + promoDiscount;
  const total = Math.max(0, subtotal + delivery + gst - promoDiscount);

  return { count, subtotal, mrpTotal, delivery, gst, promoDiscount, savings, total };
}

export function parseQuickListText(input: string, products: Product[]): Product[] {
  const tokens = input
    .split(/[,\n]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const matched: Product[] = [];
  for (const tok of tokens) {
    const words = tok.split(/\s+/).filter((w) => w.length > 2 && !/^\d+(kg|g|l|ml|pc|pcs)?$/.test(w));
    const found = products.find((p) => {
      const lowerName = p.name.toLowerCase();
      return words.some((w) => lowerName.includes(w.replace(/s$/, '')) || lowerName.includes(w));
    });
    if (found && !matched.some((m) => m.id === found.id)) {
      matched.push(found);
    }
  }
  return matched;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
