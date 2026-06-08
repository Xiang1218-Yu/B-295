import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastState {
  toasts: Toast[];
  addToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (message, type = 'info') => {
    const id = uuidv4();
    set((state: ToastState) => ({ toasts: [...state.toasts, { id, message, type }] }));
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        set((state: ToastState) => ({
            toasts: state.toasts.filter((t) => t.id !== id)
        }));
    }, 3000);
  },
  removeToast: (id) => set((state: ToastState) => ({
    toasts: state.toasts.filter((t) => t.id !== id)
  })),
}));
