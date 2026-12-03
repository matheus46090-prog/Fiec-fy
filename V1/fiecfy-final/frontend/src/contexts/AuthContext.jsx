import { createContext, useContext, useState } from 'react';
import api from '../services/api';
import { toast } from 'sonner';

const AuthContext = createContext({});

function readSavedUser() {
  try {
    const saved = localStorage.getItem('fiecfy_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem('fiecfy_user');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);
  const [token, setToken] = useState(() => localStorage.getItem('fiecfy_token'));

  async function login(email, password) {
    const { data } = await api.post('/login', { email, password });
    localStorage.setItem('fiecfy_token', data.token);
    localStorage.setItem('fiecfy_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    toast.success(`Bem-vindo de volta, ${data.user.name}!`);
  }

  async function register(name, email, password) {
    const { data } = await api.post('/register', { name, email, password });
    localStorage.setItem('fiecfy_token', data.token);
    localStorage.setItem('fiecfy_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    toast.success('Conta criada com sucesso.');
  }

  function logout() {
    api.post('/logout').catch(() => {});
    localStorage.removeItem('fiecfy_token');
    localStorage.removeItem('fiecfy_user');
    setToken(null);
    setUser(null);
    toast.info('Você saiu da sua conta.');
  }

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
