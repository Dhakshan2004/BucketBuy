import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Home, ShieldCheck, Store } from 'lucide-react';
import { DeliveryLocation, Order } from '../types';
import { formatINR } from '../utils/store';

interface RiderViewProps {
  activeOrder: Order | undefined;
  location: DeliveryLocation;
  earnings: number;
  deliveries: number;
  baseEarnings: number;
  tips: number;
  onCompleteDelivery: () => void;
}

export const RiderView: React.FC<RiderViewProps> = ({
  activeOrder,
  location,
  earnings,
  deliveries,
  baseEarnings,
  tips,
  onCompleteDelivery,
}) => {
  const [otp, setOtp] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const progressPct = activeOrder
    ? activeOrder.stepIndex === 0
      ? 22
      : activeOrder.stepIndex === 1
      ? 48
      : activeOrder.stepIndex === 2
      ? 78
      : 100
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim() === '1234') {
      onCompleteDelivery();
      setOtp('');
      setFeedback({ type: 'ok', text: 'Delivery verified! +₹65 added to your earnings.' });
    } else {
      setFeedback({ type: 'error', text: 'Invalid OTP. Enter 1234 to verify and complete.' });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-stretch">
      {/* Active Delivery Card */}
      <div className="lg:col-span-8 rounded-3xl bg-light-surface-bright surface-card p-6 md:p-7 flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-light-primary">Active delivery</p>
            <h2 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-light-on-surface mt-0.5">
              {activeOrder
                ? `Order #${activeOrder.id} · ${activeOrder.customer}`
                : 'No active deliveries queued'}
            </h2>
            {activeOrder && (
              <p className="text-xs text-light-on-surface-variant mt-1">
                {activeOrder.status} · {activeOrder.items.length} items · {formatINR(activeOrder.total)}
              </p>
            )}
          </div>
          <span className="font-headline text-xl font-bold text-light-primary tabular-nums whitespace-nowrap">
            {activeOrder?.stepIndex === 3 ? 'Delivered' : '1.2 km · 9 min'}
          </span>
        </div>

        {/* Modern Route Preview */}
        <div className="rounded-2xl bg-gradient-to-br from-light-surface-container-low via-light-secondary-container/40 to-light-surface-container p-5 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-brand-obsidian text-white flex items-center justify-center shrink-0">
                <Store className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-light-on-surface truncate">{location.hubName}</p>
                <p className="text-[11px] text-light-on-surface-variant truncate">DB Road, {location.label}</p>
              </div>
            </div>

            <ArrowRight className="hidden sm:block w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />

            <div className="flex items-center gap-3 sm:flex-row-reverse sm:text-right min-w-0">
              <span className="w-10 h-10 rounded-xl bg-badge-amber text-on-badge-amber flex items-center justify-center shrink-0">
                <Home className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-light-on-surface">Customer drop-off</p>
                <p className="text-[11px] text-light-on-surface-variant truncate">
                  {activeOrder ? activeOrder.address : '42 Green Valley, Race Course'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="w-full h-2.5 rounded-full bg-light-surface-bright overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-forest via-light-primary to-brand-emerald rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-medium text-light-on-surface-variant tabular-nums">
              <span>Dispatched from hub</span>
              <span>{progressPct}% complete</span>
            </div>
          </div>
        </div>

        {/* OTP Verification */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 p-5 rounded-2xl bg-light-surface-container-low/80 border border-light-outline-variant/65"
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="rider-otp-input"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-light-on-surface"
            >
              <ShieldCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <span>Delivery OTP verification (use 1234)</span>
            </label>
            <input
              id="rider-otp-input"
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, ''));
                if (feedback) setFeedback(null);
              }}
              placeholder="Enter 4-digit OTP"
              className="w-52 rounded-xl border border-light-outline-variant bg-light-surface-bright px-4 py-2.5 font-mono text-sm font-semibold text-light-on-surface tracking-widest focus:border-light-primary"
            />
          </div>

          <div className="flex flex-col sm:items-end gap-2">
            {feedback && (
              <p
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  feedback.type === 'ok' ? 'text-light-primary' : 'text-light-error'
                }`}
              >
                {feedback.type === 'ok' && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{feedback.text}</span>
              </p>
            )}
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-brand-obsidian text-white text-sm font-bold hover:bg-light-primary transition-colors whitespace-nowrap"
            >
              Verify &amp; complete
            </button>
          </div>
        </form>
      </div>

      {/* Obsidian Daily Earnings Card */}
      <aside className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-brand-obsidian via-[#0f2e1d] to-[#081d12] text-white p-7 surface-dark-elevated border border-white/10 flex flex-col justify-between gap-8">
        <div>
          <p className="text-xs font-medium text-brand-mint">Daily earnings summary</p>
          <p className="font-headline text-5xl font-bold text-white tabular-nums mt-2 tracking-tight">
            {formatINR(earnings)}
          </p>
          <p className="text-sm text-white/75 mt-2 tabular-nums">
            {deliveries} deliveries completed today
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/12">
          <div>
            <p className="text-xs text-white/60">Base + surge</p>
            <p className="font-headline text-2xl font-bold text-white tabular-nums mt-0.5">
              {formatINR(baseEarnings)}
            </p>
          </div>
          <div>
            <p className="text-xs text-white/60">Customer tips</p>
            <p className="font-headline text-2xl font-bold text-badge-amber-bright tabular-nums mt-0.5">
              {formatINR(tips)}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
};
