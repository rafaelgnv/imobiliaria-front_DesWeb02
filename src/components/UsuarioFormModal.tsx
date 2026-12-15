import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { extrairErroApi } from '../services/api';
import { clienteService } from '../services/clienteService';
import { usuarioService } from '../services/usuarioService';
import type { ClienteResponse, PerfilResponse, UsuarioRequest } from '../types';

interface UsuarioFormModalProps {
  aberto: boolean;
  perfisDisponiveis: PerfilResponse[];
  onFechar: () => void;
  onSalvo: (mensagem: string) => void;
}

export function UsuarioFormModal({
  aberto,
  perfisDisponiveis,
  onFechar,
  onSalvo,
}: UsuarioFormModalProps) {
  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [carregandoClientes, setCarregandoClientes] = useState(false);

  const [username, setUsername] = useState('');
  const [senha, setSenha] = useState('');
  const [ativo, setAtivo] = useState(true);
  const [clienteId, setClienteId] = useState('');
  const [perfisSelecionados, setPerfisSelecionados] = useState<string[]>([]);

  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState('');
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto) return;

    setUsername('');
    setSenha('');
    setAtivo(true);
    setClienteId('');
    setPerfisSelecionados([]);
    setErroGeral('');
    setErrosCampos({});

    async function carregarClientes() {
      setCarregandoClientes(true);
      try {
        const lista = await clienteService.listarTodos();
        setClientes(lista);
      } catch (err) {
        setErroGeral(extrairErroApi(err).mensagem);
      } finally {
        setCarregandoClientes(false);
      }
    }

    carregarClientes();
  }, [aberto]);

  if (!aberto) return null;

  function alternarPerfil(nomePerfil: string) {
    setPerfisSelecionados((atual) =>
      atual.includes(nomePerfil)
        ? atual.filter((p) => p !== nomePerfil)
        : [...atual, nomePerfil]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErroGeral('');
    setErrosCampos({});

    const payload: UsuarioRequest = {
      username: username.trim(),
      senha,
      ativo,
      clienteId: clienteId === '' ? null : Number(clienteId),
      perfis: perfisSelecionados,
    };

    setSalvando(true);
    try {
      const criado = await usuarioService.criar(payload);
      onSalvo(`Usuário "${criado.username}" (#${criado.id}) cadastrado com sucesso.`);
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

  const perfilClienteMarcado = perfisSelecionados.includes('CLIENTE');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Novo Usuário</h3>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Username *
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ex: joao.silva"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.username && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.username}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Senha *
              </label>
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Será criptografada (BCrypt)"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.senha && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.senha}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Perfis de Acesso *
            </label>
            <div className="flex flex-wrap gap-3">
              {perfisDisponiveis.map((perfil) => (
                <label
                  key={perfil.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100"
                >
                  <input
                    type="checkbox"
                    checked={perfisSelecionados.includes(perfil.nome)}
                    onChange={() => alternarPerfil(perfil.nome)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs font-semibold text-slate-800">{perfil.nome}</span>
                </label>
              ))}
            </div>
            {errosCampos.perfis && (
              <p className="text-xs text-red-600 mt-1">{errosCampos.perfis}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Vincular a Cliente {perfilClienteMarcado ? '(recomendado para perfil CLIENTE)' : '(opcional)'}
            </label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              disabled={carregandoClientes}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="">Nenhum (usuário sem vínculo com cliente)</option>
              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  #{cliente.id} — {cliente.nomeCliente} ({cliente.cpf})
                </option>
              ))}
            </select>
            {errosCampos.clienteId && (
              <p className="text-xs text-red-600 mt-1">{errosCampos.clienteId}</p>
            )}
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={ativo}
              onChange={(e) => setAtivo(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-slate-700">Usuário ativo</span>
          </label>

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
              {salvando ? 'Cadastrando...' : 'Cadastrar Usuário'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
