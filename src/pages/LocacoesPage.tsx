import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { extrairErroApi } from '../services/api';
import { locacaoService } from '../services/locacaoService';
import type { LocacaoResponse } from '../types';
import { LocacaoFormModal } from '../components/LocacaoFormModal';

const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);

function formatarData(dataIso: string) {
  if (!dataIso) return '—';
  const partes = dataIso.split('-');
  if (partes.length !== 3) return dataIso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export function LocacoesPage() {
  const { usuario, isAdmin, isAtendente, isApenasCliente } = useAuth();
  const podeEditar = isAdmin || isAtendente;
  const podeCadastrar = isAdmin || isAtendente || (isApenasCliente && !!usuario?.clienteId);

  const [locacoes, setLocacoes] = useState<LocacaoResponse[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<'TODAS' | 'ATIVAS' | 'INATIVAS'>('TODAS');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const [modalAberto, setModalAberto] = useState(false);
  const [locacaoEdicao, setLocacaoEdicao] = useState<LocacaoResponse | null>(null);

  const carregarLocacoes = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const lista = await locacaoService.listarTodas();
      setLocacoes(lista);
    } catch (err) {
      setErro(extrairErroApi(err).mensagem);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarLocacoes();
  }, [carregarLocacoes]);

  function abrirCadastro() {
    setLocacaoEdicao(null);
    setModalAberto(true);
  }

  function abrirEdicao(locacao: LocacaoResponse) {
    setLocacaoEdicao(locacao);
    setModalAberto(true);
  }

  async function handleDeletar(locacao: LocacaoResponse) {
    const confirmou = window.confirm(
      `Deseja realmente excluir a locação #${locacao.id} (${locacao.tipoImovel} — ${locacao.nomeInquilino})?`
    );
    if (!confirmou) return;

    setErro('');
    setSucesso('');
    try {
      await locacaoService.deletar(locacao.id);
      setSucesso(`Locação #${locacao.id} excluída com sucesso.`);
      carregarLocacoes();
    } catch (err) {
      setErro(extrairErroApi(err).mensagem);
    }
  }

  const locacoesFiltradas = locacoes.filter((l) => {
    if (filtroStatus === 'ATIVAS') return l.ativo;
    if (filtroStatus === 'INATIVAS') return !l.ativo;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {isApenasCliente ? 'Minhas Locações' : 'Locações'}
          </h2>
          <p className="text-sm text-slate-500">
            {isApenasCliente
              ? `Contratos vinculados exclusivamente ao cliente ${usuario?.nomeCliente ?? usuario?.username}.`
              : 'Gestão de contratos, disponibilidade de imóveis e cálculo automático de aluguel.'}
          </p>
        </div>

        {podeCadastrar && (
          <button
            onClick={abrirCadastro}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition self-start sm:self-auto"
          >
            + Nova Locação
          </button>
        )}
      </div>

      {/* Filtro de status */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['TODAS', 'ATIVAS', 'INATIVAS'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFiltroStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filtroStatus === status
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status === 'TODAS' ? 'Todas' : status === 'ATIVAS' ? 'Ativas' : 'Inativas'}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">
          Total exibido: <strong>{locacoesFiltradas.length}</strong> contrato(s)
        </span>
      </div>

      {sucesso && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {sucesso}
        </div>
      )}
      {erro && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {erro}
        </div>
      )}

      {/* Tabela */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Imóvel</th>
                <th className="py-3 px-4">Inquilino</th>
                <th className="py-3 px-4">Período</th>
                <th className="py-3 px-4">Valor Calculado</th>
                <th className="py-3 px-4">Status</th>
                {(podeEditar || isAdmin) && <th className="py-3 px-4 text-right">Ações</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {carregando ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Carregando locações...
                  </td>
                </tr>
              ) : locacoesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Nenhuma locação encontrada.
                  </td>
                </tr>
              ) : (
                locacoesFiltradas.map((locacao) => (
                  <tr key={locacao.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">#{locacao.id}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        #{locacao.imovelId} — {locacao.tipoImovel}
                      </p>
                      <p className="text-xs text-slate-500">{locacao.enderecoImovel}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800">{locacao.nomeInquilino}</p>
                      <p className="text-xs text-slate-500">Cliente #{locacao.inquilinoId}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      <p>
                        {formatarData(locacao.dataInicio)} até {formatarData(locacao.dataFim)}
                      </p>
                      <p className="text-slate-500">
                        Venc. dia {locacao.diaVencimento}
                        {locacao.percMulta !== null ? ` • Multa ${locacao.percMulta}%` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-semibold text-emerald-700">
                      {formatarMoeda(locacao.valorAluguel)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          locacao.ativo
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {locacao.ativo ? 'Ativa' : 'Inativa'}
                      </span>
                    </td>
                    {(podeEditar || isAdmin) && (
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        {podeEditar && (
                          <button
                            onClick={() => abrirEdicao(locacao)}
                            className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 transition"
                          >
                            Editar
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            onClick={() => handleDeletar(locacao)}
                            className="px-2.5 py-1 text-xs font-medium text-red-700 bg-red-50 rounded-md hover:bg-red-100 transition"
                          >
                            Excluir
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <LocacaoFormModal
        aberto={modalAberto}
        locacaoEdicao={locacaoEdicao}
        onFechar={() => setModalAberto(false)}
        onSalvo={(msg) => {
          setSucesso(msg);
          carregarLocacoes();
        }}
      />
    </div>
  );
}
