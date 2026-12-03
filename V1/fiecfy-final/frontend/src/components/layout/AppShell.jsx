import { Home, Library } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import NavigationRail from './NavigationRail';
import NowPlayingBar from './NowPlayingBar';

export default function AppShell({ children, playlists, onCreatePlaylist }) {
  const mobileLink = ({ isActive }) => `flex flex-col items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition-colors ${isActive ? 'text-spotify' : 'text-muted hover:text-white'}`;

  return (
    <div className="min-h-screen text-white">
      <div className="flex min-h-screen">
        <NavigationRail playlists={playlists} onCreatePlaylist={onCreatePlaylist} />
        <main className="min-w-0 flex-1 overflow-x-hidden pb-36 lg:pb-32">{children}</main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-line bg-page/95 px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden" aria-label="Navegação principal">
        <NavLink to="/" end className={mobileLink}><Home size={18} strokeWidth={1.8} /> Início</NavLink>
        <NavLink to="/biblioteca" className={mobileLink}><Library size={18} strokeWidth={1.8} /> Biblioteca</NavLink>
      </nav>
      <NowPlayingBar />
    </div>
  );
}
