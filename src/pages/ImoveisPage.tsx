import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { extrairErroApi } from '../services/api';
import { imovelService } from '../services/imovelService';
import type { ImovelFiltro } from '../services/imovelService';
import type { ImovelResponse, PageResponse } from '../types';
import { ImovelFormModal } from '../components/ImovelFormModal';

const formatarMoeda = (valor: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);

const FILTRO_INICIAL: ImovelFiltro = {
  tipoImovel: '',
  cidade: '',
  endereco: '',
  dormitorios: '',
};

export function ImoveisPage() {
  const { isAdmin, isAtendente } = useAuth();
  const podeCadastrarOuEditar = isAdmin || isAtendente;

  const [pagina, setPagina] = useState<PageResponse<ImovelResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);
  const [sort, setSort] = useState('id,asc');

  const [filtroForm, setFiltroForm] = useState<ImovelFiltro>(FILTRO_INICIAL);
  const [filtroAtivo, setFiltroAtivo] = useState<ImovelFiltro | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const [modalAberto, setModalAberto] = useState(false);
  const [imovelEdicao, setImovelEdicao] = useState<ImovelResponse | null>(null);

  const carregarImoveis = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const resultado = filtroAtivo
        ? await imovelService.pesquisar(filtroAtivo, page, size, sort)
        : await imovelService.listarPaginado(page, size, sort);
      setPagina(resultado);
    } catch (err) {
      setErro(extrairErroApi(err).mensagem);
    } finally {
      setCarregando(false);
    }
  }, [filtroAtivo, page, size, sort]);

  useEffect(() => {
    carregarImoveis();
  }, [carregarImoveis]);

  function handlePesquisar(e: FormEvent) {
    e.preventDefault();
    setSucesso('');
    const temAlgumFiltro = Object.values(filtroForm).some((v) => v && v.trim() !== '');
    setPage(0);
    setFiltroAtivo(temAlgumFiltro ? { ...filtroForm } : null);
  }

  function handleLimparFiltros() {
    setFiltroForm(FILTRO_INICIAL);
    setFiltroAtivo(null);
    setPage(0);
    setSucesso('');
  }

  function abrirCadastro() {
    setImovelEdicao(null);
    setModalAberto(true);
  }

  function abrirEdicao(imovel: ImovelResponse) {
    setImovelEdicao(imovel);
    setModalAberto(true);
  }

  async function handleDeletar(imovel: ImovelResponse) {
    const confirmou = window.confirm(
      `Deseja realmente excluir o imóvel #${imovel.id} (${imovel.tipoImovel} - ${imovel.endereco})?`
    );
    if (!confirmou) return;

    setErro('');
    setSucesso('');
    try {
      await imovelService.deletar(imovel.id);
      setSucesso(`Imóvel #${imovel.id} excluído com sucesso.`);
      carregarImoveis();
    } catch (err) {
      setErro(extrairErroApi(err).mensagem);
    }
  }

  const imoveis = pagina?.content ?? [];

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Imóveis</h2>
          <p className="text-sm text-slate-500">
            Consulta paginada e pesquisa dinâmica (Query by Example).
          </p>
        </div>

        {podeCadastrarOuEditar && (
          <button
            onClick={abrirCadastro}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition self-start sm:self-auto"
          >
            + Novo Imóvel
          </button>
        )}
      </div>

      {/* Filtros Query by Example */}
      <form
        onSubmit={handlePesquisar}
        className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            placeholder="Tipo (ex: Casa, Apartamento)"
            value={filtroForm.tipoImovel ?? ''}
            onChange={(e) => setFiltroForm({ ...filtroForm, tipoImovel: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Cidade"
            value={filtroForm.cidade ?? ''}
            onChange={(e) => setFiltroForm({ ...filtroForm, cidade: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Endereço"
            value={filtroForm.endereco ?? ''}
            onChange={(e) => setFiltroForm({ ...filtroForm, endereco: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <input
            type="number"
            min="0"
            placeholder="Dormitórios (exato)"
            value={filtroForm.dormitorios ?? ''}
            onChange={(e) => setFiltroForm({ ...filtroForm, dormitorios: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 px-3 py-2 bg-slate-800 text-white text-sm font-medium rounded-lg hover:bg-slate-900 transition"
            >
              Pesquisar
            </button>
            <button
              type="button"
              onClick={handleLimparFiltros}
              className="px-3 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition"
            >
              Limpar
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>Ordenar por:</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(0);
              }}
              className="border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
            >
              <option value="id,asc">ID (crescente)</option>
              <option value="valorAluguelSug,asc">Menor valor</option>
              <option value="valorAluguelSug,desc">Maior valor</option>
              <option value="cidade,asc">Cidade (A-Z)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span>Itens por página:</span>
            <select
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setPage(0);
              }}
              className="border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </div>
        </div>
      </form>

      {/* Mensagens de retorno */}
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
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Endereço / Cidade</th>
                <th className="py-3 px-4">Detalhes</th>
                <th className="py-3 px-4">Valor Sugerido</th>
                {(podeCadastrarOuEditar || isAdmin) && (
                  <th className="py-3 px-4 text-right">Ações</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {carregando ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Carregando imóveis...
                  </td>
                </tr>
              ) : imoveis.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Nenhum imóvel encontrado.
                  </td>
                </tr>
              ) : (
                imoveis.map((imovel) => (
                  <tr key={imovel.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">#{imovel.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{imovel.tipoImovel}</td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800">{imovel.endereco}</p>
                      <p className="text-xs text-slate-500">
                        {imovel.cidade} • CEP {imovel.cep}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {imovel.dormitorios ?? 0} dorm. • {imovel.banheiros ?? 0} banh. •{' '}
                      {imovel.suites ?? 0} suíte(s)
                      {imovel.metragem ? ` • ${imovel.metragem} m²` : ''}
                    </td>
                    <td className="py-3 px-4 font-semibold text-emerald-700">
                      {formatarMoeda(imovel.valorAluguelSug)}
                    </td>
                    {(podeCadastrarOuEditar || isAdmin) && (
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        {podeCadastrarOuEditar && (
                          <button
                            onClick={() => abrirEdicao(imovel)}
                            className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 transition"
                          >
                            Editar
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            onClick={() => handleDeletar(imovel)}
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

        {/* Paginação */}
        {pagina && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>
              Total: <strong>{pagina.totalElements}</strong> imóvel(is) • Página{' '}
              <strong>{pagina.totalPages === 0 ? 0 : pagina.number + 1}</strong> de{' '}
              <strong>{pagina.totalPages}</strong>
            </span>
            <div className="flex gap-2">
              <button
                disabled={pagina.first || carregando}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50"
              >
                Anterior
              </button>
              <button
                disabled={pagina.last || carregando}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal de Cadastro / Edição */}
      <ImovelFormModal
        aberto={modalAberto}
        imovelEdicao={imovelEdicao}
        onFechar={() => setModalAberto(false)}
        onSalvo={(msg) => {
          setSucesso(msg);
          carregarImoveis();
        }}
      />
    </div>
  );
}
