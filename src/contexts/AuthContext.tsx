import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api, AUTH_TOKEN_KEY } from '../services/api';
import type { PerfilNome, UsuarioResponse } from '../types';

interface AuthContextData {
  usuario: UsuarioResponse | null;
  autenticado: boolean;
  carregando: boolean;
  login: (username: string, senha: string) => Promise<void>;
  logout: () => void;
  possuiAlgumPerfil: (perfis: PerfilNome[]) => boolean;
  isAdmin: boolean;
  isAtendente: boolean;
  isCliente: boolean;
  isApenasCliente: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioResponse | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function restaurarSessao() {
      const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) {
        setCarregando(false);
        return;
      }

      try {
        const response = await api.get<UsuarioResponse>('/api/auth/me');
        setUsuario(response.data);
      } catch {
        sessionStorage.removeItem(AUTH_TOKEN_KEY);
        setUsuario(null);
      } finally {
        setCarregando(false);
      }
    }

    restaurarSessao();
  }, []);

  async function login(username: string, senha: string) {
    const token = btoa(`${username.trim()}:${senha}`);
    const response = await api.get<UsuarioResponse>('/api/auth/me', {
      headers: { Authorization: `Basic ${token}` },
    });

    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    setUsuario(response.data);
  }

  function logout() {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    setUsuario(null);
  }

  function possuiAlgumPerfil(perfisPermitidos: PerfilNome[]) {
    if (!usuario) return false;
    return usuario.perfis.some((p) => perfisPermitidos.includes(p));
  }

  const isAdmin = possuiAlgumPerfil(['ADMIN']);
  const isAtendente = possuiAlgumPerfil(['ATENDENTE']);
  const isCliente = possuiAlgumPerfil(['CLIENTE']);
  const isApenasCliente = isCliente && !isAdmin && !isAtendente;

  return (
    <AuthContext.Provider
      value={{
        usuario,
        autenticado: !!usuario,
        carregando,
        login,
        logout,
        possuiAlgumPerfil,
        isAdmin,
        isAtendente,
        isCliente,
        isApenasCliente,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
