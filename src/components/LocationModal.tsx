import React, { useEffect, useRef } from 'react';
import { Check, MapPin, X } from 'lucide-react';
import { DELIVERY_LOCATIONS } from '../data/seed';

interface LocationModalProps {
  open: boolean;
  selectedId: string;
  onSelect: (locationId: string) => void;
  onClose: () => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  open,
  selectedId,
  onSelect,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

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
      aria-labelledby="location-modal-title"
      className="modal-center m-auto rounded-2xl bg-light-surface-bright border border-light-outline-variant p-0 shadow-2xl max-w-md w-[calc(100%-2rem)] text-light-on-surface"
    >
      <div className="flex flex-col">
        <header className="flex items-center justify-between px-5 py-4 border-b border-light-outline-variant">
          <h2 id="location-modal-title" className="font-headline text-base font-semibold text-light-on-surface">
            Choose delivery location
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location picker"
            className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center hover:bg-light-surface-variant"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="p-4 flex flex-col gap-2">
          {DELIVERY_LOCATIONS.map((loc) => {
            const active = loc.id === selectedId;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => {
                  onSelect(loc.id);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                  active
                    ? 'bg-light-secondary-container/50 border-light-primary'
                    : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MapPin className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-light-on-surface truncate">{loc.label}</p>
                    <p className="text-xs text-light-on-surface-variant truncate">
                      {loc.hubName} · {loc.etaMins} mins ETA
                    </p>
                  </div>
                </div>
                {active && <Check className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
};
