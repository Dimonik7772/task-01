import type { Pokemon } from '../types'

// Highest possible base stat in the games; used only to scale the stat bars.
const MAX_STAT = 255

function formatName(slug: string): string {
  return slug.replace(/-/g, ' ')
}

export function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-lg dark:border-transparent dark:bg-neutral-900 dark:text-slate-100">
      <div className="flex h-40 items-center justify-center rounded-lg bg-slate-100 dark:bg-neutral-800">
        {pokemon.image ? (
          <img
            src={pokemon.image}
            alt={pokemon.name}
            loading="lazy"
            className="h-36 w-36 object-contain"
          />
        ) : (
          <span className="text-slate-500 dark:text-slate-400">No photo</span>
        )}
      </div>

      <h2 className="text-xl font-bold capitalize">{pokemon.name}</h2>

      <ul className="flex flex-wrap gap-2" aria-label="Types">
        {pokemon.types.map((type) => (
          <li
            key={type}
            className="rounded-full bg-yellow-400 px-3 py-0.5 text-sm font-medium text-slate-900 capitalize"
          >
            {type}
          </li>
        ))}
      </ul>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        Size: {pokemon.heightM} m, {pokemon.weightKg} kg
      </p>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        Items:{' '}
        <span className="capitalize">
          {pokemon.heldItems.length > 0
            ? pokemon.heldItems.map(formatName).join(', ')
            : '—'}
        </span>
      </p>

      <dl className="flex flex-col gap-1 text-sm">
        {pokemon.stats.map((stat) => (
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
    </article>
  )
}
