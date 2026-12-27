import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { RECIPE_PRESETS, SMART_SWAPS } from '../data/seed';
import { AiTab, Product } from '../types';
import { formatINR, parseQuickListText } from '../utils/store';
import { ProductImage } from './ProductImage';

interface AiAssistantModalProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  onAddMultiple: (skuIds: string[], openCartAfter?: boolean) => void;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  open,
  onClose,
  products,
  onAddMultiple,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeTab, setActiveTab] = useState<AiTab>('recipe');
  const [activeRecipe, setActiveRecipe] = useState<string>('Vegetable Biryani');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [quickListText, setQuickListText] = useState('2kg tomato, 1l milk, paneer, banana');
  const [parsedMatches, setParsedMatches] = useState<Product[]>([]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setParsedMatches(parseQuickListText(quickListText, products));
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, products, quickListText]);

  const recipeProducts = useMemo(() => {
    const preset = RECIPE_PRESETS[activeRecipe] ?? RECIPE_PRESETS['Vegetable Biryani'];
    return preset.skuIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [activeRecipe, products]);

  useEffect(() => {
    const next: Record<string, boolean> = {};
    recipeProducts.forEach((p) => {
      next[p.id] = p.stock > 0;
    });
    setSelectedIds(next);
  }, [recipeProducts]);

  const toggleIngredient = (id: string) => {
    setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddRecipe = () => {
    const ids = recipeProducts.filter((p) => selectedIds[p.id]).map((p) => p.id);
    if (ids.length === 0) return;
    onAddMultiple(ids, false);
    onClose();
  };

  const handleParseList = () => {
    setParsedMatches(parseQuickListText(quickListText, products));
  };

  const handleAddQuickList = () => {
    const ids = parsedMatches.map((p) => p.id);
    if (ids.length === 0) return;
    onAddMultiple(ids, false);
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  const checkedTotal = recipeProducts
    .filter((p) => selectedIds[p.id])
    .reduce((sum, p) => sum + p.price, 0);

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="ai-modal-title"
      className="modal-center m-auto rounded-3xl bg-light-surface-bright p-0 shadow-2xl max-w-2xl w-[calc(100%-2rem)] text-light-on-surface overflow-hidden"
    >
      <div className="flex flex-col max-h-[85vh]">
        <header className="flex items-start justify-between gap-4 px-6 py-5 bg-gradient-to-r from-brand-obsidian via-brand-forest to-light-primary text-white shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-badge-amber-bright" aria-hidden="true" />
            </span>
            <div>
              <h2 id="ai-modal-title" className="font-headline text-xl font-bold">
                Bucket Buy AI Assistant
              </h2>
              <p className="text-xs text-brand-mint">
                Recipe-to-Cart, quick list import &amp; smart swaps
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Assistant"
            className="w-9 h-9 rounded-full bg-white/12 text-white flex items-center justify-center hover:bg-white/22 transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        {/* Mode Tabs */}
        <div className="px-6 py-3.5 flex flex-wrap gap-2 border-b border-light-outline-variant/60 shrink-0">
          {[
            { id: 'recipe' as const, label: 'Recipe-to-Cart' },
            { id: 'quicklist' as const, label: 'Quick list import' },
            { id: 'swaps' as const, label: 'Smart substitutions' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-brand-obsidian text-white'
                    : 'bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-4">
          {activeTab === 'recipe' && (
            <>
              <div className="flex flex-wrap gap-2">
                {Object.keys(RECIPE_PRESETS).map((name) => {
                  const active = activeRecipe === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setActiveRecipe(name)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                          : 'bg-light-surface-bright text-light-on-surface-variant border-light-outline-variant hover:border-light-primary/60'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-light-on-surface-variant">
                {RECIPE_PRESETS[activeRecipe]?.description}
              </p>

              <div className="flex flex-col gap-2.5">
                {recipeProducts.map((p) => (
                  <label
                    key={p.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-light-surface-container-low/85 cursor-pointer hover:bg-light-surface-container transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedIds[p.id])}
                        onChange={() => toggleIngredient(p.id)}
                        className="w-4 h-4 rounded accent-light-primary cursor-pointer"
                      />
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-light-surface-bright shrink-0">
                        <ProductImage src={p.img} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-light-on-surface truncate">{p.name}</p>
                        <p className="text-xs text-light-on-surface-variant">{p.unit}</p>
                      </div>
                    </div>
                    <span className="font-headline text-sm font-bold text-light-on-surface tabular-nums shrink-0 pr-1">
                      {formatINR(p.price)}
                    </span>
                  </label>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-light-on-surface-variant tabular-nums">
                  Selected total:{' '}
                  <strong className="font-headline text-base text-light-on-surface">{formatINR(checkedTotal)}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleAddRecipe}
                  disabled={checkedTotal === 0}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    checkedTotal === 0
                      ? 'bg-light-surface-variant text-light-outline cursor-not-allowed'
                      : 'bg-badge-amber text-on-badge-amber hover:bg-badge-amber-bright shadow-sm'
                  }`}
                >
                  Add all selected to cart
                </button>
              </div>
            </>
          )}

          {activeTab === 'quicklist' && (
            <>
              <div className="flex flex-col gap-2">
                <label htmlFor="quicklist-input" className="text-xs font-bold text-light-on-surface">
                  Paste or type your grocery list (comma-separated)
                </label>
                <textarea
                  id="quicklist-input"
                  rows={3}
                  value={quickListText}
                  onChange={(e) => setQuickListText(e.target.value)}
                  placeholder="e.g. 2kg tomato, 1l milk, paneer, banana"
                  className="w-full rounded-2xl border border-light-outline-variant bg-light-surface-container-low p-3.5 text-sm text-light-on-surface focus:bg-light-surface-bright focus:border-light-primary"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleParseList}
                    className="px-4 py-2 rounded-xl bg-light-secondary-container text-light-on-secondary-container text-xs font-bold hover:bg-light-surface-variant transition-colors"
                  >
                    Match catalog SKUs
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {parsedMatches.length === 0 ? (
                  <p className="text-xs text-light-on-surface-variant py-3 text-center">
                    No exact SKUs matched. Try tomato, milk, paneer, banana, millet, or eggs.
                  </p>
                ) : (
                  parsedMatches.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-light-surface-container-low/85"
                    >
                      <span className="text-xs font-semibold text-light-on-surface">
                        {p.name} ({p.unit})
                      </span>
                      <span className="font-headline text-sm font-bold text-light-primary tabular-nums">
                        {formatINR(p.price)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleAddQuickList}
                  disabled={parsedMatches.length === 0}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    parsedMatches.length === 0
                      ? 'bg-light-surface-variant text-light-outline cursor-not-allowed'
                      : 'bg-badge-amber text-on-badge-amber hover:bg-badge-amber-bright shadow-sm'
                  }`}
                >
                  Add matched items ({parsedMatches.length})
                </button>
              </div>
            </>
          )}

          {activeTab === 'swaps' && (
            <div className="flex flex-col gap-3">
              {SMART_SWAPS.map((swap) => (
                <div
                  key={swap.id}
                  className="rounded-2xl bg-light-surface-container-low/85 p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-light-on-surface">{swap.title}</p>
                    <p className="text-xs text-light-on-surface-variant mt-0.5">{swap.detail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onAddMultiple([swap.targetSkuId], true);
                      onClose();
                    }}
                    className="px-4 py-2 rounded-xl bg-brand-obsidian text-white text-xs font-bold hover:bg-light-primary transition-colors whitespace-nowrap shrink-0"
                  >
                    Add swap
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};
