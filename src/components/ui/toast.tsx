"use client";
import * as React from "react";
import { createContext, useContext, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

type ToastVariant = "default" | "success" | "error";
type Toast = { id: number; title: string; description?: string; variant?: ToastVariant };

type ToastCtx = {
  toast: (t: Omit<Toast, "id">) => void;
};

const Ctx = createContext<ToastCtx | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { ...t, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 4200);
  }, []);

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto w-80 rounded-lg border bg-background p-4 shadow-lg",
              t.variant === "success" && "border-neem-300 bg-neem-50",
              t.variant === "error" && "border-red-300 bg-red-50"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="text-sm font-semibold">{t.title}</div>
                {t.description && (
                  <div className="mt-1 text-xs text-muted-foreground">{t.description}</div>
                )}
              </div>
              <button
                aria-label="Dismiss"
                className="text-muted-foreground hover:text-foreground"
                onClick={() =>
                  setToasts((prev) => prev.filter((x) => x.id !== t.id))
                }
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    return {
      toast: () => {},
    } as ToastCtx;
  }
  return ctx;
}
