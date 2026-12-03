import { useEffect, useState } from 'react';
import { Library, ListMusic, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import AppShell from '../components/layout/AppShell';
import Topbar from '../components/layout/Topbar';
import api from '../services/api';
import CreatePlaylistModal from '../components/CreatePlaylistModal';

const fallback = 'https://picsum.photos/seed/library-playlist/600/600';

export default function LibraryPage() {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/playlists')
      .then((response) => {
        if (active) setPlaylists(response.data.data || response.data || []);
      })
      .catch(() => {
        if (active) toast.error('Não foi possível carregar sua biblioteca.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function createPlaylist(name) {
    try {
      const response = await api.post('/playlists', { name });
      const playlist = response.data.data || response.data;
      setPlaylists((items) => [playlist, ...items]);
      toast.success('Playlist criada.');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.mensagem || error.response?.data?.message || 'Erro ao criar playlist.');
      throw error;
    }
  }

  return (
    <AppShell playlists={playlists} onCreatePlaylist={() => setCreateModalOpen(true)}>
      <Topbar search="" onSearchChange={() => {}} onSubmit={(event) => event.preventDefault()} />
      <div className="mx-auto w-full max-w-[96rem] px-4 pb-10 pt-5 sm:px-7 lg:px-12">
        <header className="mb-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-spotify"><Library size={13} /> Sua coleção</p>
            <h1 className="text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl">Biblioteca</h1>
            <p className="mt-2 text-sm text-muted">Organize suas descobertas e acesse todas as suas playlists.</p>
          </div>
          <button type="button" onClick={() => setCreateModalOpen(true)} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-spotify px-4 text-xs font-extrabold text-black transition-transform hover:scale-[1.03] hover:bg-spotify-hover"><Plus size={16} /> Nova playlist</button>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"><LoadingCard /><LoadingCard /><LoadingCard /></div>
        ) : playlists.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {playlists.map((playlist) => (
              <Link key={playlist.id} to={`/playlist/${playlist.id}`} className="group relative flex aspect-[1.5] min-w-0 overflow-hidden rounded-xl border border-line bg-panel text-white transition-transform hover:-translate-y-1 hover:border-spotify/50">
                <img src={playlist.img_url_playlist || fallback} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                <span className="relative z-10 mt-auto flex min-w-0 flex-col p-5">
                  <small className="mb-1 text-[9px] font-extrabold uppercase tracking-widest text-spotify">Playlist</small>
                  <strong className="truncate text-lg font-bold">{playlist.name}</strong>
                  <span className="mt-2 flex items-center gap-2 text-xs text-muted"><ListMusic size={14} /> {playlist.songs?.length || 0} músicas</span>
                </span>
                <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/50 text-xl backdrop-blur">›</span>
              </Link>
            ))}
            <button type="button" onClick={() => setCreateModalOpen(true)} className="flex aspect-[1.5] min-w-0 flex-col items-center justify-center rounded-xl border border-dashed border-line bg-panel text-muted transition-colors hover:border-spotify hover:text-white">
              <span className="grid size-12 place-items-center rounded-full bg-panel-raised text-spotify"><Plus size={24} /></span>
              <strong className="mt-3 text-sm font-bold text-white">Criar playlist</strong>
              <small className="mt-1 text-xs">Comece uma nova coleção</small>
            </button>
          </div>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-line bg-panel p-8 text-center"><Library size={28} className="text-spotify" /><h2 className="mt-4 text-xl font-bold">Sua biblioteca está vazia</h2><p className="mb-5 mt-2 max-w-md text-sm text-muted">Crie sua primeira playlist e comece a guardar suas músicas favoritas.</p><button type="button" onClick={() => setCreateModalOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-full bg-spotify px-4 text-xs font-extrabold text-black transition-transform hover:scale-[1.03] hover:bg-spotify-hover"><Plus size={16} /> Criar playlist</button></div>
        )}
      </div>
      <CreatePlaylistModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} onCreate={createPlaylist} />
    </AppShell>
  );
}

function LoadingCard() {
  return <div className="flex aspect-[1.5] animate-pulse items-center justify-center rounded-xl bg-panel"><div className="h-2/5 w-1/2 rounded-lg bg-panel-raised" /></div>;
}
