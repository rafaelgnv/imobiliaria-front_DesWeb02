import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { extrairErroApi } from '../services/api';
import { clienteService } from '../services/clienteService';
import type { ClienteRequest, ClienteResponse } from '../types';

interface ClienteFormModalProps {
  aberto: boolean;
  clienteEdicao: ClienteResponse | null;
  onFechar: () => void;
  onSalvo: (mensagem: string) => void;
}

export function ClienteFormModal({
  aberto,
  clienteEdicao,
  onFechar,
  onSalvo,
}: ClienteFormModalProps) {
  const [nomeCliente, setNomeCliente] = useState('');
  const [cpf, setCpf] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [dtNascimento, setDtNascimento] = useState('');

  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState('');
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto) return;

    setErroGeral('');
    setErrosCampos({});

    if (clienteEdicao) {
      setNomeCliente(clienteEdicao.nomeCliente ?? '');
      setCpf(clienteEdicao.cpf ?? '');
      setTelefone(clienteEdicao.telefone ?? '');
      setEmail(clienteEdicao.email ?? '');
      setDtNascimento(clienteEdicao.dtNascimento ?? '');
    } else {
      setNomeCliente('');
      setCpf('');
      setTelefone('');
      setEmail('');
      setDtNascimento('');
    }
  }, [aberto, clienteEdicao]);

  if (!aberto) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErroGeral('');
    setErrosCampos({});

    const payload: ClienteRequest = {
      nomeCliente: nomeCliente.trim(),
      cpf: cpf.trim(),
      telefone: telefone.trim(),
      email: email.trim(),
      dtNascimento: dtNascimento ? dtNascimento : null,
    };

    setSalvando(true);
    try {
      if (clienteEdicao) {
        await clienteService.atualizar(clienteEdicao.id, payload);
        onSalvo(`Cliente #${clienteEdicao.id} atualizado com sucesso.`);
      } else {
        const criado = await clienteService.criar(payload);
        onSalvo(`Cliente #${criado.id} cadastrado com sucesso.`);
      }
      onFechar();
    } catch (err) {
      const erro = extrairErroApi(err);
      setErroGeral(erro.mensagem);
      if (erro.campos) {
        setErrosCampos(erro.campos);
      }
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {clienteEdicao ? `Editar Cliente #${clienteEdicao.id}` : 'Novo Cliente'}
          </h3>
          <button
            type="button"
            onClick={onFechar}
            className="text-slate-400 hover:text-slate-600 text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {erroGeral && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {erroGeral}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nome Completo *
            </label>
            <input
              type="text"
              value={nomeCliente}
              onChange={(e) => setNomeCliente(e.target.value)}
              placeholder="Ex: Maria da Silva"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            {errosCampos.nomeCliente && (
              <p className="text-xs text-red-600 mt-1">{errosCampos.nomeCliente}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                CPF *
              </label>
              <input
                type="text"
                value={cpf}
                onChange={(e) => setCpf(e.target.value)}
                placeholder="Ex: 123.456.789-00"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.cpf && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.cpf}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Telefone
              </label>
              <input
                type="text"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="Ex: (98) 99999-0000"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.telefone && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.telefone}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                E-mail *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maria@email.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.email && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Data de Nascimento
              </label>
              <input
                type="date"
                value={dtNascimento}
                onChange={(e) => setDtNascimento(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.dtNascimento && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.dtNascimento}</p>
              )}
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onFechar}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition"
            >
              {salvando ? 'Salvando...' : clienteEdicao ? 'Salvar Alterações' : 'Cadastrar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
