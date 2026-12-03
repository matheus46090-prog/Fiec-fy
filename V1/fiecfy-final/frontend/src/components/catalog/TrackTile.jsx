import { ListPlus, Pause, Play } from 'lucide-react';
import { usePlayer } from '../../contexts/PlayerContext';
import { formatDuration } from '../../utils/formatters';

const cover = 'https://picsum.photos/seed/song/500/500';

export default function TrackTile({ song, queue, onAdd }) {
  const { currentSong, isPlaying, playSong } = usePlayer();
  const active = currentSong?.id === song.id;

  function selectSong() {
    playSong(song, queue);
  }

  const position = Array.isArray(queue) ? queue.findIndex((item) => item.id === song.id) + 1 : 0;

  return (
    <article onClick={selectSong} onKeyDown={(event) => event.key === 'Enter' && selectSong()} role="button" tabIndex={0} className={`group relative min-w-0 overflow-hidden rounded-xl border p-2 transition-colors hover:bg-panel-raised focus-visible:outline-spotify ${active ? 'border-spotify/60 bg-panel-raised' : 'border-transparent bg-panel'}`}>
      <span className="absolute left-4 top-4 z-10 grid size-7 place-items-center rounded-full bg-black/70 text-[10px] text-white backdrop-blur">{String(position || 1).padStart(2, '0')}</span>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-panel-raised">
        <img src={song.cover_image || cover} alt={`Capa de ${song.title}`} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        <button type="button" onClick={(event) => { event.stopPropagation(); selectSong(); }} aria-label={`${active && isPlaying ? 'Pausar' : 'Tocar'} ${song.title}`} className={`absolute bottom-3 right-3 grid size-11 place-items-center rounded-full bg-spotify text-black shadow-xl transition-all hover:scale-105 ${active ? 'opacity-100' : 'opacity-100 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100'}`}>
          {active && isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
        </button>
      </div>
      <div className="flex min-w-0 items-start justify-between gap-2 px-1 pt-3">
        <div className="min-w-0"><p className="mb-1 truncate text-[11px] text-muted">{song.album?.artist?.name || 'Artista independente'}</p><h3 className={`truncate text-sm font-bold ${active ? 'text-spotify' : 'text-white'}`}>{song.title}</h3></div>
        <button type="button" onClick={(event) => { event.stopPropagation(); onAdd(song); }} aria-label={`Adicionar ${song.title} à playlist`} className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors hover:border-spotify hover:text-spotify"><ListPlus size={16} /></button>
      </div>
      <div className="mt-3 hidden items-center justify-between gap-2 border-t border-line pt-2 text-[10px] text-quiet sm:flex"><span className="truncate">{song.album?.title || 'Single'}</span><span className="shrink-0">{formatDuration(song.duration)}</span></div>
    </article>
  );
}
