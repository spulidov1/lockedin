import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useUIStore = create(
  persist(
    (set) => ({
      // Theme
      theme: 'dark',
      toggleTheme: () =>
        set((state) => {
          const next = state.theme === 'dark' ? 'light' : 'dark'
          // Apply to <html> class immediately
          document.documentElement.classList.remove('dark', 'light')
          document.documentElement.classList.add(next)
          return { theme: next }
        }),

      // Add task modal
      addModalOpen:  false,
      openAddModal:  () => set({ addModalOpen: true }),
      closeAddModal: () => set({ addModalOpen: false }),

      // Edit task modal
      editModalOpen:  false,
      editingTask:    null,
      openEditModal:  (task) => set({ editModalOpen: true, editingTask: task }),
      closeEditModal: () => set({ editModalOpen: false, editingTask: null }),

      // Toast
      toast: null,
      showToast: (message, type = 'success') =>
        set({ toast: { message, type, id: Date.now() } }),
      clearToast: () => set({ toast: null }),
    }),
    {
      name: 'lockedin-ui',
      partialize: (state) => ({ theme: state.theme }), // Only persist theme
    }
  )
)
