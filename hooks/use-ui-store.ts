import { create } from "zustand";

type UIState = {
  mobileNavigationOpen: boolean;
  commandMenuOpen: boolean;
  setMobileNavigationOpen: (open: boolean) => void;
  setCommandMenuOpen: (open: boolean) => void;
};

export const useUIStore = create<UIState>((set) => ({
  mobileNavigationOpen: false,
  commandMenuOpen: false,
  setMobileNavigationOpen: (mobileNavigationOpen) => set({ mobileNavigationOpen }),
  setCommandMenuOpen: (commandMenuOpen) => set({ commandMenuOpen }),
}));
