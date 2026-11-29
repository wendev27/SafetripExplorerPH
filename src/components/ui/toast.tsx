"use client";

import React, { useEffect, useRef, useState } from "react";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
  duration?: number;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextType | undefined>(
  undefined,
);

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const removeToast = (id: string) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const addToast = (toast: Omit<Toast, "id">) => {
    nextId.current += 1;
    const id = `toast-${nextId.current}`;
    const newToast = { ...toast, id, duration: toast.duration || 3000 };

    setToasts((prev) => [...prev, newToast]);

    const timer = setTimeout(() => {
      removeToast(id);
    }, newToast.duration);
    timers.current.set(id, timer);
  };

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
}

function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed right-4 top-4 z-50 w-[min(24rem,calc(100vw-2rem))] space-y-2" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.type === "error" ? "alert" : "status"}
          className={`
            rounded-xl border border-white/20 px-4 py-3 shadow-lg transition-all duration-300 ease-in-out
            ${
              toast.type === "success"
                ? "bg-success-700 text-white"
                : toast.type === "error"
                  ? "bg-danger-700 text-white"
                  : "bg-brand-800 text-white"
            }
          `}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm leading-5">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              type="button"
              aria-label="Dismiss notification"
              className="rounded-md px-1 text-lg leading-none text-white/80 hover:bg-white/10 hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
