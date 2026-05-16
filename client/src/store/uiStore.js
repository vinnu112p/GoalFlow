import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useUIStore = create(
  persist(
    (set, get) => ({
      sidebarOpen: true,
      darkMode: false,
      globalLoading: false,

      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      setGlobalLoading: (loading) => set({ globalLoading: loading }),
    }),
    {
      name: 'gf_ui',
      partialize: (state) => ({ sidebarOpen: state.sidebarOpen, darkMode: state.darkMode }),
    }
  )
);

export default useUIStore;
