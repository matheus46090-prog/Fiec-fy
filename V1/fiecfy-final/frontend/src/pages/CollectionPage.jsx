import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Clock3, ListMusic, Play, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import AppShell from '../components/layout/AppShell';
import api from '../services/api';
import { usePlayer } from '../contexts/PlayerContext';
import { formatDateBR, formatDuration } from '../utils/formatters';

const fallback = 'https://picsum.photos/seed/collection/600/600';

export default function CollectionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentSong, isPlaying, playSong } = usePlayer();
  const [playlist, setPlaylist] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [detail, all] = await Promise.all([api.get(`/playlists/${id}`), api.get('/playlists')]);
      setPlaylist(detail.data.data || detail.data);
      setPlaylists(all.data.data || all.data || []);
    } catch {
      toast.error('Coleção não encontrada.');
      navigate('/');
    } finally { setLoading(false); }
  }, [id, navigate]);

  // A coleção é sincronizada com o identificador presente na rota.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  async function removeSong(songId) {
    try {
      const { data } = await api.delete(`/playlists/${id}/songs/${songId}`);
      setPlaylist(data.data || data);
      toast.success('Faixa removida.');
    } catch { toast.error('Não foi possível remover a faixa.'); }
  }

  async function removePlaylist() {
    if (!window.confirm(`Excluir ${playlist.name}?`)) return;
    try {
      await api.delete(`/playlists/${id}`);
      toast.success('Coleção excluída.');
      navigate('/');
    } catch { toast.error('Não foi possível excluir a coleção.'); }
  }

  const songs = playlist?.songs || [];
  const active = songs.some((song) => song.id === currentSong?.id) && isPlaying;

  return (
    <AppShell playlists={playlists} onCreatePlaylist={() => navigate('/biblioteca')}>
      <div className="mx-auto w-full max-w-[82rem] px-4 pb-10 pt-5 sm:px-7 lg:px-12">
        <Link to="/biblioteca" className="mb-5 inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-spotify"><ArrowLeft size={15} /> Biblioteca</Link>
        {loading ? <div className="animate-pulse rounded-xl bg-panel p-3"><div className="aspect-square max-w-48 rounded-lg bg-panel-raised" /><div className="mt-4 h-3 w-1/2 rounded-full bg-panel-raised" /></div> : <>
          <section className="flex flex-col items-start gap-5 rounded-xl border border-line bg-panel p-4 sm:flex-row sm:items-end sm:p-6">
            <img src={playlist?.img_url_playlist || fallback} alt="" className="size-40 shrink-0 rounded-lg object-cover sm:size-48" />
            <div className="min-w-0 pb-1"><p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-spotify">Coleção pessoal</p><h1 className="break-words text-3xl font-extrabold tracking-[-0.05em] sm:text-5xl">{playlist?.name}</h1><p className="mt-3 text-sm text-muted">{playlist?.description || 'Uma seleção feita por você.'}</p><p className="mt-3 text-xs text-quiet">Criada em {formatDateBR(playlist?.created_at)} <span className="px-1">·</span> {songs.length} faixas</p></div>
          </section>
          <div className="my-5 flex flex-wrap gap-2"><button type="button" onClick={() => songs[0] && playSong(songs[0], songs)} disabled={!songs.length} className="inline-flex h-10 items-center gap-2 rounded-full bg-spotify px-4 text-xs font-extrabold text-black transition-transform hover:scale-[1.03] hover:bg-spotify-hover"><Play size={15} fill="currentColor" /> {active ? 'Tocando' : 'Reproduzir'}</button><button type="button" onClick={removePlaylist} className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-xs text-muted transition-colors hover:border-red-400 hover:text-red-400"><Trash2 size={15} /> Excluir coleção</button></div>
          {songs.length === 0 ? <div className="flex flex-col items-center rounded-xl border border-line bg-panel p-10 text-center text-muted"><ListMusic size={20} className="text-spotify" /><p className="mt-3 text-sm">Esta coleção ainda está vazia.</p></div> : <div className="overflow-hidden rounded-xl border border-line bg-panel">
            <div className="grid grid-cols-[1.25rem_minmax(0,1fr)_2rem] items-center gap-3 px-3 py-3 text-[9px] font-bold uppercase tracking-widest text-quiet sm:grid-cols-[2rem_minmax(0,1.6fr)_minmax(0,1fr)_4rem_2rem] sm:px-4"><span>#</span><span>Faixa</span><span className="hidden sm:block">Álbum</span><span className="hidden sm:block"><Clock3 size={13} /></span><span /></div>
            {songs.map((song, index) => <div key={song.id} className="grid grid-cols-[1.25rem_minmax(0,1fr)_2rem] items-center gap-3 border-t border-line px-3 py-2 transition-colors hover:bg-panel-raised sm:grid-cols-[2rem_minmax(0,1.6fr)_minmax(0,1fr)_4rem_2rem] sm:px-4">
              <span className={`text-xs ${currentSong?.id === song.id ? 'text-spotify' : 'text-muted'}`}>{index + 1}</span>
              <button type="button" onClick={() => playSong(song, songs)} className="flex min-w-0 items-center gap-3 text-left">
                <img src={song.cover_image || fallback} alt="" className="size-10 shrink-0 rounded object-cover" />
                <span className="min-w-0"><strong className="block truncate text-xs font-semibold">{song.title}</strong><small className="mt-1 block truncate text-[10px] text-muted">{song.album?.artist?.name || 'Artista'}</small></span>
              </button>
              <span className="hidden truncate text-xs text-muted sm:block">{song.album?.title || 'Single'}</span>
              <span className="hidden text-xs text-muted sm:block">{formatDuration(song.duration)}</span>
              <button type="button" aria-label={`Remover ${song.title} da coleção`} onClick={() => removeSong(song.id)} className="grid size-8 place-items-center text-muted transition-colors hover:text-red-400"><Trash2 size={14} /></button>
            </div>)}
          </div>}
        </>}
      </div>
    </AppShell>
  );
}
