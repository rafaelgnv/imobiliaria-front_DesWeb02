import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { extrairErroApi } from '../services/api';
import { clienteService } from '../services/clienteService';
import { imovelService } from '../services/imovelService';
import { locacaoService } from '../services/locacaoService';
import type {
  ClienteResponse,
  ImovelResponse,
  LocacaoRequest,
  LocacaoResponse,
} from '../types';

interface LocacaoFormModalProps {
  aberto: boolean;
  locacaoEdicao: LocacaoResponse | null;
  onFechar: () => void;
  onSalvo: (mensagem: string) => void;
}

const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);

export function LocacaoFormModal({
  aberto,
  locacaoEdicao,
  onFechar,
  onSalvo,
}: LocacaoFormModalProps) {
  const { usuario, isApenasCliente } = useAuth();

  const [imoveis, setImoveis] = useState<ImovelResponse[]>([]);
  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(false);

  const [imovelId, setImovelId] = useState('');
  const [inquilinoId, setInquilinoId] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [diaVencimento, setDiaVencimento] = useState('10');
  const [percMulta, setPercMulta] = useState('2.00');
  const [ativo, setAtivo] = useState(true);
  const [obs, setObs] = useState('');

  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState('');
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto) return;

    setErroGeral('');
    setErrosCampos({});

    async function carregarOpcoes() {
      setCarregandoOpcoes(true);
      try {
        const paginaImoveis = await imovelService.listarPaginado(0, 100, 'id,asc');
        setImoveis(paginaImoveis.content);

        if (!isApenasCliente) {
          const listaClientes = await clienteService.listarTodos();
          setClientes(listaClientes);
        }
      } catch (err) {
        setErroGeral(extrairErroApi(err).mensagem);
      } finally {
        setCarregandoOpcoes(false);
      }
    }

    carregarOpcoes();

    if (locacaoEdicao) {
      setImovelId(String(locacaoEdicao.imovelId));
      setInquilinoId(String(locacaoEdicao.inquilinoId));
      setDataInicio(locacaoEdicao.dataInicio ?? '');
      setDataFim(locacaoEdicao.dataFim ?? '');
      setDiaVencimento(String(locacaoEdicao.diaVencimento ?? 10));
      setPercMulta(locacaoEdicao.percMulta !== null ? String(locacaoEdicao.percMulta) : '');
      setAtivo(locacaoEdicao.ativo);
      setObs(locacaoEdicao.obs ?? '');
    } else {
      setImovelId('');
      setInquilinoId(isApenasCliente && usuario?.clienteId ? String(usuario.clienteId) : '');
      setDataInicio('');
      setDataFim('');
      setDiaVencimento('10');
      setPercMulta('2.00');
      setAtivo(true);
      setObs('');
    }
  }, [aberto, locacaoEdicao, isApenasCliente, usuario]);

  if (!aberto) return null;

  const imovelSelecionado = imoveis.find((i) => String(i.id) === imovelId);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErroGeral('');
    setErrosCampos({});

    const idClienteFinal = isApenasCliente ? usuario?.clienteId : Number(inquilinoId);

    if (!imovelId || !idClienteFinal) {
      setErroGeral('Selecione o imóvel e o cliente inquilino antes de salvar.');
      return;
    }

    const payload: LocacaoRequest = {
      imovelId: Number(imovelId),
      inquilinoId: idClienteFinal,
      ativo,
      dataInicio,
      dataFim,
      diaVencimento: Number(diaVencimento),
      percMulta: percMulta === '' ? null : Number(percMulta),
      obs: obs.trim(),
    };

    setSalvando(true);
    try {
      if (locacaoEdicao) {
        const atualizada = await locacaoService.atualizar(locacaoEdicao.id, payload);
        onSalvo(
          `Locação #${atualizada.id} atualizada com sucesso. Valor calculado: ${formatarMoeda(atualizada.valorAluguel)}.`
        );
      } else {
        const criada = await locacaoService.criar(payload);
        onSalvo(
          `Locação #${criada.id} registrada com sucesso. Valor calculado automaticamente: ${formatarMoeda(criada.valorAluguel)}.`
        );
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
            {locacaoEdicao ? `Editar Locação #${locacaoEdicao.id}` : 'Nova Locação'}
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

          {carregandoOpcoes ? (
            <p className="text-sm text-slate-500">Carregando imóveis e clientes...</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Imóvel *
                  </label>
                  <select
                    value={imovelId}
                    onChange={(e) => setImovelId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="">Selecione um imóvel...</option>
                    {imoveis.map((imovel) => (
                      <option key={imovel.id} value={imovel.id}>
                        #{imovel.id} — {imovel.tipoImovel} ({imovel.endereco}) •{' '}
                        {formatarMoeda(imovel.valorAluguelSug)}
                      </option>
                    ))}
                  </select>
                  {errosCampos.imovelId && (
                    <p className="text-xs text-red-600 mt-1">{errosCampos.imovelId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Inquilino *
                  </label>
                  {isApenasCliente ? (
                    <input
                      type="text"
                      disabled
                      value={
                        usuario?.clienteId
                          ? `#${usuario.clienteId} — ${usuario.nomeCliente ?? usuario.username}`
                          : 'Usuário sem cliente vinculado'
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-100 text-slate-600"
                    />
                  ) : (
                    <select
                      value={inquilinoId}
                      onChange={(e) => setInquilinoId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                      <option value="">Selecione um cliente...</option>
                      {clientes.map((cliente) => (
                        <option key={cliente.id} value={cliente.id}>
                          #{cliente.id} — {cliente.nomeCliente} ({cliente.cpf})
                        </option>
                      ))}
                    </select>
                  )}
                  {errosCampos.inquilinoId && (
                    <p className="text-xs text-red-600 mt-1">{errosCampos.inquilinoId}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Data de Início *
                  </label>
                  <input
                    type="date"
                    value={dataInicio}
                    onChange={(e) => setDataInicio(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  {errosCampos.dataInicio && (
                    <p className="text-xs text-red-600 mt-1">{errosCampos.dataInicio}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Data de Término *
                  </label>
                  <input
                    type="date"
                    value={dataFim}
                    onChange={(e) => setDataFim(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  {errosCampos.dataFim && (
                    <p className="text-xs text-red-600 mt-1">{errosCampos.dataFim}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Dia de Vencimento (1–31) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={diaVencimento}
                    onChange={(e) => setDiaVencimento(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  {errosCampos.diaVencimento && (
                    <p className="text-xs text-red-600 mt-1">{errosCampos.diaVencimento}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Multa por Atraso (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={percMulta}
                    onChange={(e) => setPercMulta(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  {errosCampos.percMulta && (
                    <p className="text-xs text-red-600 mt-1">{errosCampos.percMulta}</p>
                  )}
                </div>

                <label className="flex items-center gap-2 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ativo}
                    onChange={(e) => setAtivo(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-slate-700">Contrato ativo</span>
                </label>
              </div>

              {/* Aviso de cálculo automático no servidor */}
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
                <strong>Cálculo automático e disponibilidade:</strong>{' '}
                {imovelSelecionado
                  ? `Base do imóvel selecionado: ${formatarMoeda(imovelSelecionado.valorAluguelSug)}. `
                  : ''}
                O valor final da locação é calculado automaticamente pelo servidor (em{' '}
                <code className="font-mono">BigDecimal</code>) e o período é validado contra
                sobreposição de contratos (HTTP 409).
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Observações
                </label>
                <textarea
                  rows={2}
                  value={obs}
                  onChange={(e) => setObs(e.target.value)}
                  placeholder="Detalhes do contrato..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                {errosCampos.obs && (
                  <p className="text-xs text-red-600 mt-1">{errosCampos.obs}</p>
                )}
              </div>
            </>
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
              disabled={salvando || carregandoOpcoes}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition"
            >
              {salvando ? 'Salvando...' : locacaoEdicao ? 'Salvar Alterações' : 'Registrar Locação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
