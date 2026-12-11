import { useState, type FormEvent } from 'react'

interface Props {
  onSearch: (name: string) => void
  onClear: () => void
  searching: boolean
}

export function SearchBar({ onSearch, onClear, searching }: Props) {
  const [value, setValue] = useState('')
  const [inputError, setInputError] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (value.trim() === '') {
      setInputError('Enter a Pokémon name')
      onClear()
      return
    }
    setInputError(null)
    onSearch(value)
  }

  function handleClear() {
    setValue('')
    setInputError(null)
    onClear()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mb-8 flex max-w-xl flex-col gap-2"
    >
      <div className="flex gap-2">
        <label htmlFor="pokemon-search" className="sr-only">
          Pokémon name
        </label>
        <input
          id="pokemon-search"
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setInputError(null)
          }}
          placeholder="Search by name, e.g. pikachu"
          aria-invalid={inputError !== null}
          aria-describedby={inputError ? 'pokemon-search-error' : undefined}
          className="min-w-0 flex-1 rounded-lg border border-slate-400 bg-white px-4 py-2 text-slate-900 placeholder-slate-500 dark:border-neutral-600 dark:bg-neutral-900 dark:text-white dark:placeholder-slate-400 outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-yellow-400"
        />
        <button
          type="submit"
          className="rounded-lg bg-yellow-400 px-4 py-2 font-medium text-slate-900 hover:bg-yellow-300"
        >
          Search
        </button>
        {searching && (
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg bg-slate-200 px-4 py-2 font-medium text-slate-900 hover:bg-slate-300 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
          >
            Clear
          </button>
        )}
      </div>
      {inputError && (
        <p
          id="pokemon-search-error"
          role="alert"
          className="text-red-700 dark:text-red-400"
        >
          {inputError}
        </p>
      )}
    </form>
  )
}
