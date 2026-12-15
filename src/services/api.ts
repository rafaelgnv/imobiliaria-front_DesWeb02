import axios, { AxiosError } from 'axios';
import type { ApiErrorResponse } from '../types';

export const AUTH_TOKEN_KEY = 'imobiliaria_basic_token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Basic ${token}`;
  }
  return config;
});

export interface ErroApiFormatado {
  mensagem: string;
  campos?: Record<string, string>;
  status?: number;
}

export function extrairErroApi(error: unknown): ErroApiFormatado {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    const status = axiosError.response?.status;
    const data = axiosError.response?.data;

    if (data?.erro) {
      return {
        mensagem: data.erro,
        campos: data.campos,
        status,
      };
    }

    if (!axiosError.response) {
      return {
        mensagem: 'Não foi possível conectar ao servidor. Verifique se o back-end está rodando.',
      };
    }

    return {
      mensagem: `Erro inesperado na comunicação com a API (HTTP ${status}).`,
      status,
    };
  }

  return { mensagem: 'Ocorreu um erro inesperado.' };
}
