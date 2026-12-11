import { useEffect, useRef } from 'react'
import type { Pokemon } from '../types'
import { formatName } from '../format'
import { StatList } from './StatList'

interface Props {
  pokemon: Pokemon | null
  onClose: () => void
}

function Row({
  label,
  value,
  capitalize = true,
}: {
  label: string
  value: string
  capitalize?: boolean
}) {
  return (
    <div className="flex gap-2 text-sm">
      <dt className="w-32 shrink-0 text-slate-500 dark:text-slate-400">
        {label}
      </dt>
      <dd className={capitalize ? 'capitalize' : undefined}>{value}</dd>
    </div>
  )
}

export function PokemonModal({ pokemon, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOnBackdrop = useRef(false)
  const open = pokemon !== null

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pokemon-modal-title"
      // The dialog itself has no padding, so a press and release both on the dialog is a backdrop click (a drag that starts inside must not close it).
      onMouseDown={(e) => {
        pressedOnBackdrop.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (pressedOnBackdrop.current && e.target === e.currentTarget) onClose()
      }}
      // Fires for Escape and for dialog.close(); onClose is idempotent.
      onClose={onClose}
      className="m-auto max-h-[90vh] w-[min(32rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-black/60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-100"
    >
      {pokemon && (
        <div className="relative flex flex-col gap-4 p-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-2xl leading-none text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-neutral-800"
          >
            ×
          </button>

          <div className="flex h-48 items-center justify-center rounded-lg bg-slate-100 dark:bg-neutral-800">
            {pokemon.image ? (
              <img
                src={pokemon.image}
                alt={pokemon.name}
                className="h-44 w-44 object-contain"
              />
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                No photo
              </span>
            )}
          </div>

          <h2
            id="pokemon-modal-title"
            className="text-2xl font-bold capitalize"
          >
            {pokemon.name}{' '}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              #{pokemon.id}
            </span>
          </h2>

          {pokemon.types.length > 0 && (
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
          )}

          <dl className="flex flex-col gap-1">
            <Row
              label="Size"
              capitalize={false}
              value={`${pokemon.heightM} m, ${pokemon.weightKg} kg`}
            />
            {pokemon.baseExperience !== null && (
              <Row
                label="Base experience"
                value={String(pokemon.baseExperience)}
              />
            )}
            {pokemon.abilities.length > 0 && (
              <Row
                label="Abilities"
                value={pokemon.abilities
                  .map((a) =>
                    a.hidden
                      ? `${formatName(a.name)} (hidden)`
                      : formatName(a.name),
                  )
                  .join(', ')}
              />
            )}
            {pokemon.heldItems.length > 0 && (
              <Row
                label="Items"
                value={pokemon.heldItems.map(formatName).join(', ')}
              />
            )}
          </dl>

          {pokemon.stats.length > 0 && <StatList stats={pokemon.stats} />}
        </div>
      )}
    </dialog>
  )
}
