import { Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Topbar({ search, onSearchChange, onSubmit }) {
  const { user } = useAuth();
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'O';

  return (
    <header className="sticky top-0 z-20 flex h-[4.5rem] items-center justify-between gap-4 bg-page/90 px-4 backdrop-blur-lg sm:px-7 lg:px-12">
      <form onSubmit={onSubmit} className="relative w-full max-w-md">
        <Search size={16} strokeWidth={1.8} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-quiet" />
        <input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Buscar faixa ou artista" aria-label="Buscar músicas, artistas ou álbuns" className="h-10 w-full rounded-full border border-line bg-panel-raised pl-10 pr-4 text-sm text-white outline-none transition-colors placeholder:text-quiet focus:border-muted" />
      </form>
      <div className="flex shrink-0 items-center gap-4">
        <div className="flex items-center gap-2 border-l border-line pl-3 sm:pl-4">
          <span className="grid size-9 place-items-center rounded-full bg-spotify text-sm font-bold text-black" aria-hidden="true">{initial}</span>
          <span className="hidden min-w-0 flex-col sm:flex"><small className="text-[10px] text-quiet">Ouvinte</small><strong className="max-w-32 truncate text-xs">{user?.name || 'Visitante'}</strong></span>
        </div>
      </div>
    </header>
  );
}
