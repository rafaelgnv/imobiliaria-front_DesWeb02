import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { extrairErroApi } from '../services/api';
import { imovelService } from '../services/imovelService';
import type { ImovelRequest, ImovelResponse } from '../types';

interface ImovelFormModalProps {
  aberto: boolean;
  imovelEdicao: ImovelResponse | null;
  onFechar: () => void;
  onSalvo: (mensagem: string) => void;
}

export function ImovelFormModal({
  aberto,
  imovelEdicao,
  onFechar,
  onSalvo,
}: ImovelFormModalProps) {
  const [tipoImovel, setTipoImovel] = useState('');
  const [endereco, setEndereco] = useState('');
  const [cidade, setCidade] = useState('');
  const [cep, setCep] = useState('');
  const [dormitorios, setDormitorios] = useState('');
  const [banheiros, setBanheiros] = useState('');
  const [suites, setSuites] = useState('');
  const [metragem, setMetragem] = useState('');
  const [valorAluguelSug, setValorAluguelSug] = useState('');
  const [obs, setObs] = useState('');

  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState('');
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto) return;

    setErroGeral('');
    setErrosCampos({});

    if (imovelEdicao) {
      setTipoImovel(imovelEdicao.tipoImovel ?? '');
      setEndereco(imovelEdicao.endereco ?? '');
      setCidade(imovelEdicao.cidade ?? '');
      setCep(imovelEdicao.cep ?? '');
      setDormitorios(imovelEdicao.dormitorios !== null ? String(imovelEdicao.dormitorios) : '');
      setBanheiros(imovelEdicao.banheiros !== null ? String(imovelEdicao.banheiros) : '');
      setSuites(imovelEdicao.suites !== null ? String(imovelEdicao.suites) : '');
      setMetragem(imovelEdicao.metragem !== null ? String(imovelEdicao.metragem) : '');
      setValorAluguelSug(String(imovelEdicao.valorAluguelSug ?? ''));
      setObs(imovelEdicao.obs ?? '');
    } else {
      setTipoImovel('');
      setEndereco('');
      setCidade('');
      setCep('');
      setDormitorios('');
      setBanheiros('');
      setSuites('');
      setMetragem('');
      setValorAluguelSug('');
      setObs('');
    }
  }, [aberto, imovelEdicao]);

  if (!aberto) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErroGeral('');
    setErrosCampos({});

    const payload: ImovelRequest = {
      tipoImovel: tipoImovel.trim(),
      endereco: endereco.trim(),
      cidade: cidade.trim(),
      cep: cep.trim(),
      dormitorios: dormitorios === '' ? null : Number(dormitorios),
      banheiros: banheiros === '' ? null : Number(banheiros),
      suites: suites === '' ? null : Number(suites),
      metragem: metragem === '' ? null : Number(metragem),
      valorAluguelSug: valorAluguelSug === '' ? 0 : Number(valorAluguelSug),
      obs: obs.trim(),
    };

    setSalvando(true);
    try {
      if (imovelEdicao) {
        await imovelService.atualizar(imovelEdicao.id, payload);
        onSalvo(`Imóvel #${imovelEdicao.id} atualizado com sucesso.`);
      } else {
        const criado = await imovelService.criar(payload);
        onSalvo(`Imóvel #${criado.id} cadastrado com sucesso.`);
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
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {imovelEdicao ? `Editar Imóvel #${imovelEdicao.id}` : 'Novo Imóvel'}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tipo do Imóvel *
              </label>
              <input
                type="text"
                value={tipoImovel}
                onChange={(e) => setTipoImovel(e.target.value)}
                placeholder="Ex: Apartamento, Casa, Kitnet"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.tipoImovel && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.tipoImovel}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Valor da Diária / Aluguel Sugerido (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                value={valorAluguelSug}
                onChange={(e) => setValorAluguelSug(e.target.value)}
                placeholder="Ex: 250.00"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.valorAluguelSug && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.valorAluguelSug}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Endereço *
              </label>
              <input
                type="text"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                placeholder="Rua, número e bairro"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.endereco && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.endereco}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Cidade *
              </label>
              <input
                type="text"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                placeholder="Ex: São Luís"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.cidade && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.cidade}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                CEP *
              </label>
              <input
                type="text"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                placeholder="Ex: 65071-380"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.cep && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.cep}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Dormitórios
              </label>
              <input
                type="number"
                min="0"
                value={dormitorios}
                onChange={(e) => setDormitorios(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.dormitorios && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.dormitorios}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Banheiros
              </label>
              <input
                type="number"
                min="0"
                value={banheiros}
                onChange={(e) => setBanheiros(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.banheiros && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.banheiros}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Suítes
              </label>
              <input
                type="number"
                min="0"
                value={suites}
                onChange={(e) => setSuites(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.suites && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.suites}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Metragem (m²)
              </label>
              <input
                type="number"
                min="0"
                value={metragem}
                onChange={(e) => setMetragem(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {errosCampos.metragem && (
                <p className="text-xs text-red-600 mt-1">{errosCampos.metragem}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Observações
            </label>
            <textarea
              rows={3}
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              placeholder="Detalhes adicionais do imóvel..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            {errosCampos.obs && (
              <p className="text-xs text-red-600 mt-1">{errosCampos.obs}</p>
            )}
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
              {salvando ? 'Salvando...' : imovelEdicao ? 'Salvar Alterações' : 'Cadastrar Imóvel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
