import { Play } from 'lucide-react';
import { usePlayer } from '../../contexts/PlayerContext';

const cover = 'https://picsum.photos/seed/album/300/300';

export default function AlbumSpotlight({ album }) {
  const { playSong } = usePlayer();
  const first = album.songs?.[0];

  return (
    <button type="button" onClick={() => first && playSong(first, album.songs)} className="group flex h-[5.25rem] min-w-0 items-center gap-3 overflow-hidden rounded-md bg-panel-raised text-left transition-colors hover:bg-[#333]">
      <img src={album.cover_image || cover} alt="" loading="lazy" className="size-[5.25rem] shrink-0 object-cover" />
      <span className="min-w-0 flex-1"><strong className="block truncate text-xs font-bold">{album.title}</strong><span className="mt-1 block truncate text-[11px] text-muted">{album.artist?.name || 'Artista'}</span></span>
      <span className="mr-3 grid size-10 shrink-0 translate-y-1 place-items-center rounded-full bg-spotify text-black opacity-0 shadow-xl transition-all group-hover:translate-y-0 group-hover:opacity-100"><Play size={14} fill="currentColor" /></span>
    </button>
  );
}
