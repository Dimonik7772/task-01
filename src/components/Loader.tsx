export function Loader() {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-24">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-600 border-t-yellow-400" />
      <span className="text-slate-300">Loading Pokémon...</span>
    </div>
  )
}
