import React, { useMemo } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Phone,
  RotateCcw,
  SearchX,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_TILES,
  DIETARY_TAGS,
  HERO_BANNER_IMG,
  ORDER_STEPS,
} from '../data/seed';
import {
  DeliveryLocation,
  DietaryTag,
  Order,
  Product,
  ProductCategory,
  SortOption,
} from '../types';
import { formatINR } from '../utils/store';
import { ProductCard } from './ProductCard';
import { ProductImage } from './ProductImage';

interface CustomerViewProps {
  products: Product[];
  cart: Record<string, number>;
  selectedWeights: Record<string, string>;
  orders: Order[];
  category: ProductCategory;
  dietary: DietaryTag | null;
  sort: SortOption;
  search: string;
  location: DeliveryLocation;
  onCategoryChange: (cat: ProductCategory) => void;
  onDietaryToggle: (tag: DietaryTag) => void;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onWeightChange: (productId: string, weight: string) => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onAdvanceTracking: () => void;
  onReorder: (orderId: string) => void;
  onOpenAi: () => void;
  onNotify: (msg: string) => void;
}

export const CustomerView: React.FC<CustomerViewProps> = ({
  products,
  cart,
  selectedWeights,
  orders,
  category,
  dietary,
  sort,
  search,
  location,
  onCategoryChange,
  onDietaryToggle,
  onSortChange,
  onResetFilters,
  onWeightChange,
  onIncrement,
  onDecrement,
  onAdvanceTracking,
  onReorder,
  onOpenAi,
  onNotify,
}) => {
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (dietary && !p.tags.includes(dietary)) return false;
      if (q) {
        const matchName = p.name.toLowerCase().includes(q);
        const matchCat = p.category.toLowerCase().includes(q);
        const matchTag = p.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchName && !matchCat && !matchTag) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sort === 'discount') {
      sorted.sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp);
    }
    return sorted;
  }, [products, category, dietary, search, sort]);

  const activeOrder = orders[0];

  return (
    <div className="flex flex-col gap-7 md:gap-9">
      {/* Hero Banner + Dark Forest Live Tracking Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-stretch">
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden bg-brand-obsidian text-light-on-primary surface-dark-elevated min-h-[250px] md:min-h-[300px] flex items-center">
          <ProductImage
            src={HERO_BANNER_IMG}
            alt="Farm fresh organic vegetables"
            className="absolute inset-0 w-full h-full object-cover scale-[1.01]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071a10]/96 via-[#0b2f1c]/82 to-[#0b2f1c]/20" />
          <div className="relative z-10 p-6 sm:p-8 md:p-10 max-w-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-brand-mint">
              <span>Farm direct</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{location.etaMins}-minute express</span>
              <span aria-hidden="true">·</span>
              <span>Free over ₹199</span>
            </div>

            <h1 className="font-headline text-3xl sm:text-4xl md:text-[42px] font-bold leading-[1.08] tracking-tight text-white text-balance">
              Flat 30% off daily veggies &amp; millets
            </h1>

            <p className="text-sm sm:text-[15px] text-white/85 max-w-md leading-relaxed">
              Apply code <span className="font-mono font-semibold text-badge-amber-bright">FRESH50</span> for ₹50 instant savings or turn any recipe into a ready basket in one tap.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onOpenAi}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-badge-amber text-on-badge-amber text-sm font-bold hover:bg-badge-amber-bright transition-all whitespace-nowrap shrink-0 shadow-md"
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Try Recipe-to-Cart AI</span>
              </button>
              <a
                href="#catalog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/95 hover:text-brand-mint transition-colors whitespace-nowrap shrink-0"
              >
                <span>Shop fresh picks</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Contrast Dark Forest Live Order Tracking Card */}
        {activeOrder && (
          <article className="hidden lg:flex lg:col-span-4 rounded-3xl bg-gradient-to-br from-brand-obsidian via-[#0f2e1d] to-[#0a2316] text-white p-6 surface-dark-elevated border border-white/10 flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-light-primary text-white flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-brand-mint">Live order tracking</p>
                  <h2 className="font-mono text-base font-semibold text-white tabular-nums">
                    #{activeOrder.id}
                  </h2>
                </div>
              </div>
              <div className="text-right">
                <p className="font-headline text-2xl font-bold text-white leading-none tabular-nums">
                  {activeOrder.stepIndex === 3 ? 'Done' : '9 min'}
                </p>
                <p className="text-[11px] text-white/65 mt-1">
                  {activeOrder.stepIndex === 3 ? 'Delivered' : 'ETA'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {ORDER_STEPS.map((step, idx) => {
                const done = idx <= activeOrder.stepIndex;
                return (
                  <div key={step} className="flex flex-col gap-2">
                    <div
                      className={`h-1.5 rounded-full transition-colors duration-200 ${
                        done ? 'bg-brand-emerald' : 'bg-white/15'
                      }`}
                    />
                    <span
                      className={`text-[11px] leading-tight ${
                        done ? 'font-semibold text-brand-mint' : 'text-white/50'
                      }`}
                    >
                      {step === 'Out for Delivery' ? 'On way' : step}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/12">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-badge-amber text-on-badge-amber flex items-center justify-center text-xs font-bold shrink-0">
                  MK
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">Murugan K · 4.9 ★</p>
                  <p className="text-[11px] text-white/65 truncate">
                    {activeOrder.status} · {activeOrder.stepIndex === 3 ? 'Completed' : '1.2 km away'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onAdvanceTracking}
                className="px-3.5 py-1.5 rounded-lg bg-white/12 hover:bg-white/22 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Next step
              </button>
            </div>
          </article>
        )}
      </div>

      {/* Quick Category Photo Strip (Mobile & Compact Viewports) */}
      <section className="md:hidden grid grid-cols-4 gap-2.5 text-center" aria-label="Quick categories">
        {CATEGORY_TILES.map((tile) => {
          const isSelected = category === tile.category;
          return (
            <button
              key={tile.label}
              type="button"
              onClick={() => onCategoryChange(tile.category)}
              className="flex flex-col items-center gap-1.5"
            >
              <div
                className={`w-full aspect-square rounded-2xl bg-light-surface-bright overflow-hidden p-1 surface-card border-2 transition-colors ${
                  isSelected ? 'border-light-primary' : 'border-transparent'
                }`}
              >
                <ProductImage
                  src={tile.img}
                  alt={tile.label}
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <span
                className={`text-xs font-semibold ${
                  isSelected ? 'text-light-primary' : 'text-light-on-surface'
                }`}
              >
                {tile.label}
              </span>
            </button>
          );
        })}
      </section>

      {/* Desktop Visual Category Highlights */}
      <section className="hidden md:grid grid-cols-4 gap-4" aria-label="Featured aisles">
        {CATEGORY_TILES.map((tile) => {
          const isSelected = category === tile.category;
          const count = products.filter((p) => p.category === tile.category).length;
          return (
            <button
              key={tile.label}
              type="button"
              onClick={() => onCategoryChange(tile.category)}
              className={`group rounded-2xl p-3 flex items-center gap-3.5 text-left surface-card transition-all duration-150 border ${
                isSelected
                  ? 'bg-light-secondary-container/60 border-light-primary'
                  : 'bg-light-surface-bright border-transparent hover:border-light-outline-variant hover:-translate-y-0.5'
              }`}
            >
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-light-surface-container-low shrink-0">
                <ProductImage
                  src={tile.img}
                  alt={tile.label}
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0">
                <p className="font-headline text-sm font-bold text-light-on-surface truncate">
                  {tile.label}
                </p>
                <p className="text-xs text-light-on-surface-variant tabular-nums">
                  {count} fresh picks
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Category Filter Bar, Dietary Toggles & Sort */}
      <div id="catalog" className="scroll-mt-24 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Grocery categories"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mb-1 max-w-full"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                    active
                      ? 'bg-brand-obsidian text-white shadow-sm'
                      : 'bg-light-surface-bright text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface surface-card'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5" role="group" aria-label="Dietary filters">
              {DIETARY_TAGS.map((tag) => {
                const active = dietary === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onDietaryToggle(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 transition-all duration-150 ${
                      active
                        ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                        : 'bg-light-surface-bright text-light-on-surface-variant border-light-outline-variant/80 hover:border-light-primary/50'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sort products"
              className="rounded-full bg-light-surface-bright border border-light-outline-variant/80 px-3.5 py-1.5 text-xs font-semibold text-light-on-surface cursor-pointer hover:border-light-primary transition-colors"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Catalog Grid */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface">
              {category === 'All' ? 'Fresh picks for you' : category}
            </h2>
            <span className="text-xs font-medium text-light-outline tabular-nums">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          {(category !== 'All' || dietary || search) && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-primary hover:underline whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear filters</span>
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl bg-light-surface-bright surface-card p-12 flex flex-col items-center justify-center gap-3 text-center">
            <SearchX className="w-10 h-10 text-light-outline" aria-hidden="true" />
            <div>
              <h3 className="font-headline text-lg font-bold text-light-on-surface">No matching groceries</h3>
              <p className="text-sm text-light-on-surface-variant mt-0.5">
                Try clearing your search or choosing another aisle.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-1 px-5 py-2.5 rounded-full bg-brand-obsidian text-white text-xs font-semibold hover:bg-brand-forest transition-colors"
            >
              Show all groceries
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 md:gap-4 items-stretch">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                qty={cart[product.id] || 0}
                selectedWeight={selectedWeights[product.id] || product.unit}
                etaMins={location.etaMins}
                onWeightChange={onWeightChange}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
              />
            ))}
          </div>
        )}
      </section>

      {/* Mobile & Tablet Live Order Tracking Card */}
      {activeOrder && (
        <section className="lg:hidden rounded-3xl bg-gradient-to-br from-brand-obsidian to-[#0e2d1c] text-white p-5 surface-dark-elevated flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs text-brand-mint flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Arriving in</span>
              </p>
              <h3 className="font-headline text-3xl font-bold text-white tabular-nums mt-0.5">
                {activeOrder.stepIndex === 3 ? 'Delivered' : '9 mins'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onAdvanceTracking}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors"
            >
              {activeOrder.stepIndex === 3 ? 'Reset step' : 'Next step'}
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {ORDER_STEPS.map((step, idx) => {
              const done = idx <= activeOrder.stepIndex;
              return (
                <div key={step} className="flex flex-col gap-1.5">
                  <div className={`h-1.5 rounded-full ${done ? 'bg-brand-emerald' : 'bg-white/15'}`} />
                  <span className={`text-[11px] ${done ? 'font-semibold text-brand-mint' : 'text-white/50'}`}>
                    {step === 'Out for Delivery' ? 'On way' : step}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3.5 border-t border-white/12">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-badge-amber text-on-badge-amber flex items-center justify-center text-xs font-bold shrink-0">
                MK
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Murugan K</p>
                <p className="text-[11px] text-white/65">4.9 ★ · TN 37 BX 4521</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNotify('Calling rider Murugan K (+91 98400 22319)…')}
              aria-label="Call rider Murugan K"
              className="w-10 h-10 rounded-full bg-light-primary text-white flex items-center justify-center shrink-0 hover:opacity-95"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Recent Orders & One-Tap Reorder */}
      <section className="rounded-3xl bg-light-surface-bright surface-card p-5 md:p-7 flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-headline text-xl font-bold text-light-on-surface">
              Recent orders &amp; one-tap reorder
            </h2>
            <p className="text-xs text-light-on-surface-variant mt-0.5">
              Restock your weekly essentials in a single tap.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl bg-light-surface-container-low/80 border border-light-outline-variant/60 p-4 flex items-center justify-between gap-4 hover:border-light-primary/50 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-light-on-surface">#{order.id}</span>
                  <span aria-hidden="true" className="text-light-outline">
                    ·
                  </span>
                  <span
                    className={`font-semibold ${
                      order.status === 'Delivered' ? 'text-light-secondary' : 'text-light-primary'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="text-xs text-light-on-surface-variant mt-1 truncate">
                  {order.items.map((it) => `${it.qty}× ${it.name}`).join(', ')}
                </p>
                <p className="text-[11px] text-light-outline mt-0.5">{order.slot}</p>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className="font-headline text-base font-bold text-light-on-surface tabular-nums">
                  {formatINR(order.total)}
                </span>
                <button
                  type="button"
                  onClick={() => onReorder(order.id)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-brand-obsidian text-white text-xs font-semibold hover:bg-light-primary transition-colors whitespace-nowrap"
                >
                  <span>Reorder</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
