import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { Product } from '../types';
import { formatINR } from '../utils/store';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  qty: number;
  selectedWeight: string;
  etaMins: number;
  onWeightChange: (productId: string, weight: string) => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  qty,
  selectedWeight,
  etaMins,
  onWeightChange,
  onIncrement,
  onDecrement,
}) => {
  const discount =
    product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

  const isOut = product.stock === 0;
  const isLow = product.stock > 0 && product.stock <= 6;

  return (
    <article className="group rounded-2xl bg-light-surface-bright surface-card surface-card-hover p-2.5 flex flex-col justify-between gap-2.5 h-full transition-all duration-200 hover:-translate-y-0.5">
      <div className="flex flex-col gap-2.5">
        <div className="relative rounded-xl bg-light-surface-container-low overflow-hidden aspect-square">
          <ProductImage
            src={product.img}
            alt={product.name}
            fallbackLabel={product.name}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              isOut ? 'opacity-50 grayscale-[45%]' : ''
            }`}
          />
          {discount > 0 && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-badge-amber text-on-badge-amber text-[11px] font-bold tabular-nums leading-tight shadow-sm">
              {discount}% off
            </span>
          )}
          {isOut && (
            <div className="absolute inset-0 bg-brand-obsidian/35 flex items-center justify-center">
              <span className="px-2.5 py-1 rounded-md bg-light-surface-bright text-light-on-surface text-[11px] font-bold shadow-sm">
                Sold out
              </span>
            </div>
          )}
          {!isOut && isLow && (
            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-light-tertiary text-light-on-tertiary text-[10px] font-semibold leading-tight shadow-sm tabular-nums">
              Only {product.stock} left
            </span>
          )}
        </div>

        <div className="px-1 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-1.5 text-[11px]">
            <span className="font-semibold text-light-primary tabular-nums whitespace-nowrap">
              {etaMins} min
            </span>
            <select
              value={selectedWeight}
              onChange={(e) => onWeightChange(product.id, e.target.value)}
              aria-label={`Select weight for ${product.name}`}
              className="rounded-md bg-light-surface-container-low hover:bg-light-surface-container px-1.5 py-0.5 text-[11px] font-semibold text-light-on-surface-variant transition-colors cursor-pointer"
            >
              {product.weights.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <h3 className="font-headline text-[15px] font-semibold text-light-on-surface leading-snug line-clamp-2 min-h-[2.45rem]">
            {product.name}
          </h3>
          <p className="text-[11px] text-light-outline truncate">
            {product.category}
            {product.tags[0] ? ` · ${product.tags[0]}` : ''}
          </p>
        </div>
      </div>

      <footer className="px-1 pb-0.5 flex items-center justify-between gap-2 pt-1.5 mt-auto border-t border-light-outline-variant/45">
        <div className="flex flex-col leading-tight min-w-0">
          <span className="font-headline text-base font-bold text-light-on-surface tabular-nums whitespace-nowrap">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price && (
            <span className="text-[11px] text-light-outline line-through tabular-nums whitespace-nowrap">
              {formatINR(product.mrp)}
            </span>
          )}
        </div>

        {isOut ? (
          <button
            type="button"
            disabled
            className="px-3 py-1.5 rounded-lg bg-light-surface-container text-light-outline text-xs font-semibold cursor-not-allowed whitespace-nowrap shrink-0"
          >
            Notify
          </button>
        ) : qty > 0 ? (
          <div className="inline-flex items-center gap-0.5 rounded-lg bg-brand-obsidian text-light-on-primary p-0.5 shrink-0 shadow-xs">
            <button
              type="button"
              onClick={() => onDecrement(product.id)}
              aria-label={`Remove one ${product.name}`}
              className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-light-primary transition-colors"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-[20px] text-center text-xs font-bold tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={() => onIncrement(product.id)}
              aria-label={`Add one more ${product.name}`}
              className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-light-primary transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onIncrement(product.id)}
            className="px-4 py-1.5 rounded-lg bg-light-secondary-container/75 text-light-on-secondary-container hover:bg-brand-obsidian hover:text-light-on-primary text-xs font-bold whitespace-nowrap shrink-0 transition-all duration-150"
          >
            Add
          </button>
        )}
      </footer>
    </article>
  );
};
