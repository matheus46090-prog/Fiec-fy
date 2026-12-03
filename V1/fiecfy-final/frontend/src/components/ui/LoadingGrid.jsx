export default function LoadingGrid({ count = 10 }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5" aria-label="Carregando catálogo">{Array.from({ length: count }).map((_, index) => <div key={index} className="animate-pulse rounded-xl bg-panel p-2"><div className="aspect-square rounded-lg bg-panel-raised" /><div className="mt-3 h-3 w-3/4 rounded-full bg-panel-raised" /><div className="mt-2 h-3 w-1/2 rounded-full bg-panel-raised" /></div>)}</div>;
}
