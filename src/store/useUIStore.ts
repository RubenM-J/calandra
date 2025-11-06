import { create } from "zustand";

interface UIState {
  isFullscreenChat: boolean;
  setFullscreenChat: (isOpen: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isFullscreenChat: false,
  setFullscreenChat: (isOpen: boolean) => set({ isFullscreenChat: isOpen }),
}));
