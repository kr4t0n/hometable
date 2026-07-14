import { useEffect, useMemo, useRef, useState } from 'react'

import { Check, Search, Tags, X } from 'lucide-react'

import { Input } from '@/components/ui/input'
import type { Tag } from '@/lib/api'
import { cn } from '@/lib/utils'

/**
 * How many of the most-used tags stay on the bar. The long tail — a cookbook
 * full of imported recipes grows hundreds of one-off ingredient tags — folds
 * into the searchable picker instead of wrapping into five rows of chips.
 */
const VISIBLE = 10

interface TagFilterProps {
  tags: Tag[]
  selected: string[]
  onToggle: (name: string) => void
  onClear: () => void
}

export function TagFilter({ tags, selected, onToggle, onClear }: TagFilterProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // `tags` arrives most-used first from the API. Selected tags are pinned to the
  // front so a filter picked out of the long tail never vanishes from the bar.
  const { onBar, overflow } = useMemo(() => {
    const picked = (t: Tag) => selected.includes(t.name)
    const rest = tags.filter((t) => !picked(t))
    return {
      onBar: [...tags.filter(picked), ...rest.slice(0, VISIBLE)],
      overflow: rest.slice(VISIBLE),
    }
  }, [tags, selected])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? tags.filter((t) => t.name.toLowerCase().includes(q)) : tags
  }, [tags, query])

  return (
    <div ref={rootRef} className="flex flex-1 flex-wrap items-center gap-2">
      {onBar.map((t) => {
        const active = selected.includes(t.name)
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onToggle(t.name)}
            aria-pressed={active}
            className={cn(
              'rounded-full border px-3 py-1 text-sm transition-colors',
              active
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground',
            )}
          >
            {t.name}
          </button>
        )
      })}

      {overflow.length > 0 && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-haspopup="dialog"
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border border-dashed px-3 py-1 text-sm transition-colors',
              open
                ? 'border-foreground/30 text-foreground'
                : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground',
            )}
          >
            <Tags className="size-3.5" />
            <span className="num">{overflow.length}</span> more
          </button>

          {open && (
            <div
              role="dialog"
              aria-label="All tags"
              className="absolute left-0 top-full z-30 mt-2 w-72 rounded-2xl border bg-card p-3 shadow-lift duration-200 animate-in fade-in slide-in-from-top-1"
            >
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find a tag…"
                  className="h-9 rounded-full pl-9 text-sm"
                />
              </div>

              <div className="scroll-slim mt-2 max-h-72 space-y-0.5 overflow-y-auto pr-1">
                {results.length === 0 && (
                  <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                    No tags match “{query.trim()}”.
                  </p>
                )}
                {results.map((t) => {
                  const active = selected.includes(t.name)
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onToggle(t.name)}
                      aria-pressed={active}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-secondary"
                    >
                      <Check
                        className={cn(
                          'size-3.5 shrink-0 text-accent',
                          active ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      <span className={cn('flex-1 truncate', active && 'font-medium')}>
                        {t.name}
                      </span>
                      <span className="num shrink-0 text-xs text-muted-foreground">
                        {t.recipe_count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {selected.length > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 px-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-3.5" />
          Clear
        </button>
      )}
    </div>
  )
}
