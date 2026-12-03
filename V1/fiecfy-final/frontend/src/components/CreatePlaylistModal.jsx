import { useState } from 'react';
import { ListMusic, X } from 'lucide-react';

export default function CreatePlaylistModal({ open, onClose, onCreate }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  function closeModal() {
    setName('');
    setError('');
    onClose();
  }

  async function submit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Digite um nome para a playlist.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const created = await onCreate(trimmedName);
      if (created !== false) closeModal();
    } catch (requestError) {
      const data = requestError.response?.data;
      const fieldMessage = data?.erros?.name?.[0];
      setError(fieldMessage || data?.mensagem || data?.message || 'Não foi possível criar a playlist. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeModal()}>
      <form className="flex w-full max-w-md flex-col gap-5 rounded-xl border border-line bg-panel p-5 shadow-2xl" onSubmit={submit}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-lg bg-panel-raised text-spotify"><ListMusic size={20} /></span><div><p className="mb-1 text-[9px] font-bold uppercase tracking-widest text-muted">Nova coleção</p><strong className="text-sm">Criar playlist</strong></div></div>
          <button type="button" onClick={closeModal} className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-panel-raised hover:text-white" aria-label="Fechar"><X size={17} /></button>
        </div>
        <label className="flex flex-col gap-2 text-xs font-semibold text-muted">Nome da playlist<input autoFocus value={name} onChange={(event) => setName(event.target.value)} maxLength={255} placeholder="Ex.: Para ouvir à noite" className="h-11 rounded-lg border border-line bg-panel-raised px-3 text-sm text-white outline-none placeholder:text-quiet focus:border-spotify" /></label>
        {error && <p className="rounded-lg bg-red-950/50 px-3 py-2 text-xs text-red-300">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-line pt-4"><button type="button" onClick={closeModal} className="h-10 rounded-full px-4 text-xs text-muted transition-colors hover:bg-panel-raised hover:text-white">Cancelar</button><button type="submit" disabled={saving} className="h-10 rounded-full bg-spotify px-4 text-xs font-bold text-black transition-colors hover:bg-spotify-hover">{saving ? 'Criando…' : 'Criar playlist'}</button></div>
      </form>
    </div>
  );
}
