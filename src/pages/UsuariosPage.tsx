import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { extrairErroApi } from '../services/api';
import { perfilService } from '../services/perfilService';
import { usuarioService } from '../services/usuarioService';
import type { PerfilResponse, UsuarioResponse } from '../types';
import { UsuarioFormModal } from '../components/UsuarioFormModal';
import { EditarPerfisModal } from '../components/EditarPerfisModal';

export function UsuariosPage() {
  const { usuario: usuarioLogado } = useAuth();

  const [usuarios, setUsuarios] = useState<UsuarioResponse[]>([]);
  const [perfis, setPerfis] = useState<PerfilResponse[]>([]);
  const [carregando, setCarregando] = useState(true);

  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [usuarioPerfisAlvo, setUsuarioPerfisAlvo] = useState<UsuarioResponse | null>(null);

  const [novoPerfilNome, setNovoPerfilNome] = useState('');
  const [criandoPerfil, setCriandoPerfil] = useState(false);

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const [listaUsuarios, listaPerfis] = await Promise.all([
        usuarioService.listarTodos(),
        perfilService.listarTodos(),
      ]);
      setUsuarios(listaUsuarios);
      setPerfis(listaPerfis);
    } catch (err) {
      setErro(extrairErroApi(err).mensagem);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  async function handleDeletarUsuario(alvo: UsuarioResponse) {
    const confirmou = window.confirm(
      `Deseja realmente excluir o usuário "${alvo.username}" (#${alvo.id})?`
    );
    if (!confirmou) return;

    setErro('');
    setSucesso('');
    try {
      await usuarioService.deletar(alvo.id);
      setSucesso(`Usuário "${alvo.username}" excluído com sucesso.`);
      carregarDados();
    } catch (err) {
      setErro(extrairErroApi(err).mensagem);
    }
  }

  async function handleCriarPerfil(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setSucesso('');

    if (!novoPerfilNome.trim()) {
      setErro('Informe o nome do novo perfil (ex: GERENTE).');
      return;
    }

    setCriandoPerfil(true);
    try {
      const criado = await perfilService.criar(novoPerfilNome);
      setNovoPerfilNome('');
      setSucesso(`Perfil "${criado.nome}" cadastrado com sucesso.`);
      carregarDados();
    } catch (err) {
      setErro(extrairErroApi(err).mensagem);
    } finally {
      setCriandoPerfil(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Usuários e Perfis</h2>
          <p className="text-sm text-slate-500">
            Administração de credenciais, vínculos com clientes e perfis de acesso (somente ADMIN).
          </p>
        </div>

        <button
          onClick={() => setModalNovoAberto(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition self-start sm:self-auto"
        >
          + Novo Usuário
        </button>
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

      {/* Tabela de Usuários */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Username</th>
                <th className="py-3 px-4">Cliente Vinculado</th>
                <th className="py-3 px-4">Perfis</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {carregando ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Carregando usuários e perfis...
                  </td>
                </tr>
              ) : usuarios.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Nenhum usuário encontrado.
                  </td>
                </tr>
              ) : (
                usuarios.map((u) => {
                  const ehProprioUsuario = u.username === usuarioLogado?.username;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">#{u.id}</td>
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {u.username}
                        {ehProprioUsuario && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold">
                            você
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {u.clienteId ? (
                          <span>
                            #{u.clienteId} — {u.nomeCliente}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Sem vínculo</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {u.perfis.map((p) => (
                            <span
                              key={p}
                              className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-semibold"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            u.ativo
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {u.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => setUsuarioPerfisAlvo(u)}
                          className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 transition"
                        >
                          Perfis
                        </button>
                        <button
                          disabled={ehProprioUsuario}
                          onClick={() => handleDeletarUsuario(u)}
                          title={
                            ehProprioUsuario
                              ? 'Não é possível excluir o usuário atualmente autenticado'
                              : 'Excluir usuário'
                          }
                          className="px-2.5 py-1 text-xs font-medium text-red-700 bg-red-50 rounded-md hover:bg-red-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Painel de Perfis de Acesso */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Perfis Cadastrados</h3>
          <p className="text-xs text-slate-500">
            Papéis disponíveis na tabela <code className="font-mono">perfil</code> para atribuição aos usuários.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {perfis.map((perfil) => (
            <span
              key={perfil.id}
              className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800"
            >
              #{perfil.id} — {perfil.nome}
            </span>
          ))}
        </div>

        <form onSubmit={handleCriarPerfil} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={novoPerfilNome}
            onChange={(e) => setNovoPerfilNome(e.target.value)}
            placeholder="Novo perfil (ex: GERENTE)"
            className="flex-1 sm:max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-sm uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={criandoPerfil}
            className="px-4 py-2 bg-slate-800 text-white text-sm font-medium rounded-lg hover:bg-slate-900 disabled:opacity-60 transition self-start"
          >
            {criandoPerfil ? 'Salvando...' : '+ Adicionar Perfil'}
          </button>
        </form>
      </div>

      {/* Modais */}
      <UsuarioFormModal
        aberto={modalNovoAberto}
        perfisDisponiveis={perfis}
        onFechar={() => setModalNovoAberto(false)}
        onSalvo={(msg) => {
          setSucesso(msg);
          carregarDados();
        }}
      />

      <EditarPerfisModal
        aberto={!!usuarioPerfisAlvo}
        usuarioAlvo={usuarioPerfisAlvo}
        perfisDisponiveis={perfis}
        onFechar={() => setUsuarioPerfisAlvo(null)}
        onSalvo={(msg) => {
          setSucesso(msg);
          carregarDados();
        }}
      />
    </div>
  );
}
