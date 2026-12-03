import { Home, Library, LogOut, Plus, Search } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const cover = 'https://picsum.photos/seed/playlist/100/100';

export default function NavigationRail({ playlists = [], onCreatePlaylist }) {
  const { logout } = useAuth();
  const linkClass = ({ isActive }) => `flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${isActive ? 'bg-panel-raised text-white' : 'text-muted hover:bg-panel-raised hover:text-white'}`;

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-panel px-3 py-6 lg:flex">
      <div className="mb-9 flex items-center justify-between px-3">
        <span className="text-2xl font-extrabold tracking-[-0.06em]">fiec<span className="text-spotify">fy</span></span>
        <span className="rounded-full border border-line px-2 py-1 text-[9px] font-bold tracking-widest text-quiet">FM 88.7</span>
      </div>
      <nav className="flex flex-col gap-1" aria-label="Navegação principal">
        <span className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-quiet">Navegação</span>
        <NavLink to="/" end className={linkClass}><Home size={17} strokeWidth={1.8} /> Início</NavLink>
        <NavLink to="/buscar" className={linkClass}><Search size={17} strokeWidth={1.8} /> Explorar</NavLink>
        <NavLink to="/biblioteca" className={linkClass}><Library size={17} strokeWidth={1.8} /> Biblioteca</NavLink>
      </nav>
      <section className="mt-8 flex min-h-0 flex-1 flex-col border-t border-line pt-5">
        <div className="mb-2 flex items-center justify-between px-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
          <span className="flex items-center gap-2"><Library size={14} /> Suas coleções <b className="grid size-5 place-items-center rounded-full bg-spotify text-[10px] text-black">{playlists.length}</b></span>
          <button type="button" onClick={onCreatePlaylist} title="Nova playlist" aria-label="Criar playlist" className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-panel-raised hover:text-white"><Plus size={16} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {playlists.length ? playlists.map((item) => (
            <NavLink key={item.id} to={`/playlist/${item.id}`} className="my-0.5 flex items-center gap-3 rounded-md p-2 text-white transition-colors hover:bg-panel-raised">
              <img src={item.img_url_playlist || cover} alt="" className="size-9 shrink-0 rounded object-cover" />
              <span className="min-w-0"><strong className="block truncate text-xs font-semibold">{item.name}</strong><small className="text-[10px] text-muted">{item.songs?.length || 0} músicas</small></span>
            </NavLink>
          )) : <p className="px-2 py-3 text-xs leading-relaxed text-quiet">Suas playlists aparecerão aqui.</p>}
        </div>
        <button type="button" onClick={logout} className="mt-4 flex items-center gap-3 border-t border-line px-2 pt-4 text-left text-xs text-muted transition-colors hover:text-white"><LogOut size={16} strokeWidth={1.8} /> Sair da conta</button>
      </section>
    </aside>
  );
}
