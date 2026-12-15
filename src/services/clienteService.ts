import { api } from './api';
import type { ClienteRequest, ClienteResponse } from '../types';

export const clienteService = {
  async listarTodos(): Promise<ClienteResponse[]> {
    const response = await api.get<ClienteResponse[]>('/api/clientes');
    return response.data;
  },

  async criar(dados: ClienteRequest): Promise<ClienteResponse> {
    const response = await api.post<ClienteResponse>('/api/clientes', dados);
    return response.data;
  },

  async atualizar(id: number, dados: ClienteRequest): Promise<ClienteResponse> {
    const response = await api.put<ClienteResponse>(`/api/clientes/${id}`, dados);
    return response.data;
  },

  async deletar(id: number): Promise<void> {
    await api.delete(`/api/clientes/${id}`);
  },
};
