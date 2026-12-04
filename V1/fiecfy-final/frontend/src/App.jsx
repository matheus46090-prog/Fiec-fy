import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { PlayerProvider } from './contexts/PlayerContext';
import ProtectedRoute from './components/ProtectedRoute';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const DiscoverPage = lazy(() => import('./pages/DiscoverPage'));
const CollectionPage = lazy(() => import('./pages/CollectionPage'));
const LibraryPage = lazy(() => import('./pages/LibraryPage'));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PlayerProvider>
          <Toaster position="top-right" richColors theme="dark" />
          <Suspense fallback={<div className="grid min-h-screen place-items-center text-sm text-muted" role="status">Carregando página...</div>}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<DiscoverPage />} />
                <Route path="/buscar" element={<DiscoverPage />} />
                <Route path="/playlist/:id" element={<CollectionPage />} />
                <Route path="/biblioteca" element={<LibraryPage />} />
              </Route>
            </Routes>
          </Suspense>
        </PlayerProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
