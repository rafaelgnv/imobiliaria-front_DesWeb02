import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import type {
  ClienteResponse,
  ImovelResponse,
  LocacaoResponse,
  PageResponse,
  UsuarioResponse,
} from '../types';

interface ResumoDashboard {
  imoveis: number | null;
  clientes: number | null;
  locacoes: number | null;
  usuarios: number | null;
}

export function DashboardPage() {
  const { usuario, isAdmin, isAtendente, isApenasCliente } = useAuth();
  const [resumo, setResumo] = useState<ResumoDashboard>({
    imoveis: null,
    clientes: null,
    locacoes: null,
    usuarios: null,
  });
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarResumo() {
      setCarregando(true);
      const novoResumo: ResumoDashboard = {
        imoveis: null,
        clientes: null,
        locacoes: null,
        usuarios: null,
      };

      const tarefas: Promise<void>[] = [
        api
          .get<PageResponse<ImovelResponse>>('/api/imoveis?page=0&size=1')
          .then((res) => {
            novoResumo.imoveis = res.data.totalElements;
          }),
        api.get<LocacaoResponse[]>('/api/locacoes').then((res) => {
          novoResumo.locacoes = res.data.length;
        }),
      ];

      if (isAdmin || isAtendente) {
        tarefas.push(
          api.get<ClienteResponse[]>('/api/clientes').then((res) => {
            novoResumo.clientes = res.data.length;
          })
        );
      }

      if (isAdmin) {
        tarefas.push(
          api.get<UsuarioResponse[]>('/api/usuarios').then((res) => {
            novoResumo.usuarios = res.data.length;
          })
        );
      }

      await Promise.allSettled(tarefas);
      setResumo(novoResumo);
      setCarregando(false);
    }

    carregarResumo();
  }, [isAdmin, isAtendente]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-sm text-slate-500 mt-1">
          {isApenasCliente
            ? `Área do cliente (${usuario?.nomeCliente ?? usuario?.username}): consulte imóveis e acompanhe suas locações.`
            : 'Visão geral dos cadastros e operações da imobiliária.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/imoveis"
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-blue-400 transition"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Imóveis
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {carregando ? '...' : (resumo.imoveis ?? '-')}
          </p>
          <p className="text-xs text-blue-600 mt-3 font-medium">Acessar imóveis →</p>
        </Link>

        {(isAdmin || isAtendente) && (
          <Link
            to="/clientes"
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-blue-400 transition"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Clientes
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {carregando ? '...' : (resumo.clientes ?? '-')}
            </p>
            <p className="text-xs text-blue-600 mt-3 font-medium">Acessar clientes →</p>
          </Link>
        )}

        <Link
          to="/locacoes"
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-blue-400 transition"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {isApenasCliente ? 'Minhas Locações' : 'Locações'}
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {carregando ? '...' : (resumo.locacoes ?? '-')}
          </p>
          <p className="text-xs text-blue-600 mt-3 font-medium">Acessar locações →</p>
        </Link>

        {isAdmin && (
          <Link
            to="/usuarios"
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-blue-400 transition"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Usuários
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {carregando ? '...' : (resumo.usuarios ?? '-')}
            </p>
            <p className="text-xs text-blue-600 mt-3 font-medium">Gerenciar acessos →</p>
          </Link>
        )}
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800">Suas permissões ativas</h3>
        <ul className="mt-2 text-sm text-slate-600 space-y-1 list-disc list-inside">
          <li>Consultar imóveis com paginação e filtros dinâmicos.</li>
          {(isAdmin || isAtendente) && (
            <li>Cadastrar e atualizar imóveis, clientes e locações.</li>
          )}
          {isApenasCliente && (
            <li>Consultar e cadastrar locações exclusivamente vinculadas ao seu cadastro.</li>
          )}
          {isAdmin && (
            <li>Excluir registros e gerenciar usuários e perfis de acesso.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
