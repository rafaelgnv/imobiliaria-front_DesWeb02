import { api } from './api';
import type { ImovelRequest, ImovelResponse, PageResponse } from '../types';

export interface ImovelFiltro {
  tipoImovel?: string;
  cidade?: string;
  endereco?: string;
  cep?: string;
  dormitorios?: string;
  banheiros?: string;
  suites?: string;
}

// Ajuste esta rota caso no seu ImovelController o @GetMapping de QBE use outro nome (ex: /buscar)
const ROTA_PESQUISA = '/api/imoveis/pesquisar';

function normalizarPagina(
  data: PageResponse<ImovelResponse> | ImovelResponse[]
): PageResponse<ImovelResponse> {
  if (Array.isArray(data)) {
    return {
      content: data,
      totalElements: data.length,
      totalPages: data.length > 0 ? 1 : 0,
      number: 0,
      size: data.length || 10,
      first: true,
      last: true,
    };
  }
  return data;
}

export const imovelService = {
  async listarPaginado(
    page = 0,
    size = 5,
    sort = 'id,asc'
  ): Promise<PageResponse<ImovelResponse>> {
    const response = await api.get<PageResponse<ImovelResponse> | ImovelResponse[]>(
      '/api/imoveis',
      { params: { page, size, sort } }
    );
    return normalizarPagina(response.data);
  },

  async pesquisar(
    filtro: ImovelFiltro,
    page = 0,
    size = 5,
    sort = 'id,asc'
  ): Promise<PageResponse<ImovelResponse>> {
    const params: Record<string, string | number> = { page, size, sort };

    if (filtro.tipoImovel?.trim()) params.tipoImovel = filtro.tipoImovel.trim();
    if (filtro.cidade?.trim()) params.cidade = filtro.cidade.trim();
    if (filtro.endereco?.trim()) params.endereco = filtro.endereco.trim();
    if (filtro.cep?.trim()) params.cep = filtro.cep.trim();
    if (filtro.dormitorios?.trim()) params.dormitorios = Number(filtro.dormitorios);
    if (filtro.banheiros?.trim()) params.banheiros = Number(filtro.banheiros);
    if (filtro.suites?.trim()) params.suites = Number(filtro.suites);

    const response = await api.get<PageResponse<ImovelResponse> | ImovelResponse[]>(
      ROTA_PESQUISA,
      { params }
    );
    return normalizarPagina(response.data);
  },

  async criar(dados: ImovelRequest): Promise<ImovelResponse> {
    const response = await api.post<ImovelResponse>('/api/imoveis', dados);
    return response.data;
  },

  async atualizar(id: number, dados: ImovelRequest): Promise<ImovelResponse> {
    const response = await api.put<ImovelResponse>(`/api/imoveis/${id}`, dados);
    return response.data;
  },

  async deletar(id: number): Promise<void> {
    await api.delete(`/api/imoveis/${id}`);
  },
};
