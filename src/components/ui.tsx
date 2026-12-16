import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Icon from "./Icon";

/* ---------------- Modal ---------------- */

type ModalProps = {
  onClose: () => void;
  labelledBy: string;
  className?: string;
  children: ReactNode;
  /** When false, clicking the backdrop or pressing Escape does nothing. */
  dismissible?: boolean;
};

export function Modal({ onClose, labelledBy, className = "", children, dismissible = true }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const focusable = panel.current?.querySelector<HTMLElement>("[data-autofocus], button, input, select, textarea");
    focusable?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && dismissible) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose, dismissible]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (dismissible && event.target === event.currentTarget) onClose(); }}>
      <div ref={panel} className={`modal ${className}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        {children}
      </div>
    </div>
  );
}

export function CloseButton({ onClick, label = "Close" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" className="icon-button close-button" aria-label={label} onClick={onClick}>
      <Icon name="x" size={20} />
    </button>
  );
}

/* ---------------- Toasts ---------------- */

type Toast = { id: number; message: string; tone: "default" | "success" | "danger" };
type ToastContextValue = { notify: (message: string, tone?: Toast["tone"]) => void };

const ToastContext = createContext<ToastContextValue>({ notify: () => undefined });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((message: string, tone: Toast["tone"] = "default") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3800);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.tone}`}>
            {toast.tone === "success" && <span className="toast-icon"><Icon name="check" size={14} strokeWidth={2.4} /></span>}
            {toast.tone === "danger" && <span className="toast-icon"><Icon name="x" size={14} strokeWidth={2.4} /></span>}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

/* ---------------- Avatar ---------------- */

const AVATAR_TINTS = ["#ece7f7", "#e6f0ea", "#f6ece2", "#e5eef6", "#f5e6ea", "#eef0e2"];

export function Avatar({ name, src, size = 36, className = "" }: { name: string; src?: string; size?: number; className?: string }) {
  const initial = name.trim()[0]?.toUpperCase() ?? "?";
  const tint = AVATAR_TINTS[name.charCodeAt(0) % AVATAR_TINTS.length];
  return (
    <span className={`avatar ${className}`} style={{ width: size, height: size, fontSize: Math.round(size * 0.4), background: src ? undefined : tint }} aria-hidden="true">
      {src ? <img src={src} alt="" /> : initial}
    </span>
  );
}

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

/* ---------------- Inline field error ---------------- */

export function FieldError({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <p className="field-error" role="alert" id={id}>
      <Icon name="alert" size={16} />
      <span>{children}</span>
    </p>
  );
}

/* ---------------- Select ---------------- */

type SelectProps<T extends string | number> = {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
  className?: string;
  icon?: ReactNode;
};

export function Select<T extends string | number>({ value, options, onChange, label, className = "", icon }: SelectProps<T>) {
  return (
    <label className={`select ${className}`}>
      <span className="visually-hidden">{label}</span>
      {icon}
      <select
        value={String(value)}
        onChange={(event) => {
          const match = options.find((option) => String(option.value) === event.target.value);
          if (match) onChange(match.value);
        }}
      >
        {options.map((option) => <option key={String(option.value)} value={String(option.value)}>{option.label}</option>)}
      </select>
      <Icon name="chevronDown" size={16} className="select-chevron" />
    </label>
  );
}
