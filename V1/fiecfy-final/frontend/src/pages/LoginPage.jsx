import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const [registerMode, setRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      if (registerMode) await register(name, email, password);
      else await login(email, password);
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-page lg:grid-cols-2">
      <section className="flex min-h-[48vh] flex-col justify-between bg-gradient-to-br from-[#1c3527] via-[#1b211d] to-panel p-7 sm:p-12 lg:m-3 lg:min-h-[calc(100vh-1.5rem)] lg:rounded-2xl lg:p-14">
        <span className="text-2xl font-extrabold tracking-[-0.06em]">fiec<span className="text-spotify">fy</span></span>
        <div className="my-12 max-w-xl lg:my-0"><p className="mb-4 text-[10px] font-extrabold uppercase tracking-[0.14em] text-spotify">Uma estação para ouvir com intenção</p><h1 className="text-5xl font-extrabold leading-[0.95] tracking-[-0.06em] sm:text-6xl">O som certo muda o clima.</h1><p className="mt-5 max-w-md text-sm leading-relaxed text-muted">Descubra faixas, organize suas coleções e deixe a próxima música encontrar você.</p></div>
        <p className="hidden max-w-md text-xs leading-relaxed text-muted sm:block">“A música exprime o que não pode ser colocado em palavras.”<br />— Victor Hugo</p>
      </section>
      <section className="grid place-items-center px-6 py-12 sm:px-12">
        <form onSubmit={submit} className="w-full max-w-sm">
          <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-spotify">{registerMode ? 'Comece sua coleção' : 'Volte para sua estação'}</p>
          <h2 className="text-3xl font-extrabold tracking-tight">{registerMode ? 'Crie sua conta' : 'Entre para ouvir'}</h2>
          <p className="mb-7 mt-2 text-sm leading-relaxed text-muted">{registerMode ? 'Guarde descobertas, monte playlists e acompanhe seus favoritos.' : 'Sua biblioteca está esperando pela próxima faixa.'}</p>
          {registerMode && <label className="mb-4 flex flex-col gap-2 text-xs font-semibold text-muted">Nome completo<input value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" placeholder="Seu nome" className="h-12 rounded-lg border border-line bg-panel px-3 text-sm text-white outline-none placeholder:text-quiet focus:border-spotify" /></label>}
          <label className="mb-4 flex flex-col gap-2 text-xs font-semibold text-muted">E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" placeholder="voce@exemplo.com" className="h-12 rounded-lg border border-line bg-panel px-3 text-sm text-white outline-none placeholder:text-quiet focus:border-spotify" /></label>
          <label className="mb-5 flex flex-col gap-2 text-xs font-semibold text-muted">Senha<input type="password" minLength={registerMode ? 6 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete={registerMode ? 'new-password' : 'current-password'} placeholder="Sua senha" className="h-12 rounded-lg border border-line bg-panel px-3 text-sm text-white outline-none placeholder:text-quiet focus:border-spotify" /></label>
          <button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-spotify text-sm font-extrabold text-black transition-transform hover:scale-[1.02] hover:bg-spotify-hover">{loading ? 'Aguarde…' : registerMode ? 'Criar conta' : 'Entrar'} <ArrowUpRight size={15} /></button>
          <div className="mt-6 border-t border-line pt-5 text-center text-xs text-muted"><span>{registerMode ? 'Já tem uma conta? ' : 'Ainda não tem conta? '}</span><button type="button" onClick={() => setRegisterMode((value) => !value)} className="font-bold text-white underline underline-offset-4 transition-colors hover:text-spotify">{registerMode ? 'Entrar' : 'Cadastre-se'}</button></div>
        </form>
      </section>
    </main>
  );
}
