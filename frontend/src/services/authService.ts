import type { Perfil, UsuarioLogado } from '../types/dominio';

import { api } from './api';

export interface CredenciaisLogin {
  login: string;
  senha: string;
}

/** Espelha o TokenResponse do back-end (POST /auth/login). */
export interface SessaoToken {
  token: string;
  tipo: string;
  expiraEmSegundos: number;
  usuarioId: number;
  nome: string;
  perfil: Perfil;
}

/**
 * Serviço de autenticação (SRP).
 *
 * Única responsabilidade: conversar com os endpoints de autenticação.
 * Não guarda estado, não navega e não conhece as outras regras do sistema —
 * isso fica no authStore / páginas.
 */
export const authService = {
  async login(credenciais: CredenciaisLogin): Promise<SessaoToken> {
    const { data } = await api.post<SessaoToken>('/auth/login', credenciais);
    return data;
  },

  async me(): Promise<UsuarioLogado> {
    const { data } = await api.get<UsuarioLogado>('/auth/me');
    return data;
  },
};
