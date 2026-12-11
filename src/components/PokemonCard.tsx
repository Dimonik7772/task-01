import type { Pokemon } from '../types'
import { formatName } from '../format'
import { StatList } from './StatList'

interface Props {
  pokemon: Pokemon
  onOpen: (pokemon: Pokemon) => void
}

export function PokemonCard({ pokemon, onOpen }: Props) {
  return (
    <article className="relative flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-yellow-400 dark:border-transparent dark:bg-neutral-900 dark:text-slate-100">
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

      <h2 className="text-xl font-bold capitalize">
        <button
          type="button"
          onClick={() => onOpen(pokemon)}
          aria-haspopup="dialog"
          className="cursor-pointer text-left capitalize outline-none after:absolute after:inset-0 after:content-['']"
        >
          {pokemon.name}
        </button>
      </h2>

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

      <StatList stats={pokemon.stats} />
    </article>
  )
}
