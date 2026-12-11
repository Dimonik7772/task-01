import type { Pokemon } from '../types'
import { formatName } from '../format'

// Highest possible base stat in the games; used only to scale the stat bars.
const MAX_STAT = 255

export function StatList({ stats }: { stats: Pokemon['stats'] }) {
  return (
    <dl className="flex flex-col gap-1 text-sm">
      {stats.map((stat) => (
        <div key={stat.name} className="flex items-center gap-2">
          <dt className="w-32 shrink-0 capitalize text-slate-500 dark:text-slate-400">
            {formatName(stat.name)}
          </dt>
          <dd className="flex flex-1 items-center gap-2">
            <span className="w-8 shrink-0 text-right">{stat.value}</span>
            <div
              aria-hidden="true"
              className="h-2 flex-1 rounded bg-slate-200 dark:bg-neutral-800"
            >
              <div
                className="h-2 rounded bg-emerald-500 dark:bg-emerald-400"
                style={{
                  width: `${Math.min(100, (stat.value / MAX_STAT) * 100)}%`,
                }}
              />
            </div>
          </dd>
        </div>
      ))}
    </dl>
  )
}
