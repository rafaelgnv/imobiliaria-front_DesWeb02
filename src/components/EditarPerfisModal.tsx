import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { extrairErroApi } from '../services/api';
import { usuarioService } from '../services/usuarioService';
import type { PerfilResponse, UsuarioResponse } from '../types';

interface EditarPerfisModalProps {
  aberto: boolean;
  usuarioAlvo: UsuarioResponse | null;
  perfisDisponiveis: PerfilResponse[];
  onFechar: () => void;
  onSalvo: (mensagem: string) => void;
}

export function EditarPerfisModal({
  aberto,
  usuarioAlvo,
  perfisDisponiveis,
  onFechar,
  onSalvo,
}: EditarPerfisModalProps) {
  const [perfisSelecionados, setPerfisSelecionados] = useState<string[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState('');
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto || !usuarioAlvo) return;
    setPerfisSelecionados([...usuarioAlvo.perfis]);
    setErroGeral('');
    setErrosCampos({});
  }, [aberto, usuarioAlvo]);

  if (!aberto || !usuarioAlvo) return null;

  function alternarPerfil(nomePerfil: string) {
    setPerfisSelecionados((atual) =>
      atual.includes(nomePerfil)
        ? atual.filter((p) => p !== nomePerfil)
        : [...atual, nomePerfil]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!usuarioAlvo) return;

    setErroGeral('');
    setErrosCampos({});
    setSalvando(true);

    try {
      const atualizado = await usuarioService.atualizarPerfis(
        usuarioAlvo.id,
        perfisSelecionados
      );
      onSalvo(
        `Perfis do usuário "${atualizado.username}" atualizados para: ${atualizado.perfis.join(', ')}.`
      );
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
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            Perfis de {usuarioAlvo.username}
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

          <p className="text-xs text-slate-500">
            Selecione os perfis de acesso atribuídos ao usuário #{usuarioAlvo.id}:
          </p>

          <div className="space-y-2">
            {perfisDisponiveis.map((perfil) => (
              <label
                key={perfil.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={perfisSelecionados.includes(perfil.nome)}
                  onChange={() => alternarPerfil(perfil.nome)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-slate-800">{perfil.nome}</span>
              </label>
            ))}
          </div>

          {errosCampos.perfis && (
            <p className="text-xs text-red-600">{errosCampos.perfis}</p>
          )}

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
              {salvando ? 'Salvando...' : 'Salvar Perfis'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
