'use client'

import { createContext, useContext, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { categories as seedCategories, projects as seedProjects } from '@/lib/content/projects'
import type { Category, Project } from '@/lib/content/types'

type AdminStore = {
  projects: Project[]
  categories: Category[]
  setProjects: Dispatch<SetStateAction<Project[]>>
  setCategories: Dispatch<SetStateAction<Category[]>>
}

const AdminStoreContext = createContext<AdminStore | null>(null)

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(seedProjects)
  const [categories, setCategories] = useState<Category[]>(seedCategories)
  const store = useMemo(
    () => ({ projects, categories, setProjects, setCategories }),
    [projects, categories],
  )

  return <AdminStoreContext.Provider value={store}>{children}</AdminStoreContext.Provider>
}

export function useAdminStore(): AdminStore {
  const store = useContext(AdminStoreContext)
  if (!store) throw new Error('useAdminStore must be used inside AdminStoreProvider')
  return store
}
