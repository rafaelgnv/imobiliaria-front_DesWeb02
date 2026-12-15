import { api } from './api';
import type { LocacaoRequest, LocacaoResponse } from '../types';

export const locacaoService = {
  async listarTodas(): Promise<LocacaoResponse[]> {
    const response = await api.get<LocacaoResponse[]>('/api/locacoes');
    return response.data;
  },

  async criar(dados: LocacaoRequest): Promise<LocacaoResponse> {
    const response = await api.post<LocacaoResponse>('/api/locacoes', dados);
    return response.data;
  },

  async atualizar(id: number, dados: LocacaoRequest): Promise<LocacaoResponse> {
    const response = await api.put<LocacaoResponse>(`/api/locacoes/${id}`, dados);
    return response.data;
  },

  async deletar(id: number): Promise<void> {
    await api.delete(`/api/locacoes/${id}`);
  },
};
