import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ImoveisPage } from './pages/ImoveisPage';
import { ClientesPage } from './pages/ClientesPage';
import { LocacoesPage } from './pages/LocacoesPage';
import { UsuariosPage } from './pages/UsuariosPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardPage />} />

              <Route path="/imoveis" element={<ImoveisPage />} />

              <Route element={<ProtectedRoute perfisPermitidos={['ADMIN', 'ATENDENTE']} />}>
                <Route path="/clientes" element={<ClientesPage />} />
              </Route>

              <Route path="/locacoes" element={<LocacoesPage />} />

              <Route element={<ProtectedRoute perfisPermitidos={['ADMIN']} />}>
                <Route path="/usuarios" element={<UsuariosPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
