import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { extrairErroApi } from '../services/api';
import { clienteService } from '../services/clienteService';
import type { ClienteResponse } from '../types';
import { ClienteFormModal } from '../components/ClienteFormModal';

function formatarData(dataIso: string | null) {
  if (!dataIso) return '—';
  const partes = dataIso.split('-');
  if (partes.length !== 3) return dataIso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export function ClientesPage() {
  const { isAdmin, isAtendente } = useAuth();
  const podeCadastrarOuEditar = isAdmin || isAtendente;

  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEdicao, setClienteEdicao] = useState<ClienteResponse | null>(null);

  const carregarClientes = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const lista = await clienteService.listarTodos();
      setClientes(lista);
    } catch (err) {
      setErro(extrairErroApi(err).mensagem);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarClientes();
  }, [carregarClientes]);

  function abrirCadastro() {
    setClienteEdicao(null);
    setModalAberto(true);
  }

  function abrirEdicao(cliente: ClienteResponse) {
    setClienteEdicao(cliente);
    setModalAberto(true);
  }

  async function handleDeletar(cliente: ClienteResponse) {
    const confirmou = window.confirm(
      `Deseja realmente excluir o cliente #${cliente.id} (${cliente.nomeCliente})?`
    );
    if (!confirmou) return;

    setErro('');
    setSucesso('');
    try {
      await clienteService.deletar(cliente.id);
      setSucesso(`Cliente #${cliente.id} excluído com sucesso.`);
      carregarClientes();
    } catch (err) {
      setErro(extrairErroApi(err).mensagem);
    }
  }

  const termo = busca.trim().toLowerCase();
  const clientesFiltrados = termo
    ? clientes.filter(
        (c) =>
          c.nomeCliente.toLowerCase().includes(termo) ||
          c.cpf.toLowerCase().includes(termo) ||
          c.email.toLowerCase().includes(termo)
      )
    : clientes;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Clientes</h2>
          <p className="text-sm text-slate-500">
            Cadastro e manutenção de inquilinos da imobiliária.
          </p>
        </div>

        {podeCadastrarOuEditar && (
          <button
            onClick={abrirCadastro}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition self-start sm:self-auto"
          >
            + Novo Cliente
          </button>
        )}
      </div>

      {/* Filtro rápido */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Filtrar por nome, CPF ou e-mail..."
          className="w-full sm:max-w-md px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        <span className="text-xs text-slate-500">
          Exibindo <strong>{clientesFiltrados.length}</strong> de{' '}
          <strong>{clientes.length}</strong> cliente(s)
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
                <th className="py-3 px-4">Nome</th>
                <th className="py-3 px-4">CPF</th>
                <th className="py-3 px-4">Contato</th>
                <th className="py-3 px-4">Nascimento</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {carregando ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Carregando clientes...
                  </td>
                </tr>
              ) : clientesFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Nenhum cliente encontrado.
                  </td>
                </tr>
              ) : (
                clientesFiltrados.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">#{cliente.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{cliente.nomeCliente}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700">{cliente.cpf}</td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800">{cliente.email}</p>
                      <p className="text-xs text-slate-500">{cliente.telefone || 'Sem telefone'}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {formatarData(cliente.dtNascimento)}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      {podeCadastrarOuEditar && (
                        <button
                          onClick={() => abrirEdicao(cliente)}
                          className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 transition"
                        >
                          Editar
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          onClick={() => handleDeletar(cliente)}
                          className="px-2.5 py-1 text-xs font-medium text-red-700 bg-red-50 rounded-md hover:bg-red-100 transition"
                        >
                          Excluir
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ClienteFormModal
        aberto={modalAberto}
        clienteEdicao={clienteEdicao}
        onFechar={() => setModalAberto(false)}
        onSalvo={(msg) => {
          setSucesso(msg);
          carregarClientes();
        }}
      />
    </div>
  );
}
