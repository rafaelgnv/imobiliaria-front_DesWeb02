import { api } from './api';
import type { PerfilResponse } from '../types';

export const perfilService = {
  async listarTodos(): Promise<PerfilResponse[]> {
    const response = await api.get<PerfilResponse[]>('/api/perfis');
    return response.data;
  },

  async criar(nome: string): Promise<PerfilResponse> {
    const response = await api.post<PerfilResponse>('/api/perfis', {
      nome: nome.trim().toUpperCase(),
    });
    return response.data;
  },
};
