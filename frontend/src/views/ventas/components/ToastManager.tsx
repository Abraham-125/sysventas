// components/ToastManager.tsx
import { useState, useCallback, forwardRef, useImperativeHandle } from "react";
import ToastAgregado from "./ToastAgregado";

export type ToastHandle = {
  addToast: (message: string) => void;
};

type Toast = {
  id: number;
  message: string;
};

let toastIdCounter = 0;

const ToastManager = forwardRef<ToastHandle>((_, ref) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string) => {
    const newToast: Toast = { id: ++toastIdCounter, message };
    setToasts((prev) => [...prev, newToast]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useImperativeHandle(ref, () => ({
    addToast,
  }));

  return (
    <div
      className="toast-container position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 1001 }}
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <ToastAgregado key={toast.id} {...toast} onClose={removeToast} />
      ))}
    </div>
  );
});

export default ToastManager;
