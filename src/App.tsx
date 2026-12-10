import { Loader } from './components/Loader'
import { PokemonCard } from './components/PokemonCard'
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

  return (
    <main className="min-h-screen bg-slate-900 px-4 py-8">
      <h1 className="mb-8 text-center text-4xl font-bold text-white">
        Pokémon Catalog
      </h1>

      {loading && <Loader />}

      {error && (
        <div className="flex flex-col items-center gap-4">
          <p role="alert" className="text-center text-red-400">
            Failed to load Pokémon: {error}
          </p>
          <RetryButton onClick={retry} />
        </div>
      )}

      {!loading && !error && (
        <>
          {failedCount > 0 && (
            <div className="mb-6 flex flex-col items-center gap-4">
              <p role="alert" className="text-center text-amber-400">
                {failedCount} Pokémon failed to load.
              </p>
              <RetryButton onClick={retry} />
            </div>
          )}
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pokemons.map((pokemon) => (
              <PokemonCard key={pokemon.id} pokemon={pokemon} />
            ))}
          </div>
        </>
      )}
    </main>
  )
}

export default App
