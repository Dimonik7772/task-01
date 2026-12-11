import { useState } from 'react'
import type { Pokemon } from './types'
import { Loader } from './components/Loader'
import { PokemonCard } from './components/PokemonCard'
import { PokemonModal } from './components/PokemonModal'
import { SearchBar } from './components/SearchBar'
import { ThemeToggle } from './components/ThemeToggle'
import { usePokemon } from './hooks/usePokemon'
import { usePokemons } from './hooks/usePokemons'

function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg bg-yellow-400 px-4 py-2 font-medium text-slate-900 hover:bg-yellow-300"
    >
      Retry
    </button>
  )
}

function App() {
  const { pokemons, failedCount, loading, error, retry } = usePokemons(20)
  const search = usePokemon()
  const [selected, setSelected] = useState<Pokemon | null>(null)

  return (
    <main className="relative min-h-screen bg-slate-50 px-4 py-8 dark:bg-black">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <h1 className="mb-8 text-center px-12 text-4xl font-bold text-slate-900 dark:text-white">
        Pokémon Catalog
      </h1>

      <SearchBar
        onSearch={search.search}
        onClear={search.clear}
        searching={search.active}
      />

      {search.active && (
        <>
          {search.loading && <Loader />}
          {search.notFound && (
            <p
              role="alert"
              className="text-center text-amber-700 dark:text-amber-400"
            >
              Nothing found for "{search.query}"
            </p>
          )}
          {search.error && (
            <div className="flex flex-col items-center gap-4">
              <p
                role="alert"
                className="text-center text-red-700 dark:text-red-400"
              >
                Search failed: {search.error}
              </p>
              <RetryButton onClick={search.retry} />
            </div>
          )}
          {search.pokemon && (
            <div className="mx-auto max-w-sm">
              <PokemonCard pokemon={search.pokemon} onOpen={setSelected} />
            </div>
          )}
        </>
      )}

      {!search.active && loading && <Loader />}

      {!search.active && error && (
        <div className="flex flex-col items-center gap-4">
          <p
            role="alert"
            className="text-center text-red-700 dark:text-red-400"
          >
            Failed to load Pokémon: {error}
          </p>
          <RetryButton onClick={retry} />
        </div>
      )}

      {!search.active && !loading && !error && (
        <>
          {failedCount > 0 && (
            <div className="mb-6 flex flex-col items-center gap-4">
              <p
                role="alert"
                className="text-center text-amber-700 dark:text-amber-400"
              >
                {failedCount} Pokémon failed to load.
              </p>
              <RetryButton onClick={retry} />
            </div>
          )}
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pokemons.map((pokemon) => (
              <PokemonCard
                key={pokemon.id}
                pokemon={pokemon}
                onOpen={setSelected}
              />
            ))}
          </div>
        </>
      )}
      <PokemonModal pokemon={selected} onClose={() => setSelected(null)} />
    </main>
  )
}

export default App
