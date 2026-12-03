import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Disc3, Headphones, Library, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import Topbar from '../components/layout/Topbar';
import AlbumSpotlight from '../components/catalog/AlbumSpotlight';
import TrackTile from '../components/catalog/TrackTile';
import LoadingGrid from '../components/ui/LoadingGrid';
import AddToPlaylistModal from '../components/AddToPlaylistModal';
import AddTrackModal from '../components/AddTrackModal';
import CreatePlaylistModal from '../components/CreatePlaylistModal';
import api from '../services/api';
import { usePlayer } from '../contexts/PlayerContext';

export default function DiscoverPage() {
  const { playSong } = usePlayer();
  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalSongs, setTotalSongs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSong, setSelectedSong] = useState(null);
  const [addTrackOpen, setAddTrackOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const loadCatalog = useCallback(async (term = '', pageNumber = 1) => {
    setLoading(true);
    setError('');
    const results = await Promise.allSettled([
      api.get('/songs', { params: { search: term.trim() || undefined, page: pageNumber } }),
      api.get('/albums'),
      api.get('/playlists'),
    ]);
    const [songsResult, albumsResult, playlistsResult] = results;
    if (songsResult.status === 'fulfilled') {
      const response = songsResult.value.data;
      setSongs(response.data || []);
      setTotalSongs(response.meta?.total ?? response.data?.length ?? 0);
      setPage(response.meta?.current_page || pageNumber);
      setLastPage(response.meta?.last_page || 1);
    } else {
      const status = songsResult.reason.response?.status;
      setError(status === 500 ? 'A API respondeu com erro. Confira o banco e execute as migrations.' : 'Não foi possível conectar à API Laravel. Verifique se o backend está rodando.');
      toast.error('Falha ao carregar as músicas.');
    }
    if (albumsResult.status === 'fulfilled') setAlbums(albumsResult.value.data.data || []);
    if (playlistsResult.status === 'fulfilled') setPlaylists(playlistsResult.value.data.data || playlistsResult.value.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => loadCatalog(query, 1), 350);
    return () => window.clearTimeout(timer);
  }, [query, loadCatalog]);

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

  async function addSong(playlist, song) {
    try {
      await api.post(`/playlists/${playlist.id}/songs`, { song_id: song.id });
      toast.success('Música adicionada à playlist.');
      setSelectedSong(null);
      await loadCatalog(query, page);
    } catch { toast.error('Erro ao adicionar música.'); }
  }

  async function createAndAdd(name, song) {
    try {
      const response = await api.post('/playlists', { name });
      const playlist = response.data.data || response.data;
      await api.post(`/playlists/${playlist.id}/songs`, { song_id: song.id });
      toast.success('Playlist criada com a música.');
      setSelectedSong(null);
      await loadCatalog(query, page);
      return true;
    } catch { toast.error('Erro ao criar playlist.'); return false; }
  }

  const artistCount = new Set(songs.map((song) => song.album?.artist?.name).filter(Boolean)).size;
  const featuredAlbums = albums.filter((album) =>
    album.artist?.name?.toLowerCase() !== 'metallica' &&
    album.title?.toLowerCase() !== 'metallica'
  );

  return (
    <AppShell playlists={playlists} onCreatePlaylist={() => setCreateModalOpen(true)}>
      <Topbar search={query} onSearchChange={setQuery} onSubmit={(event) => { event.preventDefault(); loadCatalog(query, 1); }} />
      <div className="mx-auto w-full max-w-[96rem] px-4 pb-10 pt-3 sm:px-7 lg:px-12">
        <section className="relative grid min-h-[20rem] grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1c3527] via-[#1b211d] to-panel p-6 sm:grid-cols-[minmax(0,1fr)_13rem] sm:p-10 lg:min-h-[22rem] lg:grid-cols-[minmax(0,1fr)_15rem] lg:px-14">
          <div className="pointer-events-none absolute -right-32 -top-40 size-96 rounded-full border border-spotify/10 shadow-[0_0_0_3rem_rgba(30,215,96,0.02),0_0_0_6rem_rgba(30,215,96,0.015)]" />
          <div className="relative z-10 min-w-0">
            <p className="mb-3 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-spotify"><Sparkles size={13} /> Seleção para hoje</p>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-[0.98] tracking-[-0.06em] sm:text-5xl lg:text-6xl">Encontre seu próximo som favorito.</h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">Uma curadoria viva de músicas, artistas e álbuns para acompanhar cada momento.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="inline-flex h-11 items-center justify-center gap-5 rounded-full bg-spotify px-5 text-xs font-extrabold text-black transition-transform hover:scale-[1.03] hover:bg-spotify-hover disabled:opacity-50" onClick={() => songs[0] && playSong(songs[0], songs)} disabled={!songs.length}><span>Começar a ouvir</span><ArrowRight size={16} /></button>
              <Link to="/biblioteca" className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-bold transition-colors hover:border-spotify hover:text-spotify"><Library size={16} /> Minha biblioteca</Link>
            </div>
          </div>
          {songs[0] ? (
            <button type="button" className="group relative z-10 hidden aspect-square w-full overflow-hidden rounded-xl border border-white/10 bg-panel shadow-2xl sm:block" onClick={() => playSong(songs[0], songs)} aria-label={`Tocar ${songs[0].title}`}>
              <img src={songs[0].cover_image || 'https://picsum.photos/seed/fiec-feature/700/700'} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 flex flex-col bg-gradient-to-t from-black/90 to-transparent p-4 pt-12 text-left"><small className="mb-1 text-[9px] font-extrabold uppercase tracking-widest text-spotify">Em destaque</small><strong className="truncate text-sm">{songs[0].title}</strong><span className="mt-1 truncate text-xs text-muted">{songs[0].album?.artist?.name || 'Artista independente'}</span></span>
              <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-spotify text-black"><ArrowRight size={18} /></span>
            </button>
          ) : <aside className="relative z-10 hidden aspect-square flex-col items-center justify-center rounded-full border border-spotify/20 text-center sm:flex" aria-label="Resumo do catálogo"><span className="text-[9px] font-bold tracking-[0.2em] text-spotify">COLETÂNEA</span><strong className="my-3 text-6xl font-light">{String(totalSongs || 0).padStart(2, '0')}</strong><small className="text-xs text-muted">faixas disponíveis</small></aside>}
        </section>

        <div className="mt-3 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-panel" aria-label="Resumo da descoberta">
          <div className="flex min-h-16 items-center justify-center gap-3 px-2 py-3 text-spotify sm:justify-start sm:px-5"><Disc3 size={18} className="hidden sm:block" /><span className="flex flex-col"><strong className="text-sm text-white sm:text-base">{totalSongs}</strong><small className="text-center text-[9px] text-muted sm:text-left sm:text-[10px]">faixas no catálogo</small></span></div>
          <div className="flex min-h-16 items-center justify-center gap-3 px-2 py-3 text-spotify sm:justify-start sm:px-5"><Headphones size={18} className="hidden sm:block" /><span className="flex flex-col"><strong className="text-sm text-white sm:text-base">{artistCount || albums.length}</strong><small className="text-center text-[9px] text-muted sm:text-left sm:text-[10px]">artistas disponíveis</small></span></div>
          <div className="flex min-h-16 items-center justify-center gap-3 px-2 py-3 text-spotify sm:justify-start sm:px-5"><Sparkles size={18} className="hidden sm:block" /><span className="flex flex-col"><strong className="text-sm text-white sm:text-base">{playlists.length}</strong><small className="text-center text-[9px] text-muted sm:text-left sm:text-[10px]">suas playlists</small></span></div>
        </div>

        {!loading && !error && featuredAlbums.length > 0 && <section className="mt-9"><div className="mb-4 flex items-end justify-between gap-4"><div><p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-quiet">Curadoria da casa</p><h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">Álbuns para começar</h2></div><span className="text-[10px] text-muted">{Math.min(featuredAlbums.length, 6)} destaques</span></div><div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">{featuredAlbums.slice(0, 6).map((album) => <AlbumSpotlight key={album.id} album={album} />)}</div></section>}

        <section className="mt-10"><div className="mb-4 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-quiet">{query ? 'Resultados da busca' : 'Catálogo completo'}</p><h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{query ? `Encontrados para “${query}”` : 'Músicas para descobrir'}</h2></div><div className="flex items-center gap-3">{!loading && !error && <span className="text-[10px] text-muted">{totalSongs} {totalSongs === 1 ? 'faixa' : 'faixas'}</span>}<button type="button" onClick={() => setAddTrackOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-full bg-spotify px-4 text-xs font-bold text-black transition-colors hover:bg-spotify-hover"><Upload size={15} /> Adicionar faixa</button></div></div>
          {loading ? <LoadingGrid /> : error ? <div className="flex flex-col items-center gap-3 rounded-xl border border-line bg-panel p-10 text-center text-red-300"><AlertCircle size={21} /><p className="text-sm">{error}</p><button type="button" onClick={() => loadCatalog(query, 1)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-xs text-muted transition-colors hover:border-spotify hover:text-spotify"><RotateCcw size={14} /> Tentar novamente</button></div> : songs.length ? <><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">{songs.map((song) => <TrackTile key={song.id} song={song} queue={songs} onAdd={setSelectedSong} />)}</div><div className="mt-7 flex items-center justify-center gap-3"><button type="button" disabled={page <= 1} onClick={() => loadCatalog(query, page - 1)} className="inline-flex min-h-10 items-center rounded-full border border-line bg-panel px-4 text-xs text-muted transition-colors hover:border-spotify hover:text-spotify">Anterior</button><span className="text-xs text-muted">{page} / {lastPage}</span><button type="button" disabled={page >= lastPage} onClick={() => loadCatalog(query, page + 1)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-panel px-4 text-xs text-muted transition-colors hover:border-spotify hover:text-spotify">Próxima <ArrowRight size={14} /></button></div></> : <div className="rounded-xl border border-line bg-panel p-12 text-center text-sm text-muted">Nenhuma música encontrada.</div>}
        </section>
      </div>
      <AddToPlaylistModal song={selectedSong} playlists={playlists} onClose={() => setSelectedSong(null)} onSelectPlaylist={addSong} onCreateAndAdd={createAndAdd} />
      {addTrackOpen && <AddTrackModal albums={albums} onClose={() => setAddTrackOpen(false)} onUploaded={() => loadCatalog(query, page)} />}
      <CreatePlaylistModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} onCreate={createPlaylist} />
    </AppShell>
  );
}
