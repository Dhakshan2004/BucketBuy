import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, Sparkles, X } from 'lucide-react';
import { CartMetrics, DeliveryLocation, Product } from '../types';
import { formatINR } from '../utils/store';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: Record<string, number>;
  products: Product[];
  selectedWeights: Record<string, string>;
  metrics: CartMetrics;
  promoApplied: boolean;
  promoCode: string;
  location: DeliveryLocation;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onSmartSwap: () => void;
  onApplyPromo: (code: string) => { ok: boolean; message: string };
  onPlaceOrder: (slot: string, paymentMethod: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  cart,
  products,
  selectedWeights,
  metrics,
  promoApplied,
  promoCode,
  location,
  onIncrement,
  onDecrement,
  onSmartSwap,
  onApplyPromo,
  onPlaceOrder,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [promoInput, setPromoInput] = useState(promoCode || '');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [slot, setSlot] = useState('Express 15–20 mins');
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const entries = Object.entries(cart).filter(([, qty]) => qty > 0);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onApplyPromo(promoInput);
    setPromoFeedback({ ok: result.ok, text: result.message });
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="cart-drawer-title"
      className="drawer-right ml-auto mr-0 my-0 h-dvh max-h-dvh max-w-md w-full bg-light-surface-bright p-0 shadow-2xl text-light-on-surface"
    >
      <div className="h-full flex flex-col">
        <header className="flex items-center justify-between px-6 py-5 bg-brand-obsidian text-white shrink-0">
          <div>
            <h2 id="cart-drawer-title" className="font-headline text-xl font-bold">
              Your basket
            </h2>
            <p className="text-xs text-brand-mint tabular-nums mt-0.5">
              Express {location.etaMins}-min delivery · {location.shortArea}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close basket"
            className="w-9 h-9 rounded-full bg-white/12 text-white flex items-center justify-center hover:bg-white/22 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 px-6 py-5 flex flex-col gap-5 overflow-y-auto">
          {entries.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-2">
              <p className="font-headline text-base font-bold text-light-on-surface">Your basket is empty</p>
              <p className="text-xs text-light-on-surface-variant max-w-xs">
                Add fresh groceries from the catalog or use AI Recipe-to-Cart to fill your basket.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {entries.map(([id, qty]) => {
                const p = products.find((x) => x.id === id);
                if (!p) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-light-surface-container-low/85"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-light-surface-bright shrink-0">
                        <ProductImage src={p.img} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-light-on-surface truncate">{p.name}</p>
                        <p className="text-xs text-light-on-surface-variant tabular-nums">
                          {formatINR(p.price)} · {selectedWeights[p.id] || p.unit}
                        </p>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-0.5 rounded-lg bg-brand-obsidian text-white p-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onDecrement(p.id)}
                        aria-label={`Remove one ${p.name}`}
                        className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-light-primary transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-[20px] text-center text-xs font-bold tabular-nums">{qty}</span>
                      <button
                        type="button"
                        onClick={() => onIncrement(p.id)}
                        aria-label={`Add one more ${p.name}`}
                        className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-light-primary transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Smart Swap Optimizer */}
          <div className="rounded-2xl bg-light-secondary-container/60 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-light-on-surface truncate">
                  Smart swap: Organic Foxtail Millet
                </p>
                <p className="text-[11px] text-light-on-surface-variant truncate">
                  High-protein grain swap · Save ₹18
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSmartSwap}
              className="px-3.5 py-1.5 rounded-full bg-brand-obsidian text-white text-xs font-bold hover:bg-light-primary transition-colors whitespace-nowrap shrink-0"
            >
              Add swap
            </button>
          </div>

          {/* Promo Code */}
          <div className="flex flex-col gap-1.5">
            <form onSubmit={handlePromoSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (try FRESH50)"
                className="flex-1 rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-mono text-xs font-semibold uppercase text-light-on-surface focus:bg-light-surface-bright focus:border-light-primary"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-light-secondary-container text-light-on-secondary-container text-xs font-bold hover:bg-light-surface-variant transition-colors whitespace-nowrap"
              >
                Apply
              </button>
            </form>
            {(promoFeedback || promoApplied) && (
              <p
                className={`text-xs font-semibold ${
                  promoFeedback ? (promoFeedback.ok ? 'text-light-primary' : 'text-light-error') : 'text-light-primary'
                }`}
              >
                {promoFeedback ? promoFeedback.text : 'FRESH50 applied — ₹50 off your order.'}
              </p>
            )}
          </div>

          {/* Delivery Slot & Payment */}
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label htmlFor="slot-select" className="block text-xs font-bold text-light-on-surface mb-1">
                Delivery slot
              </label>
              <select
                id="slot-select"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-sm text-light-on-surface"
              >
                <option value="Express 15–20 mins">Express 15–20 mins</option>
                <option value="Evening 5–7 PM">Evening 5–7 PM</option>
                <option value="Morning 7–9 AM">Morning 7–9 AM</option>
              </select>
            </div>
            <div>
              <label htmlFor="payment-select" className="block text-xs font-bold text-light-on-surface mb-1">
                Payment method
              </label>
              <select
                id="payment-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-sm text-light-on-surface"
              >
                <option value="UPI">UPI (GPay / PhonePe)</option>
                <option value="Card">Credit / Debit Card</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
              </select>
            </div>
          </div>

          {/* Bill Breakdown */}
          <div className="rounded-2xl bg-light-surface-container-low p-4 flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Subtotal</span>
              <span className="tabular-nums text-light-on-surface font-medium">{formatINR(metrics.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Delivery fee</span>
              <span className="tabular-nums text-light-primary font-semibold">
                {metrics.delivery === 0 ? 'FREE' : formatINR(metrics.delivery)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">GST (5%)</span>
              <span className="tabular-nums text-light-on-surface">{formatINR(metrics.gst)}</span>
            </div>
            {promoApplied && metrics.promoDiscount > 0 && (
              <div className="flex justify-between text-light-primary">
                <span>Promo (FRESH50)</span>
                <span className="tabular-nums font-semibold">-{formatINR(metrics.promoDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-light-primary">
              <span>Total savings</span>
              <span className="tabular-nums font-bold">-{formatINR(metrics.savings)}</span>
            </div>
            <div className="flex justify-between pt-3 mt-1 border-t border-light-outline-variant font-headline text-lg font-bold text-light-on-surface">
              <span>To pay</span>
              <span className="tabular-nums">{formatINR(metrics.total)}</span>
            </div>
          </div>
        </div>

        <footer className="px-6 py-4 border-t border-light-outline-variant/60 bg-light-surface-bright shrink-0">
          <button
            type="button"
            disabled={metrics.count === 0}
            onClick={() => onPlaceOrder(slot, paymentMethod)}
            className={`w-full py-3.5 rounded-2xl text-sm font-bold transition-all tabular-nums ${
              metrics.count === 0
                ? 'bg-light-surface-variant text-light-outline cursor-not-allowed'
                : 'bg-badge-amber text-on-badge-amber hover:bg-badge-amber-bright shadow-md'
            }`}
          >
            {metrics.count > 0 ? `Place order · ${formatINR(metrics.total)}` : 'Add items to order'}
          </button>
        </footer>
      </div>
    </dialog>
  );
};
