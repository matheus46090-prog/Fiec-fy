import { AlertCircle, LoaderCircle, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { usePlayer } from '../../contexts/PlayerContext';
import { formatDuration } from '../../utils/formatters';

export default function NowPlayingBar() {
  const {
    currentSong,
    isPlaying,
    isLoading,
    playerError,
    currentTime,
    duration,
    volume,
    togglePlay,
    playNext,
    playPrev,
    seek,
    changeVolume,
  } = usePlayer();
  const max = duration || currentSong?.duration || 0;

  return (
    <footer className="fixed inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 grid min-h-[4.25rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 rounded-xl border border-line bg-panel/95 px-2 py-2 shadow-2xl backdrop-blur-xl sm:inset-x-4 sm:px-4 lg:bottom-4 lg:left-[17rem] lg:grid-cols-[minmax(13rem,.85fr)_minmax(16rem,1.3fr)_minmax(8rem,.85fr)] lg:gap-4" aria-label="Player de música">
      {(playerError || isLoading) && <div className={`absolute bottom-[calc(100%+0.5rem)] left-1/2 flex max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-2 rounded-lg border border-line bg-panel-raised px-3 py-2 text-xs ${isLoading && !playerError ? 'text-spotify' : 'text-red-400'}`}>{playerError ? <AlertCircle size={13} /> : <LoaderCircle size={13} className="animate-spin" />} {playerError || 'Carregando faixa…'}</div>}
      <div className="flex min-w-0 items-center gap-2">
        <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md bg-panel-raised text-spotify sm:size-12">{currentSong?.cover_image ? <img src={currentSong.cover_image} alt="" className="size-full object-cover" /> : <span>♪</span>}</div>
        <div className="min-w-0"><strong className="block truncate text-xs">{currentSong?.title || 'Escolha uma faixa'}</strong><span className="mt-0.5 hidden truncate text-[10px] text-muted sm:block">{currentSong?.album?.artist?.name || 'Seu próximo som está aqui'}</span></div>
      </div>
      <div className="flex min-w-0 flex-col items-center gap-1 lg:col-start-2 lg:row-start-1">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Faixa anterior" onClick={playPrev} className="grid size-7 place-items-center text-muted transition-colors hover:text-white"><SkipBack size={16} /></button>
          <button type="button" aria-label={isPlaying ? 'Pausar' : 'Reproduzir'} onClick={togglePlay} disabled={!currentSong || isLoading} className="grid size-8 place-items-center rounded-full bg-white text-black transition-transform hover:scale-105">{isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}</button>
          <button type="button" aria-label="Próxima faixa" onClick={playNext} className="grid size-7 place-items-center text-muted transition-colors hover:text-white"><SkipForward size={16} /></button>
        </div>
        <div className="hidden w-full min-w-0 items-center gap-2 text-[9px] text-muted sm:flex"><span>{formatDuration(currentTime)}</span><input aria-label="Posição da reprodução" type="range" min="0" max={max} step="0.1" value={Math.min(currentTime, max)} onChange={(event) => seek(Number(event.target.value))} disabled={!currentSong || !max} className="h-1 min-w-0 flex-1 cursor-pointer accent-spotify" /><span>{formatDuration(max)}</span></div>
      </div>
      <div className="hidden items-center justify-end gap-2 text-muted lg:flex"><Volume2 size={16} /><label className="w-24"><span className="sr-only">Volume</span><input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => changeVolume(Number(event.target.value))} className="h-1 w-full cursor-pointer accent-spotify" /></label></div>
    </footer>
  );
}
