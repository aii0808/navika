import { create } from 'zustand'

export const useShiftStore = create((set) => ({
  activeShift: null,
  isLoading: false,

  setActiveShift: (shift) => set({ activeShift: shift }),
  clearShift: () => set({ activeShift: null }),
  setLoading: (loading) => set({ isLoading: loading })
}))
