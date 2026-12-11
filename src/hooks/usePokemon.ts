import { useCallback, useEffect, useState } from 'react'
import { fetchPokemonByName } from '../api/pokemon'
import type { Pokemon } from '../types'

interface Result {
  key: string
  pokemon: Pokemon | null
  error: string | null
}

export function usePokemon() {
  const [query, setQuery] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const key = `${query}:${attempt}`

  useEffect(() => {
    if (query === null) return
    const controller = new AbortController()
    fetchPokemonByName(query, controller.signal)
      .then((pokemon) => {
        if (controller.signal.aborted) return
        setResult({ key, pokemon, error: null })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setResult({
          key,
          pokemon: null,
          error: err instanceof Error ? err.message : 'Unknown error',
        })
      })
    return () => controller.abort()
  }, [query, key])

  const search = useCallback((name: string) => {
    // PokeAPI slugs: "Mr. Mime" -> "mr-mime", "Farfetch'd" -> "farfetchd"
    setQuery(
      name.trim().toLowerCase().replace(/[.']/g, '').replace(/\s+/g, '-'),
    )
    setAttempt((a) => a + 1)
  }, [])
  const clear = useCallback(() => setQuery(null), [])
  const retry = useCallback(() => setAttempt((a) => a + 1), [])

  const current = result?.key === key ? result : null
  return {
    query,
    active: query !== null,
    loading: query !== null && current === null,
    pokemon: current?.pokemon ?? null,
    notFound:
      current !== null && current.error === null && current.pokemon === null,
    error: current?.error ?? null,
    search,
    clear,
    retry,
  }
}
