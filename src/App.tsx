import { useCallback, useEffect, useMemo, useState } from 'react';
import { Database, X } from 'lucide-react';
import { AdminView } from './components/AdminView';
import { AiAssistantModal } from './components/AiAssistantModal';
import { CartDrawer } from './components/CartDrawer';
import { CustomerView } from './components/CustomerView';
import { FloatingCartBar } from './components/FloatingCartBar';
import { Header } from './components/Header';
import { LocationModal } from './components/LocationModal';
import { RiderView } from './components/RiderView';
import {
  DELIVERY_LOCATIONS,
  FALLBACK_NEW_SKU_IMAGE,
  ORDER_STEPS,
} from './data/seed';
import {
  AppState,
  DietaryTag,
  ProductCategory,
  RoleView,
  SortOption,
} from './types';
import { api } from './utils/api';
import {
  computeCartMetrics,
  formatINR,
  loadAppState,
  saveAppState,
} from './utils/store';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [dbMode, setDbMode] = useState<'checking' | 'mongodb' | 'local'>('checking');
  const [dbBannerDismissed, setDbBannerDismissed] = useState(false);
  const [dbMessage, setDbMessage] = useState<string>('');
  const [cartOpen, setCartOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Hydrate catalog, orders, and rider stats from MongoDB backend if configured
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const health = await api.getHealth();
        if (!active) return;

        if (!health.connected) {
          setDbMode('local');
          setDbMessage(health.message);
          return;
        }

        const store = await api.getStore();
        if (!active) return;

        setDbMode('mongodb');
        setDbMessage('');
        setState((prev) => ({
          ...prev,
          products: store.products,
          orders: store.orders,
          riderEarnings: store.rider.earnings,
          riderDeliveries: store.rider.deliveries,
          riderBaseEarnings: store.rider.baseEarnings,
          riderTips: store.rider.tips,
        }));
      } catch {
        if (!active) return;
        setDbMode('local');
        setDbMessage('Add MONGODB_URI in Settings → Secrets to connect MongoDB. Changes currently save locally.');
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const currentLocation = useMemo(
    () => DELIVERY_LOCATIONS.find((l) => l.id === state.locationId) ?? DELIVERY_LOCATIONS[0],
    [state.locationId]
  );

  const cartMetrics = useMemo(
    () => computeCartMetrics(state.cart, state.products, state.promoApplied),
    [state.cart, state.products, state.promoApplied]
  );

  const handleRoleChange = (role: RoleView) => {
    setState((prev) => ({ ...prev, role }));
  };

  const handleSearchChange = (search: string) => {
    setState((prev) => ({ ...prev, search }));
  };

  const handleCategoryChange = (category: ProductCategory) => {
    setState((prev) => ({ ...prev, category }));
  };

  const handleDietaryToggle = (tag: DietaryTag) => {
    setState((prev) => ({
      ...prev,
      dietary: prev.dietary === tag ? null : tag,
    }));
  };

  const handleSortChange = (sort: SortOption) => {
    setState((prev) => ({ ...prev, sort }));
  };

  const handleResetFilters = () => {
    setState((prev) => ({
      ...prev,
      category: 'All',
      dietary: null,
      search: '',
      sort: 'featured',
    }));
  };

  const handleWeightChange = (productId: string, weight: string) => {
    setState((prev) => ({
      ...prev,
      selectedWeights: { ...prev.selectedWeights, [productId]: weight },
    }));
  };

  const handleIncrement = (productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: {
        ...prev.cart,
        [productId]: (prev.cart[productId] || 0) + 1,
      },
    }));
  };

  const handleDecrement = (productId: string) => {
    setState((prev) => {
      const nextQty = Math.max(0, (prev.cart[productId] || 0) - 1);
      const nextCart = { ...prev.cart };
      if (nextQty === 0) {
        delete nextCart[productId];
      } else {
        nextCart[productId] = nextQty;
      }
      return { ...prev, cart: nextCart };
    });
  };

  const handleAddMultiple = (skuIds: string[], openCartAfter = false) => {
    if (skuIds.length === 0) return;
    setState((prev) => {
      const nextCart = { ...prev.cart };
      skuIds.forEach((id) => {
        nextCart[id] = (nextCart[id] || 0) + 1;
      });
      return { ...prev, cart: nextCart };
    });
    showToast(`Added ${skuIds.length} ${skuIds.length === 1 ? 'item' : 'items'} to your basket.`);
    if (openCartAfter) {
      setCartOpen(true);
    }
  };

  const handleApplyPromo = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'FRESH50') {
      setState((prev) => ({ ...prev, promoApplied: true, promoCode: normalized }));
      showToast('Promo FRESH50 applied — ₹50 off.');
      return { ok: true, message: 'FRESH50 applied — ₹50 off your order!' };
    }
    setState((prev) => ({ ...prev, promoApplied: false, promoCode: normalized }));
    return { ok: false, message: 'Try promo code FRESH50 for ₹50 off.' };
  };

  const handlePlaceOrder = async (slot: string, paymentMethod: string) => {
    if (cartMetrics.count === 0) return;
    const cartEntries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
    const customer = `You (${currentLocation.shortArea})`;
    const address = `14 Bharathi Park Rd, ${currentLocation.label}`;

    if (dbMode === 'mongodb') {
      try {
        const res = await api.placeOrder({
          customer,
          address,
          slot,
          paymentMethod,
          promoCode: state.promoApplied ? 'FRESH50' : undefined,
          items: cartEntries.map(([productId, qty]) => ({ productId, qty })),
        });
        setState((prev) => ({
          ...prev,
          products: res.products,
          orders: [res.order, ...prev.orders],
          cart: {},
          promoApplied: false,
          promoCode: '',
        }));
        setCartOpen(false);
        showToast(`Order #${res.order.id} saved to MongoDB (${formatINR(res.order.total)}).`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to place order.');
      }
      return;
    }

    const orderItems = cartEntries.map(([id, qty]) => {
      const product = state.products.find((p) => p.id === id);
      return { id, name: product ? product.name : id, qty, picked: false };
    });

    const newId = `FB-${Math.floor(2400 + Math.random() * 599)}`;
    const total = cartMetrics.total;

    setState((prev) => ({
      ...prev,
      orders: [
        {
          id: newId,
          customer,
          address,
          status: 'Confirmed',
          stepIndex: 0,
          total,
          slot,
          paymentMethod,
          items: orderItems,
        },
        ...prev.orders,
      ],
      cart: {},
      promoApplied: false,
      promoCode: '',
    }));
    setCartOpen(false);
    showToast(`Order #${newId} confirmed (${formatINR(total)}).`);
  };

  const handleAdvanceTracking = async () => {
    const activeOrder = state.orders[0];
    if (!activeOrder) return;
    const nextStep = (activeOrder.stepIndex + 1) % 4;
    const nextStatus = ORDER_STEPS[nextStep];

    setState((prev) => {
      if (prev.orders.length === 0) return prev;
      const [first, ...rest] = prev.orders;
      return {
        ...prev,
        orders: [{ ...first, stepIndex: nextStep, status: nextStatus }, ...rest],
      };
    });

    if (dbMode === 'mongodb') {
      try {
        await api.updateOrderStatus(activeOrder.id, nextStep);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to sync order status.');
      }
    }
  };

  const handleReorder = (orderId: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    setState((prev) => {
      const nextCart = { ...prev.cart };
      order.items.forEach((it) => {
        nextCart[it.id] = (nextCart[it.id] || 0) + it.qty;
      });
      return { ...prev, cart: nextCart };
    });
    setCartOpen(true);
    showToast(`Loaded items from #${order.id} into your basket.`);
  };

  // Admin Handlers
  const handleToggleItemPicked = async (orderId: string, itemIdx: number) => {
    const targetOrder = state.orders.find((o) => o.id === orderId);
    const targetItem = targetOrder?.items[itemIdx];
    const nextPicked = targetItem ? !targetItem.picked : true;

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          items: ord.items.map((it, idx) =>
            idx === itemIdx ? { ...it, picked: nextPicked } : it
          ),
        };
      }),
    }));

    if (dbMode === 'mongodb') {
      try {
        await api.updateOrderItem(orderId, { itemIndex: itemIdx, picked: nextPicked });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to update picked state.');
      }
    }
  };

  const handleSubstituteItem = async (orderId: string, itemIdx: number) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          items: ord.items.map((it, idx) =>
            idx === itemIdx ? { ...it, substituted: true, picked: true } : it
          ),
        };
      }),
    }));
    showToast('Marked item as substituted and picked.');

    if (dbMode === 'mongodb') {
      try {
        await api.updateOrderItem(orderId, { itemIndex: itemIdx, substituted: true, picked: true });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to save substitution.');
      }
    }
  };

  const handleDispatchOrder = async (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.id === orderId ? { ...ord, status: 'Out for Delivery', stepIndex: 2 } : ord
      ),
    }));
    showToast(`Order #${orderId} dispatched to rider.`);

    if (dbMode === 'mongodb') {
      try {
        await api.updateOrderStatus(orderId, 2);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to update dispatch status.');
      }
    }
  };

  const handleAddSku = async (payload: {
    name: string;
    category: Exclude<ProductCategory, 'All'>;
    price: number;
    stock: number;
  }) => {
    if (dbMode === 'mongodb') {
      try {
        const res = await api.createProduct(payload);
        setState((prev) => ({
          ...prev,
          products: [res.product, ...prev.products],
        }));
        showToast(`Saved "${res.product.name}" to MongoDB.`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to add SKU.');
      }
      return;
    }

    setState((prev) => ({
      ...prev,
      products: [
        {
          id: `sku-${Date.now()}`,
          name: payload.name,
          category: payload.category,
          price: payload.price,
          mrp: Math.round(payload.price * 1.2),
          unit: '500 g',
          weights: ['250 g', '500 g', '1 kg'],
          stock: payload.stock,
          tags: ['Organic'],
          img: FALLBACK_NEW_SKU_IMAGE,
        },
        ...prev.products,
      ],
    }));
    showToast(`Added "${payload.name}" to live catalog.`);
  };

  const handleAdjustStock = async (productId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      ),
    }));

    if (dbMode === 'mongodb') {
      try {
        const res = await api.updateStock(productId, { delta });
        setState((prev) => ({
          ...prev,
          products: prev.products.map((p) => (p.id === productId ? res.product : p)),
        }));
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to sync stock.');
      }
    }
  };

  const handleToggleStockZero = async (productId: string) => {
    const existing = state.products.find((p) => p.id === productId);
    const nextStock = existing && existing.stock === 0 ? 15 : 0;

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stock: nextStock } : p
      ),
    }));

    if (dbMode === 'mongodb') {
      try {
        const res = await api.updateStock(productId, { stock: nextStock });
        setState((prev) => ({
          ...prev,
          products: prev.products.map((p) => (p.id === productId ? res.product : p)),
        }));
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to update stock.');
      }
    }
  };

  // Rider Handler
  const handleCompleteDelivery = async () => {
    const activeOrderId = state.orders[0]?.id;

    if (dbMode === 'mongodb') {
      try {
        const res = await api.completeRiderDelivery({ orderId: activeOrderId, otp: '1234' });
        setState((prev) => {
          const updatedOrders = res.order
            ? prev.orders.map((o) => (o.id === res.order!.id ? res.order! : o))
            : prev.orders;
          return {
            ...prev,
            orders: updatedOrders,
            riderEarnings: res.rider.earnings,
            riderBaseEarnings: res.rider.baseEarnings,
            riderTips: res.rider.tips,
            riderDeliveries: res.rider.deliveries,
          };
        });
        showToast('Delivery completed & saved to MongoDB! +₹65 added.');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to complete delivery.');
      }
      return;
    }

    setState((prev) => {
      const updatedOrders =
        prev.orders.length > 0
          ? [
              { ...prev.orders[0], status: 'Delivered' as const, stepIndex: 3 },
              ...prev.orders.slice(1),
            ]
          : prev.orders;
      return {
        ...prev,
        orders: updatedOrders,
        riderEarnings: prev.riderEarnings + 65,
        riderBaseEarnings: prev.riderBaseEarnings + 55,
        riderTips: prev.riderTips + 10,
        riderDeliveries: prev.riderDeliveries + 1,
      };
    });
    showToast('Delivery completed! +₹65 added to earnings.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-light-surface-container-low via-light-surface to-light-surface-bright">
      <Header
        role={state.role}
        onRoleChange={handleRoleChange}
        search={state.search}
        onSearchChange={handleSearchChange}
        location={currentLocation}
        onOpenLocation={() => setLocationOpen(true)}
        onOpenAi={() => setAiOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        cartMetrics={cartMetrics}
      />

      {dbMode === 'local' && !dbBannerDismissed && (
        <div className="bg-light-surface-container border-b border-light-outline-variant/80 px-4 sm:px-6 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs text-light-on-surface-variant">
            <div className="flex items-center gap-2 min-w-0">
              <Database className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
              <span className="truncate">
                {dbMessage || 'Add MONGODB_URI in Settings → Secrets to persist data to MongoDB.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDbBannerDismissed(true)}
              aria-label="Dismiss database notice"
              className="text-light-on-surface-variant hover:text-light-on-surface shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 md:py-7 pb-28">
        {state.role === 'customer' && (
          <CustomerView
            products={state.products}
            cart={state.cart}
            selectedWeights={state.selectedWeights}
            orders={state.orders}
            category={state.category}
            dietary={state.dietary}
            sort={state.sort}
            search={state.search}
            location={currentLocation}
            onCategoryChange={handleCategoryChange}
            onDietaryToggle={handleDietaryToggle}
            onSortChange={handleSortChange}
            onResetFilters={handleResetFilters}
            onWeightChange={handleWeightChange}
            onIncrement={handleIncrement}
            onDecrement={handleDecrement}
            onAdvanceTracking={handleAdvanceTracking}
            onReorder={handleReorder}
            onOpenAi={() => setAiOpen(true)}
            onNotify={showToast}
          />
        )}

        {state.role === 'admin' && (
          <AdminView
            products={state.products}
            orders={state.orders}
            onToggleItemPicked={handleToggleItemPicked}
            onSubstituteItem={handleSubstituteItem}
            onDispatchOrder={handleDispatchOrder}
            onAddSku={handleAddSku}
            onAdjustStock={handleAdjustStock}
            onToggleStockZero={handleToggleStockZero}
          />
        )}

        {state.role === 'rider' && (
          <RiderView
            activeOrder={state.orders[0]}
            location={currentLocation}
            earnings={state.riderEarnings}
            deliveries={state.riderDeliveries}
            baseEarnings={state.riderBaseEarnings}
            tips={state.riderTips}
            onCompleteDelivery={handleCompleteDelivery}
          />
        )}
      </main>

      <footer className="border-t border-light-outline-variant/60 bg-light-surface-bright/80 py-5 px-4 sm:px-6 mb-16 md:mb-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-light-on-surface-variant">
          <p>© {new Date().getFullYear()} Bucket Buy · Express Grocery Delivery</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleRoleChange('customer')}
              className="hover:text-light-primary transition-colors"
            >
              Storefront
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              className="hover:text-light-primary transition-colors"
            >
              Store Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('rider')}
              className="hover:text-light-primary transition-colors"
            >
              Rider App
            </button>
          </div>
        </div>
      </footer>

      <FloatingCartBar
        metrics={cartMetrics}
        visible={state.role === 'customer'}
        onOpenCart={() => setCartOpen(true)}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={state.cart}
        products={state.products}
        selectedWeights={state.selectedWeights}
        metrics={cartMetrics}
        promoApplied={state.promoApplied}
        promoCode={state.promoCode}
        location={currentLocation}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onSmartSwap={() => handleAddMultiple(['sku-millets'])}
        onApplyPromo={handleApplyPromo}
        onPlaceOrder={handlePlaceOrder}
      />

      <AiAssistantModal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        products={state.products}
        onAddMultiple={handleAddMultiple}
      />

      <LocationModal
        open={locationOpen}
        selectedId={state.locationId}
        onSelect={(locationId) => {
          setState((prev) => ({ ...prev, locationId }));
          const chosen = DELIVERY_LOCATIONS.find((l) => l.id === locationId);
          if (chosen) showToast(`Delivery set to ${chosen.label} (${chosen.etaMins} mins).`);
        }}
        onClose={() => setLocationOpen(false)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter fixed top-20 right-4 z-50 rounded-xl bg-light-inverse-surface text-light-inverse-on-surface px-4 py-2.5 text-xs font-medium shadow-lg max-w-xs"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
