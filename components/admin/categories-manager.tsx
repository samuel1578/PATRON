'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAdminStore } from '@/lib/admin/admin-store'
import { slugify } from '@/lib/admin/project-utils'
import type { Category } from '@/lib/content/types'

const DUPLICATE_CATEGORY_MESSAGE = 'Enter a unique category name.'

export function CategoriesManager() {
  const { categories, projects, setCategories } = useAdminStore()
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [blockedCategoryId, setBlockedCategoryId] = useState<string | null>(null)

  function countProjects(categoryId: string): number {
    return projects.filter((project) => project.categoryId === categoryId).length
  }

  function isNameTaken(name: string, slug: string, exceptId?: string): boolean {
    return categories.some((category) => category.id !== exceptId && category.slug === slug) || !name
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = newName.trim()
    const slug = slugify(name)
    if (isNameTaken(name, slug)) {
      toast.error(DUPLICATE_CATEGORY_MESSAGE)
      return
    }
    setCategories((current) => [...current, { id: `category-${slug}`, name, slug }])
    setNewName('')
    toast.success('Category added')
  }

  function saveRename(category: Category) {
    const name = editName.trim()
    const slug = slugify(name)
    if (isNameTaken(name, slug, category.id)) {
      toast.error(DUPLICATE_CATEGORY_MESSAGE)
      return
    }
    setCategories((current) => current.map((item) => (item.id === category.id ? { ...item, name, slug } : item)))
    setEditingId(null)
  }

  function handleDelete(category: Category) {
    const usage = countProjects(category.id)
    if (usage > 0) {
      setBlockedCategoryId(category.id)
      return
    }
    setCategories((current) => current.filter((item) => item.id !== category.id))
    setBlockedCategoryId(null)
    toast.success('Category deleted')
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-64 flex-1 flex-col gap-2">
          <label htmlFor="new-category" className="text-sm font-semibold text-navy">
            Category name
          </label>
          <Input id="new-category" value={newName} onChange={(event) => setNewName(event.target.value)} />
        </div>
        <Button type="submit" className="bg-navy font-semibold text-white hover:bg-navy/90">
          Add category
        </Button>
      </form>

      <ul className="flex flex-col border border-border bg-background">
        {categories.map((category) => {
          const usage = countProjects(category.id)
          const isEditing = editingId === category.id
          return (
            <li key={category.id} className="flex flex-col gap-3 border-b border-border p-4 last:border-b-0">
              <div className="flex flex-wrap items-center justify-between gap-4">
                {isEditing ? (
                  <div className="flex flex-1 flex-wrap items-center gap-3">
                    <Input
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      aria-label={`Rename ${category.name}`}
                      className="max-w-xs"
                    />
                    <Button type="button" size="sm" onClick={() => saveRename(category)}>
                      Save name
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => setEditingId(null)}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <p className="font-semibold text-navy">
                    {category.name}{' '}
                    <span className="font-normal text-muted-foreground">
                      ({usage} {usage === 1 ? 'project' : 'projects'})
                    </span>
                  </p>
                )}
                {isEditing ? null : (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(category.id)
                        setEditName(category.name)
                      }}
                    >
                      Rename
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => handleDelete(category)}>
                      Delete
                    </Button>
                  </div>
                )}
              </div>
              {blockedCategoryId === category.id ? (
                <p role="alert" className="text-sm font-semibold text-destructive">
                  {`This category is used by ${usage} project(s). Move those projects to another category first.`}
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
