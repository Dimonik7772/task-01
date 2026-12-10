import { useCallback, useEffect, useState } from 'react'
import { fetchPokemons } from '../api/pokemon'
import type { Pokemon } from '../types'

interface Result {
  key: string
  pokemons: Pokemon[]
  failedCount: number
  error: string | null
}

export function usePokemons(limit = 20) {
  const [result, setResult] = useState<Result | null>(null)
  const [attempt, setAttempt] = useState(0)
  const key = `${limit}:${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    fetchPokemons(limit, controller.signal)
      .then(({ pokemons, failedCount }) => {
        if (controller.signal.aborted) return
        setResult({ key, pokemons, failedCount, error: null })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setResult({
          key,
          pokemons: [],
          failedCount: 0,
          error: err instanceof Error ? err.message : 'Unknown error',
        })
      })
    return () => controller.abort()
  }, [limit, key])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])

  // A result for another limit or attempt is stale: show the loader until the new one arrives.
  const current = result?.key === key ? result : null
  return {
    pokemons: current?.pokemons ?? [],
    failedCount: current?.failedCount ?? 0,
    loading: current === null,
    error: current?.error ?? null,
    retry,
  }
}
