import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { PerfilNome } from '../types';

interface MenuItem {
  label: string;
  to: string;
  perfis: PerfilNome[];
}

const MENU_ITEMS: MenuItem[] = [
  { label: 'Dashboard', to: '/', perfis: ['ADMIN', 'ATENDENTE', 'CLIENTE'] },
  { label: 'Imóveis', to: '/imoveis', perfis: ['ADMIN', 'ATENDENTE', 'CLIENTE'] },
  { label: 'Clientes', to: '/clientes', perfis: ['ADMIN', 'ATENDENTE'] },
  { label: 'Locações', to: '/locacoes', perfis: ['ADMIN', 'ATENDENTE', 'CLIENTE'] },
  { label: 'Usuários e Perfis', to: '/usuarios', perfis: ['ADMIN'] },
];

export function Layout() {
  const { usuario, logout, possuiAlgumPerfil } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Menu Lateral */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-lg font-bold tracking-tight text-white">Imobiliária REST</h1>
          <p className="text-xs text-slate-400 mt-1">Painel de Gestão</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {MENU_ITEMS.filter((item) => possuiAlgumPerfil(item.perfis)).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
          <p className="truncate font-medium text-slate-200">{usuario?.username}</p>
          {usuario?.nomeCliente && (
            <p className="truncate text-slate-400">{usuario.nomeCliente}</p>
          )}
          <div className="flex flex-wrap gap-1 mt-2">
            {usuario?.perfis.map((perfil) => (
              <span
                key={perfil}
                className="px-2 py-0.5 rounded bg-slate-800 text-blue-300 font-semibold text-[11px]"
              >
                {perfil}
              </span>
            ))}
          </div>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <span className="text-sm text-slate-600">
            Bem-vindo(a), <strong className="text-slate-900">{usuario?.username}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition"
          >
            Sair
          </button>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
