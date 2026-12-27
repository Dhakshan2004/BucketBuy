import React from 'react';
import {
  ChevronDown,
  MapPin,
  Package,
  Search,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { CartMetrics, DeliveryLocation, RoleView } from '../types';
import { formatINR } from '../utils/store';

interface HeaderProps {
  role: RoleView;
  onRoleChange: (role: RoleView) => void;
  search: string;
  onSearchChange: (val: string) => void;
  location: DeliveryLocation;
  onOpenLocation: () => void;
  onOpenAi: () => void;
  onOpenCart: () => void;
  cartMetrics: CartMetrics;
}

const ROLE_OPTIONS: Array<{ id: RoleView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'customer', label: 'Customer', icon: Store },
  { id: 'admin', label: 'Admin', icon: Package },
  { id: 'rider', label: 'Rider', icon: Truck },
];

export const Header: React.FC<HeaderProps> = ({
  role,
  onRoleChange,
  search,
  onSearchChange,
  location,
  onOpenLocation,
  onOpenAi,
  onOpenCart,
  cartMetrics,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-light-surface-bright/85 backdrop-blur-xl border-b border-light-outline-variant/70">
      {/* Mobile Header (< md) */}
      <div className="md:hidden px-4 pt-3 pb-3 flex flex-col gap-2.5 bg-gradient-to-b from-light-secondary-container/40 to-transparent">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenLocation}
            className="text-left min-w-0 flex-1"
            aria-label="Change delivery location"
          >
            <div className="flex items-center gap-1 text-[11px] font-semibold tracking-wide text-light-primary">
              <span>Delivery in</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-headline text-2xl font-bold tracking-tight text-light-on-surface leading-none tabular-nums">
                {location.etaMins} mins
              </span>
              <Zap className="w-4 h-4 text-badge-amber fill-badge-amber shrink-0" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-1 text-xs text-light-on-surface-variant truncate mt-0.5">
              <span className="truncate">{location.shortArea}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0 text-light-outline" aria-hidden="true" />
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="px-3 py-1.5 rounded-full bg-light-surface-bright border border-light-outline-variant text-xs font-bold text-light-on-surface tabular-nums whitespace-nowrap shrink-0 surface-card"
              aria-label={`Open cart, ${cartMetrics.count} items`}
            >
              {formatINR(cartMetrics.total)}
            </button>
            <button
              type="button"
              onClick={onOpenAi}
              className="w-9 h-9 rounded-full bg-brand-obsidian text-light-on-primary flex items-center justify-center shrink-0 hover:bg-light-primary transition-colors"
              aria-label="Open AI Assistant"
            >
              <Sparkles className="w-4 h-4 text-badge-amber-bright" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder='Search "tomato", "milk", "millet"'
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-light-surface-container-low border border-transparent text-sm text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-bright focus:border-light-primary transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Workspace role view"
          className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-light-surface-container"
        >
          {ROLE_OPTIONS.map(({ id, label, icon: Icon }) => {
            const active = role === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onRoleChange(id)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                  active
                    ? 'bg-brand-obsidian text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop & Tablet Header (>= md) */}
      <div className="hidden md:block max-w-7xl mx-auto px-6 py-3">
        <div className="flex items-center justify-between gap-4 lg:gap-6">
          {/* Brand & Location */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onRoleChange('customer')}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-obsidian via-brand-forest to-light-primary text-light-on-primary flex items-center justify-center shadow-sm shrink-0 hover:scale-[1.03] transition-transform"
              aria-label="Go to customer storefront"
            >
              <ShoppingBasket className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-lg font-bold tracking-tight text-light-on-surface whitespace-nowrap">
                  Bucket Buy
                </span>
                <span className="text-[11px] font-semibold text-light-primary whitespace-nowrap tabular-nums">
                  {location.etaMins} min
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenLocation}
                className="inline-flex items-center gap-1 text-left text-xs text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
                <span>{location.label}</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0 text-light-outline" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md relative group">
            <Search
              className="w-4 h-4 text-light-outline group-focus-within:text-light-primary absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tomatoes, A2 milk, foxtail millet..."
              className="w-full pl-10 pr-9 py-2.5 rounded-full bg-light-surface-container-low border border-transparent text-sm text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-bright focus:border-light-primary focus:ring-4 focus:ring-light-secondary-container/70 transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Role Switcher + AI Trigger + Cart Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="tablist"
              aria-label="Role views"
              className="inline-flex items-center gap-0.5 p-1 rounded-full bg-light-surface-container"
            >
              {ROLE_OPTIONS.map(({ id, label, icon: Icon }) => {
                const active = role === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => onRoleChange(id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                      active
                        ? 'bg-light-surface-bright text-brand-obsidian shadow-xs'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-light-primary' : ''}`} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenAi}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-secondary-container/80 text-light-on-secondary-container hover:bg-light-secondary-container text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-light-primary" aria-hidden="true" />
              <span className="hidden lg:inline">AI Assistant</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-obsidian text-light-on-primary hover:bg-brand-forest text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 transition-all duration-150 surface-card"
            >
              <ShoppingCart className="w-4 h-4 shrink-0 text-brand-mint" aria-hidden="true" />
              <span>
                {cartMetrics.count} · {formatINR(cartMetrics.total)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
