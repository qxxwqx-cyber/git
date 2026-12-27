import { create } from 'zustand'
import type { ID } from '@/data/models'

export type Menu = 'projects' | 'archived'

interface UIState {
  menu: Menu
  selectedProjectId: ID | null
  dialog: 'create' | 'edit' | 'delete' | null
  navigate: (menu: Menu) => void
  openCreate: () => void
  openProject: (dialog: 'edit' | 'delete', id: ID) => void
  closeDialog: () => void
}

export const useUI = create<UIState>((set) => ({
  menu: 'projects',
  selectedProjectId: null,
  dialog: null,
  navigate: (menu) => set({ menu, dialog: null, selectedProjectId: null }),
  openCreate: () => set({ dialog: 'create', selectedProjectId: null }),
  openProject: (dialog, id) => set({ dialog, selectedProjectId: id }),
  closeDialog: () => set({ dialog: null, selectedProjectId: null }),
}))
