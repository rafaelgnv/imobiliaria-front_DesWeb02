import { api } from './api';
import type { UsuarioRequest, UsuarioResponse } from '../types';

export const usuarioService = {
  async listarTodos(): Promise<UsuarioResponse[]> {
    const response = await api.get<UsuarioResponse[]>('/api/usuarios');
    return response.data;
  },

  async criar(dados: UsuarioRequest): Promise<UsuarioResponse> {
    const response = await api.post<UsuarioResponse>('/api/usuarios', dados);
    return response.data;
  },

  async atualizarPerfis(id: number, perfis: string[]): Promise<UsuarioResponse> {
    const response = await api.put<UsuarioResponse>(`/api/usuarios/${id}/perfis`, {
      perfis,
    });
    return response.data;
  },

  async deletar(id: number): Promise<void> {
    await api.delete(`/api/usuarios/${id}`);
  },
};
