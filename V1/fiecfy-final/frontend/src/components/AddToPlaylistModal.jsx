import { Check, Music, Plus, X } from 'lucide-react';
import { useState } from 'react';

const fallback = 'https://picsum.photos/seed/playlist-modal/120/120';

export default function AddToPlaylistModal({ song, playlists, onClose, onSelectPlaylist, onCreateAndAdd }) {
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [creating, setCreating] = useState(false);

  if (!song) return null;

  async function handleCreateSubmit(event) {
    event.preventDefault();
    if (!newPlaylistName.trim()) return;
    setCreating(true);
    try {
      const succeeded = await onCreateAndAdd(newPlaylistName.trim(), song);
      if (succeeded === false) return;
      setNewPlaylistName('');
      onClose();
    } finally {
      setCreating(false);
    }
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4 backdrop-blur-sm">
      <div onClick={(event) => event.stopPropagation()} className="flex max-h-[90vh] w-full max-w-md flex-col gap-4 overflow-hidden rounded-xl border border-line bg-panel p-5 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="playlist-modal-title">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3"><img src={song.cover_image || fallback} alt="" className="size-12 shrink-0 rounded-md object-cover" /><div className="min-w-0"><p className="mb-1 text-[9px] font-bold uppercase tracking-widest text-muted">Adicionar à playlist</p><strong id="playlist-modal-title" className="block truncate text-sm">{song.title}</strong></div></div>
          <button type="button" onClick={onClose} aria-label="Fechar" className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-panel-raised hover:text-white"><X size={19} /></button>
        </div>
        <div className="max-h-72 overflow-y-auto">
          {playlists.length === 0 ? <p className="px-2 py-3 text-xs leading-relaxed text-muted">Você ainda não tem playlists. Crie uma abaixo.</p> : playlists.map((playlist) => {
            const alreadyAdded = playlist.songs?.some((item) => item.id === song.id);
            return <button key={playlist.id} type="button" disabled={alreadyAdded} onClick={() => { onSelectPlaylist(playlist, song); onClose(); }} className="mb-2 flex w-full items-center justify-between gap-3 rounded-lg border border-line bg-panel-raised p-2 text-left transition-colors hover:border-spotify disabled:opacity-60"><span className="flex min-w-0 items-center gap-3"><img src={playlist.img_url_playlist || fallback} alt="" className="size-10 shrink-0 rounded object-cover" /><span className="min-w-0"><strong className="block truncate text-xs">{playlist.name}</strong><span className="mt-1 block text-[10px] text-muted">{playlist.songs?.length || 0} música(s)</span></span></span>{alreadyAdded ? <span className="flex shrink-0 items-center gap-1 text-[10px] text-spotify"><Check size={15} /> Adicionada</span> : <Plus size={17} className="shrink-0 text-spotify" />}</button>;
          })}
        </div>
        <form onSubmit={handleCreateSubmit} className="flex gap-2 border-t border-line pt-4"><label className="sr-only" htmlFor="new-playlist-name">Nome da nova playlist</label><div className="relative flex min-w-0 flex-1 items-center"><Music size={15} className="absolute left-3 text-quiet" /><input id="new-playlist-name" value={newPlaylistName} onChange={(event) => setNewPlaylistName(event.target.value)} placeholder="Criar nova playlist" className="h-10 min-w-0 flex-1 rounded-full border border-line bg-panel-raised pl-9 pr-3 text-xs text-white outline-none placeholder:text-quiet focus:border-spotify" /></div><button type="submit" disabled={creating || !newPlaylistName.trim()} className="h-10 rounded-full bg-spotify px-4 text-xs font-bold text-black transition-colors hover:bg-spotify-hover">{creating ? '…' : 'Criar'}</button></form>
      </div>
    </div>
  );
}
