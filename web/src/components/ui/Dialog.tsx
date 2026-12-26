"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

/**
 * Native <dialog>: focus trap, Escape, focus return and top layer come from the
 * browser. Content is kept while closing so the exit animation is never empty.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  side = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  side?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [kept, setKept] = useState({ title, description, children });

  if (open && (kept.children !== children || kept.title !== title || kept.description !== description)) {
    setKept({ title, description, children });
  }

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      // Start on the first field when there is one, never on the close button.
      (el.querySelector<HTMLElement>("[data-autofocus]") ?? el).focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={`sheet ${side ? "sheet-side" : "sheet-center"}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <h2 id={titleId} className="text-[23px] leading-tight font-semibold tracking-[-0.015em]">
              {kept.title}
            </h2>
            {kept.description && <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{kept.description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="btn btn-icon btn-text -mt-2 -mr-2">
            <X size={20} />
          </button>
        </div>
        {kept.children && <div className="mt-6">{kept.children}</div>}
      </div>
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  action,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={description}>
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-text" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>
          {action}
        </button>
      </div>
    </Dialog>
  );
}
