"use client";
import { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

type ToastType = "error" | "success" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  leaving: boolean;
}

interface ToastContextValue {
  error: (message: string) => void;
  success: (message: string) => void;
  info: (message: string) => void;
}

const ToastCtx = createContext<ToastContextValue | null>(null);

const DURATION = 4000;
const EXIT_MS = 280;

const icon_error = (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <circle cx="9" cy="9" r="9" fill="#ff453a"/>
    <path d="M6 6l6 6M12 6l-6 6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
);
const icon_success = (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <circle cx="9" cy="9" r="9" fill="#30d158"/>
    <path d="M5 9l3 3 5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const icon_info = (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <circle cx="9" cy="9" r="9" fill="#0a84ff"/>
    <path d="M9 8v5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="9" cy="5.5" r="1" fill="#fff"/>
  </svg>
);

const ICONS: Record<ToastType, React.ReactNode> = {
  error: icon_error,
  success: icon_success,
  info: icon_info,
};

function ToastPortal({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: string) => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted || toasts.length === 0) return null;
  return createPortal(
    <div className="opexa-toast-portal" aria-live="polite" aria-atomic="false">
      {toasts.map(t => (
        <div
          key={t.id}
          role="alert"
          className={`opexa-toast${t.leaving ? " leaving" : ""}`}
          onClick={() => onDismiss(t.id)}
        >
          <span className="opexa-toast-icon">{ICONS[t.type]}</span>
          <span className="opexa-toast-msg">{t.message}</span>
        </div>
      ))}
    </div>,
    document.body
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    if (timers.current.has(id)) {
      clearTimeout(timers.current.get(id)!);
      timers.current.delete(id);
    }
    setToasts(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t));
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), EXIT_MS);
  }, []);

  const show = useCallback((message: string, type: ToastType) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev.slice(-2), { id, message, type, leaving: false }]);
    timers.current.set(id, setTimeout(() => dismiss(id), DURATION));
  }, [dismiss]);

  const ctx: ToastContextValue = {
    error: (m) => show(m, "error"),
    success: (m) => show(m, "success"),
    info: (m) => show(m, "info"),
  };

  return (
    <ToastCtx.Provider value={ctx}>
      {children}
      <ToastPortal toasts={toasts} onDismiss={dismiss} />
    </ToastCtx.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be inside ToastProvider");
  return ctx;
}
