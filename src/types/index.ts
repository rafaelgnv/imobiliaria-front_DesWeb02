export type PerfilNome = 'ADMIN' | 'ATENDENTE' | 'CLIENTE' | string;

export interface UsuarioResponse {
  id: number;
  username: string;
  ativo: boolean;
  clienteId: number | null;
  nomeCliente: string | null;
  perfis: PerfilNome[];
}

export interface UsuarioRequest {
  username: string;
  senha: string;
  ativo: boolean;
  clienteId: number | null;
  perfis: string[];
}

export interface PerfilResponse {
  id: number;
  nome: string;
}

export interface ClienteResponse {
  id: number;
  nomeCliente: string;
  cpf: string;
  telefone: string | null;
  email: string;
  dtNascimento: string | null;
}

export interface ClienteRequest {
  nomeCliente: string;
  cpf: string;
  telefone: string;
  email: string;
  dtNascimento: string | null;
}

export interface ImovelResponse {
  id: number;
  tipoImovel: string;
  endereco: string;
  cidade: string;
  cep: string;
  dormitorios: number | null;
  banheiros: number | null;
  suites: number | null;
  metragem: number | null;
  valorAluguelSug: number;
  obs: string | null;
}

export interface ImovelRequest {
  tipoImovel: string;
  endereco: string;
  cidade: string;
  cep: string;
  dormitorios: number | null;
  banheiros: number | null;
  suites: number | null;
  metragem: number | null;
  valorAluguelSug: number;
  obs: string;
}

export interface LocacaoResponse {
  id: number;
  imovelId: number;
  tipoImovel: string;
  enderecoImovel: string;
  inquilinoId: number;
  nomeInquilino: string;
  ativo: boolean;
  dataInicio: string;
  dataFim: string;
  diaVencimento: number;
  percMulta: number | null;
  valorAluguel: number;
  obs: string | null;
}

export interface LocacaoRequest {
  imovelId: number;
  inquilinoId: number;
  ativo: boolean;
  dataInicio: string;
  dataFim: string;
  diaVencimento: number;
  percMulta: number | null;
  obs: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  erro?: string;
  campos?: Record<string, string>;
}
