import React, { useState } from 'react';
import { Check, Minus, Plus, RefreshCw } from 'lucide-react';
import { Order, Product, ProductCategory } from '../types';
import { formatINR } from '../utils/store';

interface AdminViewProps {
  products: Product[];
  orders: Order[];
  onToggleItemPicked: (orderId: string, itemIdx: number) => void;
  onSubstituteItem: (orderId: string, itemIdx: number) => void;
  onDispatchOrder: (orderId: string) => void;
  onAddSku: (payload: {
    name: string;
    category: Exclude<ProductCategory, 'All'>;
    price: number;
    stock: number;
  }) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onToggleStockZero: (productId: string) => void;
}

const SKU_CATEGORIES: Array<Exclude<ProductCategory, 'All'>> = [
  'Fresh Produce',
  'Dairy & Eggs',
  'Millets & Staples',
  'Snacks & Drinks',
  'Household',
];

export const AdminView: React.FC<AdminViewProps> = ({
  products,
  orders,
  onToggleItemPicked,
  onSubstituteItem,
  onDispatchOrder,
  onAddSku,
  onAdjustStock,
  onToggleStockZero,
}) => {
  const [skuName, setSkuName] = useState('');
  const [skuCategory, setSkuCategory] = useState<Exclude<ProductCategory, 'All'>>('Fresh Produce');
  const [skuPrice, setSkuPrice] = useState('');
  const [skuStock, setSkuStock] = useState('');
  const [invFilter, setInvFilter] = useState<'all' | 'low' | 'out'>('all');

  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 6).length;
  const outStockCount = products.filter((p) => p.stock === 0).length;
  const orderRevenue = 48222 + orders.reduce((acc, o) => acc + o.total, 0);
  const avgBasket = Math.round(orderRevenue / Math.max(1, 140 + orders.length));

  const visibleProducts = products.filter((p) => {
    if (invFilter === 'low') return p.stock > 0 && p.stock <= 6;
    if (invFilter === 'out') return p.stock === 0;
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = skuName.trim();
    const parsedPrice = Number(skuPrice);
    const parsedStock = Number(skuStock);
    if (!trimmed || Number.isNaN(parsedPrice) || parsedPrice < 1 || Number.isNaN(parsedStock) || parsedStock < 0) {
      return;
    }
    onAddSku({
      name: trimmed,
      category: skuCategory,
      price: Math.round(parsedPrice),
      stock: Math.round(parsedStock),
    });
    setSkuName('');
    setSkuPrice('');
    setSkuStock('');
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-4">
        <article className="rounded-2xl bg-brand-obsidian text-white p-5 surface-dark-elevated flex flex-col gap-1.5">
          <span className="text-xs font-medium text-brand-mint">Today&apos;s orders</span>
          <p className="font-headline text-3xl md:text-4xl font-bold tabular-nums">
            {140 + orders.length}
          </p>
          <span className="text-xs text-white/70">+18% vs yesterday</span>
        </article>

        <article className="rounded-2xl bg-light-surface-bright surface-card p-5 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-light-on-surface-variant">Revenue (₹)</span>
          <p className="font-headline text-3xl md:text-4xl font-bold text-light-on-surface tabular-nums">
            {formatINR(orderRevenue)}
          </p>
          <span className="text-xs text-light-secondary tabular-nums">Avg basket {formatINR(avgBasket)}</span>
        </article>

        <article className="rounded-2xl bg-light-surface-bright surface-card p-5 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-light-on-surface-variant">Stock alerts</span>
          <p className="font-headline text-3xl md:text-4xl font-bold text-light-tertiary tabular-nums">
            {lowStockCount + outStockCount}
          </p>
          <span className="text-xs text-light-on-surface-variant tabular-nums">
            {lowStockCount} low · {outStockCount} sold out
          </span>
        </article>

        <article className="rounded-2xl bg-light-surface-bright surface-card p-5 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-light-on-surface-variant">Active riders</span>
          <p className="font-headline text-3xl md:text-4xl font-bold text-light-primary tabular-nums">12</p>
          <span className="text-xs text-light-secondary">4 nearby hub</span>
        </article>
      </div>

      {/* Store Picker Order Queue */}
      <section className="rounded-3xl bg-light-surface-bright surface-card p-5 md:p-7 flex flex-col gap-5">
        <div>
          <h2 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface">
            Store picker queue
          </h2>
          <p className="text-xs text-light-on-surface-variant mt-0.5">
            Mark items picked, substitute out-of-stock SKUs, or dispatch directly to a rider.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((order) => {
            const pickedCount = order.items.filter((it) => it.picked).length;
            return (
              <article
                key={order.id}
                className="rounded-2xl bg-light-surface-container-low/80 border border-light-outline-variant/65 p-5 flex flex-col gap-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-semibold text-light-on-surface">
                      #{order.id} · {order.customer}
                    </p>
                    <p className="text-xs text-light-on-surface-variant mt-0.5">
                      {order.address} · {pickedCount}/{order.items.length} picked
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-light-primary whitespace-nowrap shrink-0">
                    {order.status}
                  </span>
                </div>

                <div className="divide-y divide-light-outline-variant/60">
                  {order.items.map((item, idx) => (
                    <div key={`${order.id}-${item.id}-${idx}`} className="flex items-center justify-between gap-2 py-2.5">
                      <span className="text-xs font-medium text-light-on-surface min-w-0 truncate">
                        {item.qty}× {item.name}
                        {item.substituted && (
                          <span className="text-light-secondary font-semibold"> · Substituted</span>
                        )}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleItemPicked(order.id, idx)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                            item.picked
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-surface-bright border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                          }`}
                        >
                          {item.picked && <Check className="w-3 h-3" aria-hidden="true" />}
                          <span>{item.picked ? 'Picked' : 'Pick'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSubstituteItem(order.id, idx)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-light-surface-bright border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary text-[11px] font-semibold transition-colors"
                          title="Substitute SKU"
                        >
                          <RefreshCw className="w-3 h-3" aria-hidden="true" />
                          <span>Sub</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant/60">
                  <span className="font-headline text-base font-bold text-light-on-surface tabular-nums">
                    {formatINR(order.total)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDispatchOrder(order.id)}
                    disabled={order.status === 'Delivered'}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      order.status === 'Delivered'
                        ? 'bg-light-surface-variant text-light-outline cursor-not-allowed'
                        : 'bg-brand-obsidian text-white hover:bg-light-primary'
                    }`}
                  >
                    {order.status === 'Out for Delivery'
                      ? 'Dispatched'
                      : order.status === 'Delivered'
                      ? 'Completed'
                      : 'Ready for rider'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Live Inventory Management CRUD */}
      <section className="rounded-3xl bg-light-surface-bright surface-card p-5 md:p-7 flex flex-col gap-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface">
              Live inventory
            </h2>
            <p className="text-xs text-light-on-surface-variant mt-0.5">
              Edits sync immediately to the customer storefront and database.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              required
              value={skuName}
              onChange={(e) => setSkuName(e.target.value)}
              placeholder="New SKU name"
              className="w-44 rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-xs text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-bright focus:border-light-primary"
            />
            <select
              value={skuCategory}
              onChange={(e) => setSkuCategory(e.target.value as Exclude<ProductCategory, 'All'>)}
              aria-label="SKU category"
              className="rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-xs font-medium text-light-on-surface focus:bg-light-surface-bright"
            >
              {SKU_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={10}
              required
              value={skuPrice}
              onChange={(e) => setSkuPrice(e.target.value)}
              placeholder="₹ Price"
              className="w-24 rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-xs text-light-on-surface tabular-nums focus:bg-light-surface-bright"
            />
            <input
              type="number"
              min={0}
              required
              value={skuStock}
              onChange={(e) => setSkuStock(e.target.value)}
              placeholder="Stock"
              className="w-20 rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-xs text-light-on-surface tabular-nums focus:bg-light-surface-bright"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-obsidian text-white text-xs font-bold hover:bg-light-primary transition-colors whitespace-nowrap"
            >
              Add SKU
            </button>
          </form>
        </div>

        <div className="flex items-center gap-1 p-1 bg-light-surface-container rounded-xl self-start">
          {[
            { id: 'all' as const, label: `All (${products.length})` },
            { id: 'low' as const, label: `Low (${lowStockCount})` },
            { id: 'out' as const, label: `Out (${outStockCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInvFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold tabular-nums whitespace-nowrap transition-all ${
                invFilter === tab.id
                  ? 'bg-light-surface-bright text-brand-obsidian shadow-xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[620px]">
            <thead>
              <tr className="border-b border-light-outline-variant text-light-outline text-xs font-semibold">
                <th className="py-3 pr-4">Product</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Stock</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/50 text-sm">
              {visibleProducts.map((p) => {
                const status = p.stock === 0 ? 'Out of stock' : p.stock <= 6 ? 'Low stock' : 'In stock';
                return (
                  <tr key={p.id} className="hover:bg-light-surface-container-low/65 transition-colors">
                    <td className="py-3.5 pr-4 font-semibold text-light-on-surface">{p.name}</td>
                    <td className="py-3.5 pr-4 text-xs text-light-on-surface-variant">{p.category}</td>
                    <td className="py-3.5 pr-4 tabular-nums font-bold">{formatINR(p.price)}</td>
                    <td className="py-3.5 pr-4 tabular-nums font-medium">{p.stock}</td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`text-xs font-semibold ${
                          p.stock === 0
                            ? 'text-light-error'
                            : p.stock <= 6
                            ? 'text-warning'
                            : 'text-light-primary'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onAdjustStock(p.id, -1)}
                          aria-label={`Decrease stock for ${p.name}`}
                          className="w-8 h-8 rounded-lg bg-light-surface-container-low hover:bg-light-surface-container flex items-center justify-center transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onAdjustStock(p.id, 5)}
                          aria-label={`Add 5 stock for ${p.name}`}
                          className="w-8 h-8 rounded-lg bg-light-surface-container-low hover:bg-light-surface-container flex items-center justify-center transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleStockZero(p.id)}
                          className="px-3 py-1.5 rounded-lg bg-light-surface-container-low hover:bg-brand-obsidian hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          {p.stock === 0 ? 'Restock' : 'Set OOS'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
