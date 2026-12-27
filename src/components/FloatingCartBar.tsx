import React from 'react';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { CartMetrics } from '../types';
import { formatINR } from '../utils/store';

interface FloatingCartBarProps {
  metrics: CartMetrics;
  visible: boolean;
  onOpenCart: () => void;
}

export const FloatingCartBar: React.FC<FloatingCartBarProps> = ({ metrics, visible, onOpenCart }) => {
  if (!visible || metrics.count === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-brand-obsidian/95 backdrop-blur-md text-light-on-primary px-4 py-3 surface-float border border-white/10 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-9 h-9 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
        </span>
        <div className="flex flex-col min-w-0">
          <span className="font-headline text-sm font-bold tabular-nums whitespace-nowrap">
            {metrics.count} {metrics.count === 1 ? 'item' : 'items'} · {formatINR(metrics.total)}
          </span>
          <span className="text-xs text-brand-mint tabular-nums truncate">
            {metrics.savings > 0 ? `Saving ${formatINR(metrics.savings)} on this order` : 'Free delivery above ₹199'}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenCart}
        className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-badge-amber text-on-badge-amber text-xs font-bold hover:bg-badge-amber-bright transition-colors whitespace-nowrap shrink-0"
      >
        <span>View cart</span>
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
};
