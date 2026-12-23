"use client";
import { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

type ToastType = "error" | "success" | "info" | "warning";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  leaving: boolean;
}

interface ToastContextValue {
  error:   (message: string) => void;
  success: (message: string) => void;
  info:    (message: string) => void;
  warning: (message: string) => void;
}

const ToastCtx = createContext<ToastContextValue | null>(null);

const DURATION = 4000;
const EXIT_MS  = 260;

const Icons: Record<ToastType, React.ReactNode> = {
  error: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="10" fill="#ff453a"/>
      <path d="M6.5 6.5l7 7M13.5 6.5l-7 7" stroke="#fff" strokeWidth="1.9" strokeLinecap="round"/>
    </svg>
  ),
  success: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="10" fill="#30d158"/>
      <path d="M5.5 10l3.5 3.5 5.5-6" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  info: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="10" fill="#0a84ff"/>
      <path d="M10 9v5.5" stroke="#fff" strokeWidth="1.9" strokeLinecap="round"/>
      <circle cx="10" cy="6" r="1.2" fill="#fff"/>
    </svg>
  ),
  warning: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="10" fill="#ff9f0a"/>
      <path d="M10 6v5.5" stroke="#fff" strokeWidth="1.9" strokeLinecap="round"/>
      <circle cx="10" cy="14.5" r="1.2" fill="#fff"/>
    </svg>
  ),
};

const BAR_COLOR: Record<ToastType, string> = {
  error:   "#ff453a",
  success: "#30d158",
  info:    "#0a84ff",
  warning: "#ff9f0a",
};

function ToastPortal({ toasts, onDismiss }: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted || toasts.length === 0) return null;

  return createPortal(
    <div className="toast-portal" aria-live="polite" aria-atomic="false">
      {toasts.map((t, i) => {
        const stack = toasts.length - 1 - i; // 0 = newest/front
        return (
          <div
            key={t.id}
            role="alert"
            className={`toast-pill toast-pill--${t.type}${t.leaving ? " toast-pill--out" : ""}`}
            data-stack={stack}
            onClick={() => onDismiss(t.id)}
          >
            <span className="toast-pill__icon">{Icons[t.type]}</span>
            <span className="toast-pill__msg">{t.message}</span>
            {!t.leaving && (
              <span
                className="toast-pill__bar"
                style={{ background: BAR_COLOR[t.type], animationDuration: `${DURATION}ms` }}
              />
            )}
          </div>
        );
      })}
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
    // keep at most 3 visible
    setToasts(prev => [...prev.slice(-2), { id, message, type, leaving: false }]);
    timers.current.set(id, setTimeout(() => dismiss(id), DURATION));
  }, [dismiss]);

  const ctx: ToastContextValue = {
    error:   (m) => show(m, "error"),
    success: (m) => show(m, "success"),
    info:    (m) => show(m, "info"),
    warning: (m) => show(m, "warning"),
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
