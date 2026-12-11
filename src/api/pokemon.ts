import type { Pokemon, PokemonApiResponse, PokemonListResponse } from '../types'

const BASE_URL = 'https://pokeapi.co/api/v2'

export class HttpError extends Error {
  status: number

  constructor(status: number) {
    super(`Request failed with status ${status}`)
    this.name = 'HttpError'
    this.status = status
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new HttpError(response.status)
  }
  return (await response.json()) as T
}

function toPokemon(data: PokemonApiResponse): Pokemon {
  return {
    id: data.id,
    name: data.name,
    image:
      data.sprites.other?.['official-artwork']?.front_default ??
      data.sprites.front_default,
    heightM: data.height / 10,
    weightKg: data.weight / 10,
    baseExperience: data.base_experience,
    abilities: data.abilities.map((a) => ({
      name: a.ability.name,
      hidden: a.is_hidden,
    })),
    types: data.types.map((t) => t.type.name),
    stats: data.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
    heldItems: data.held_items.map((i) => i.item.name),
  }
}

export async function fetchPokemons(
  limit = 20,
  signal?: AbortSignal,
): Promise<{ pokemons: Pokemon[]; failedCount: number }> {
  const list = await getJson<PokemonListResponse>(
    `${BASE_URL}/pokemon?limit=${limit}`,
    signal,
  )
  const results = await Promise.allSettled(
    list.results.map((p) =>
      getJson<PokemonApiResponse>(`${BASE_URL}/pokemon/${p.name}`, signal),
    ),
  )
  const details = results.flatMap((r) =>
    r.status === 'fulfilled' ? [r.value] : [],
  )
  if (details.length === 0 && results.length > 0) {
    const failed = results.find((r) => r.status === 'rejected')
    throw failed?.reason instanceof Error
      ? failed.reason
      : new Error('Failed to load Pokémon details')
  }
  return {
    pokemons: details.map(toPokemon),
    failedCount: results.length - details.length,
  }
}

export async function fetchPokemonByName(
  name: string,
  signal?: AbortSignal,
): Promise<Pokemon | null> {
  try {
    const data = await getJson<PokemonApiResponse>(
      `${BASE_URL}/pokemon/${encodeURIComponent(name)}`,
      signal,
    )
    return toPokemon(data)
  } catch (err) {
    if (err instanceof HttpError && err.status === 404) return null
    throw err
  }
}
