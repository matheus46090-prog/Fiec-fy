import { useState } from 'react';
import { Music2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';

const maxAudioSize = 15 * 1024 * 1024;

export default function AddTrackModal({ albums, onClose, onUploaded }) {
  const [title, setTitle] = useState('');
  const [albumMode, setAlbumMode] = useState('existing');
  const [albumId, setAlbumId] = useState('');
  const [albumTitle, setAlbumTitle] = useState('');
  const [albumReleaseYear, setAlbumReleaseYear] = useState('');
  const [artistName, setArtistName] = useState('');
  const [artistGenre, setArtistGenre] = useState('');
  const [albumCoverUrl, setAlbumCoverUrl] = useState('');
  const [releaseYear, setReleaseYear] = useState('');
  const [duration, setDuration] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  function chooseFile(event) {
    const file = event.target.files?.[0] || null;
    setError('');
    if (file && file.size > maxAudioSize) {
      setAudioFile(null);
      event.target.value = '';
      setError('O áudio deve ter no máximo 15 MB.');
      return;
    }
    setAudioFile(file);
  }

  async function submit(event) {
    event.preventDefault();
    if (!audioFile) {
      setError('Selecione um arquivo de áudio.');
      return;
    }

    setUploading(true);
    setError('');
    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('release_year', releaseYear);
    formData.append('duration', duration);
    formData.append('audio_file', audioFile);
    if (albumMode === 'existing') {
      formData.append('album_id', albumId);
    } else {
      formData.append('album_title', albumTitle.trim());
      formData.append('album_release_year', albumReleaseYear);
      formData.append('artist_name', artistName.trim());
      if (artistGenre.trim()) formData.append('artist_genre', artistGenre.trim());
      if (albumCoverUrl.trim()) formData.append('album_cover_url', albumCoverUrl.trim());
    }

    try {
      await api.post('/songs', formData);
      toast.success('Faixa adicionada ao catálogo.');
      await onUploaded();
      onClose();
    } catch (requestError) {
      const validationErrors = Object.values(requestError.response?.data?.errors || {}).flat();
      setError(validationErrors[0] || requestError.response?.data?.message || 'Não foi possível enviar a faixa.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="flex max-h-[90vh] w-full max-w-lg flex-col gap-5 overflow-y-auto rounded-xl border border-line bg-panel p-5 shadow-2xl" onSubmit={submit} aria-labelledby="add-track-title">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-lg bg-panel-raised text-spotify"><Music2 size={20} /></span>
            <div><p className="mb-1 text-[9px] font-bold uppercase tracking-widest text-muted">Seu catálogo</p><h2 id="add-track-title" className="text-sm font-bold">Adicionar faixa</h2></div>
          </div>
          <button type="button" onClick={onClose} className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-panel-raised hover:text-white" aria-label="Fechar"><X size={17} /></button>
        </div>

        <label className="flex flex-col gap-2 text-xs font-semibold text-muted">
          Arquivo de áudio
          <input type="file" accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg" required onChange={chooseFile} className="block w-full cursor-pointer rounded-lg border border-line bg-panel-raised text-xs text-muted file:mr-3 file:border-0 file:bg-[#333] file:px-3 file:py-3 file:text-xs file:font-semibold file:text-white hover:file:bg-[#444]" />
          <span className="text-[10px] font-normal text-quiet">MP3, WAV ou OGG · máximo 15 MB{audioFile ? ` · ${audioFile.name}` : ''}</span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-xs font-semibold text-muted sm:col-span-2">
            Nome da faixa
            <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={255} className="h-10 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none placeholder:text-quiet focus:border-spotify" />
          </label>
          <div className="flex flex-col gap-2 text-xs font-semibold text-muted sm:col-span-2">
            Álbum
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-panel-raised p-1">
              <button type="button" onClick={() => setAlbumMode('existing')} aria-pressed={albumMode === 'existing'} className={`h-9 rounded-md text-xs transition-colors ${albumMode === 'existing' ? 'bg-[#333] text-white' : 'text-muted hover:text-white'}`}>Álbum existente</button>
              <button type="button" onClick={() => setAlbumMode('new')} aria-pressed={albumMode === 'new'} className={`h-9 rounded-md text-xs transition-colors ${albumMode === 'new' ? 'bg-[#333] text-white' : 'text-muted hover:text-white'}`}>Criar álbum</button>
            </div>
          </div>
          {albumMode === 'existing' ? (
            <label className="flex flex-col gap-2 text-xs font-semibold text-muted sm:col-span-2">
              Álbum e artista
              <select value={albumId} onChange={(event) => setAlbumId(event.target.value)} required className="h-10 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none focus:border-spotify">
                <option value="">Selecione um álbum</option>
                {albums.map((album) => <option key={album.id} value={album.id}>{album.title} — {album.artist?.name || 'Artista'}</option>)}
              </select>
            </label>
          ) : (
            <>
              <label className="flex flex-col gap-2 text-xs font-semibold text-muted sm:col-span-2">
                Nome do álbum
                <input value={albumTitle} onChange={(event) => setAlbumTitle(event.target.value)} required maxLength={255} className="h-10 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none focus:border-spotify" />
              </label>
              <label className="flex flex-col gap-2 text-xs font-semibold text-muted">
                Artista
                <input value={artistName} onChange={(event) => setArtistName(event.target.value)} required minLength={2} maxLength={255} className="h-10 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none focus:border-spotify" />
              </label>
              <label className="flex flex-col gap-2 text-xs font-semibold text-muted">
                Ano do álbum
                <input type="number" value={albumReleaseYear} onChange={(event) => setAlbumReleaseYear(event.target.value)} required min="1900" max="2100" className="h-10 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none focus:border-spotify" />
              </label>
              <label className="flex flex-col gap-2 text-xs font-semibold text-muted">
                Gênero do artista <span className="font-normal text-quiet">(opcional)</span>
                <input value={artistGenre} onChange={(event) => setArtistGenre(event.target.value)} maxLength={100} className="h-10 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none focus:border-spotify" />
              </label>
              <label className="flex flex-col gap-2 text-xs font-semibold text-muted">
                Capa do álbum <span className="font-normal text-quiet">(URL opcional)</span>
                <input type="url" value={albumCoverUrl} onChange={(event) => setAlbumCoverUrl(event.target.value)} maxLength={500} placeholder="https://..." className="h-10 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none placeholder:text-quiet focus:border-spotify" />
              </label>
            </>
          )}
          <label className="flex flex-col gap-2 text-xs font-semibold text-muted">
            Ano de lançamento
            <input type="number" value={releaseYear} onChange={(event) => setReleaseYear(event.target.value)} required min="1900" max="2100" className="h-10 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none focus:border-spotify" />
          </label>
          <label className="flex flex-col gap-2 text-xs font-semibold text-muted">
            Duração (segundos)
            <input type="number" value={duration} onChange={(event) => setDuration(event.target.value)} required min="1" className="h-10 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none focus:border-spotify" />
          </label>
        </div>

        {error && <p role="alert" className="rounded-lg bg-red-950/50 px-3 py-2 text-xs text-red-300">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button type="button" onClick={onClose} disabled={uploading} className="h-10 rounded-full px-4 text-xs text-muted transition-colors hover:bg-panel-raised hover:text-white">Cancelar</button>
          <button type="submit" disabled={uploading || (albumMode === 'existing' && !albums.length)} className="inline-flex h-10 items-center gap-2 rounded-full bg-spotify px-4 text-xs font-bold text-black transition-colors hover:bg-spotify-hover disabled:opacity-50"><Upload size={15} />{uploading ? 'Enviando…' : 'Adicionar faixa'}</button>
        </div>
      </form>
    </div>
  );
}
