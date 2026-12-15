import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { PerfilNome } from '../types';

interface ProtectedRouteProps {
  perfisPermitidos?: PerfilNome[];
}

export function ProtectedRoute({ perfisPermitidos }: ProtectedRouteProps) {
  const { autenticado, carregando, possuiAlgumPerfil } = useAuth();

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600">
        Verificando sessão...
      </div>
    );
  }

  if (!autenticado) {
    return <Navigate to="/login" replace />;
  }

  if (perfisPermitidos && !possuiAlgumPerfil(perfisPermitidos)) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8 max-w-lg mx-auto mt-10 text-center space-y-3">
        <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
          HTTP 403 — Acesso Negado
        </span>
        <h2 className="text-xl font-bold text-slate-800">Permissão insuficiente</h2>
        <p className="text-sm text-slate-600">
          Seu perfil de acesso não tem autorização para visualizar ou gerenciar este módulo.
        </p>
      </div>
    );
  }

  return <Outlet />;
}
