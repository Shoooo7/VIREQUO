"use client";
// Маленькие переиспользуемые элементы.
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useI18n } from "@/components/providers/LanguageProvider";

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="fade-up mb-8 space-y-3 pt-8 sm:pt-12">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="h1">{title}</h1>
      {children && <div className="max-w-2xl text-sm leading-relaxed text-muted">{children}</div>}
    </header>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="panel space-y-3 py-10 text-center">
      <p className="font-serif text-2xl">{title}</p>
      {children && <div className="text-sm text-muted">{children}</div>}
    </div>
  );
}

export function DemoBadge({ children }: { children: ReactNode }) {
  return <span className="badge-demo">{children}</span>;
}

/** Модальное окно на стандартном элементе <dialog>: сам закрывается по Esc и держит фокус */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open) ref.current?.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose}
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-card border border-line bg-card p-5 text-ink backdrop:bg-black/70">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="h2">{title}</h2>
        <button type="button" className="btn btn-small" onClick={onClose} aria-label={t("Закрыть", "Close")}><X size={16} /></button>
      </div>
      {open && children}
    </dialog>
  );
}
