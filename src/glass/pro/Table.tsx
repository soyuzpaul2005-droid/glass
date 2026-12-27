'use client'

import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useGlass } from '../glass'
import { Mark } from '../Mark'
import type { Material } from '../renderer'
import { play } from '../sound'
import { useSpring } from '../spring'
import { clamp, cn, mix } from '../util'

export type Column<Row> = {
  key: keyof Row & string
  name: string
  /** How many digits numbers get after the point. */
  digits?: number
}

export type GlassTableProps<Row> = {
  label: string
  /** The first column names each row. */
  columns: readonly Column<Row>[]
  rows: readonly Row[]
  /** Changes the glass for the row it is on. */
  materialFor?: (row: Row) => Partial<Material>
  className?: string
}

/** Rows get taller than this when their text needs more than one line. */
const line = 44

/** A table with a bar of glass that follows you from row to row, and stays with its row when you sort. */
export function GlassTable<Row extends Record<string, string | number>>({ label, columns, rows, materialFor, className }: GlassTableProps<Row>) {
  const host = useRef<HTMLDivElement>(null)
  const [sort, setSort] = useState<{ key: string; down: boolean } | null>(null)
  const [active, setActive] = useState(rows[0])
  const sorted = useMemo(() => {
    if (!sort) return rows
    const order = (a: Row, b: Row) => {
      const [x, y] = [a[sort.key], b[sort.key]]
      return typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en')
    }
    return [...rows].sort((a, b) => order(a, b) * (sort.down ? -1 : 1))
  }, [rows, sort])

  const now = Math.max(sorted.indexOf(active), 0)
  const at = useSpring(now, { stiffness: 420, damping: 38 })
  const material = materialFor?.(sorted[now]) ?? {}
  const ior = useSpring(material.ior ?? 1.5, { stiffness: 200, damping: 26 })

  // Where every row is, measured again when the table changes size or order.
  const table = useRef<HTMLTableElement>(null)
  const spots = useRef<{ top: number; height: number }[]>([])
  useLayoutEffect(() => {
    const measure = () => {
      spots.current = [...table.current!.tBodies[0].rows].map((row) => ({ top: row.offsetTop, height: row.offsetHeight }))
    }
    measure()
    const sized = new ResizeObserver(measure)
    sized.observe(table.current!)
    return () => sized.disconnect()
  }, [sorted])

  const canvas = useGlass({
    follows: [at, ior],
    ink: true,
    frame: ({ width }) => {
      const from = clamp(Math.floor(at.value), 0, rows.length - 1)
      const a = spots.current[from]
      const b = spots.current[from + 1] ?? a
      const top = mix(a.top, b.top, at.value - from)
      const tall = mix(a.height, b.height, clamp(at.value - from))
      const stretch = Math.min(Math.abs(at.velocity) * 0.5, 10)
      return {
        shapes: [{ x: width / 2, y: top + tall / 2, width: width - stretch, height: tall + 2 + stretch, radius: 18, bevel: 12, rise: 12 }],
        material: { gap: 11, ...material, ior: ior.value },
      }
    },
  })

  function look(row: Row) {
    if (row === active) return
    setActive(row)
    play('tick', { pitch: 1.15 - (sorted.indexOf(row) / rows.length) * 0.45, force: 0.4, from: host.current })
  }

  function sortBy(key: string) {
    const number = typeof rows[0][key] === 'number'
    const down = sort?.key === key ? !sort.down : number
    setSort({ key, down })
    play('clink', { pitch: down ? 0.92 : 1.1, force: 0.4, from: host.current })
  }

  function onKeyDown(event: KeyboardEvent) {
    const next = { ArrowDown: now + 1, ArrowUp: now - 1, Home: 0, End: rows.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    look(sorted[clamp(next, 0, rows.length - 1)])
  }

  return (
    <div ref={host} data-glass className={cn('relative w-full', className)}>
      <table ref={table} className="w-full table-fixed border-collapse text-[15px] tracking-[-0.01em]" aria-label={label}>
        <thead>
          <tr style={{ height: line }}>
            {columns.map(({ key, name }, i) => {
              const on = sort?.key === key
              return (
                <th key={key} scope="col" aria-sort={on ? (sort.down ? 'descending' : 'ascending') : 'none'} className={cn('p-0 font-normal', i ? 'text-right' : 'w-[42%] pl-5 text-left', i === columns.length - 1 && 'pr-5')}>
                  <button type="button" className={cn('group relative rounded-md py-1 text-muted transition-colors hover:text-ink', on && 'text-ink')} onClick={() => sortBy(key)}>
                    {name}
                    <Mark name="down" className={cn('absolute top-1/2 size-3.5 -translate-y-1/2 transition-[opacity,rotate]', i ? 'right-full mr-1.5' : 'left-full ml-1.5', !on && 'opacity-0 group-hover:opacity-50', on && !sort.down && 'rotate-180')} />
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody tabIndex={0} aria-label={`${label}, rows`} className="rounded-2xl outline-offset-8" onKeyDown={onKeyDown}>
          {sorted.map((row) => (
            <tr key={String(row[columns[0].key])} style={{ height: line }} className="cursor-default" onPointerMove={() => look(row)} onClick={() => look(row)}>
              {columns.map(({ key, digits }, i) =>
                i ? (
                  <td key={key} className={cn('p-0 text-right tabular-nums', i === columns.length - 1 && 'pr-5')}>
                    <span data-ink>{typeof row[key] === 'number' ? row[key].toFixed(digits) : row[key]}</span>
                  </td>
                ) : (
                  <th key={key} scope="row" className="p-0 pl-5 text-left font-medium">
                    <span data-ink>{row[key]}</span>
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {canvas}
    </div>
  )
}
