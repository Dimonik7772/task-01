export interface PokemonListResponse {
  results: { name: string; url: string }[]
}

export interface PokemonApiResponse {
  id: number
  name: string
  height: number
  weight: number
  base_experience: number | null
  abilities: { ability: { name: string }; is_hidden: boolean }[]
  sprites: {
    front_default: string | null
    other?: {
      'official-artwork'?: { front_default: string | null }
    }
  }
  stats: { base_stat: number; stat: { name: string } }[]
  types: { type: { name: string } }[]
  held_items: { item: { name: string } }[]
}

export interface Pokemon {
  id: number
  name: string
  image: string | null
  heightM: number
  weightKg: number
  baseExperience: number | null
  abilities: { name: string; hidden: boolean }[]
  types: string[]
  stats: { name: string; value: number }[]
  heldItems: string[]
}
