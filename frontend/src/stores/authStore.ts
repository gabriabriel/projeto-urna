import { create } from 'zustand';

import { getToken, setToken } from '../services/api';
import { authService, type CredenciaisLogin } from '../services/authService';
import type { UsuarioLogado } from '../types/dominio';

export type StatusSessao = 'inicializando' | 'anonimo' | 'autenticado';

interface AuthState {
  status: StatusSessao;
  usuario: UsuarioLogado | null;
  entrar: (credenciais: CredenciaisLogin) => Promise<UsuarioLogado>;
  sair: () => Promise<void>;
  restaurarSessao: () => Promise<void>;
}

/**
 * Evita que o StrictMode (ou dois componentes) dispare a restauração
 * da sessão duas vezes ao mesmo tempo.
 */
let restauracaoPendente: Promise<void> | null = null;

export const useAuthStore = create<AuthState>()((set) => ({
  status: 'inicializando',
  usuario: null,

  async entrar(credenciais) {
    const sessao = await authService.login(credenciais);

    await setToken(sessao.token);

    const usuario: UsuarioLogado = {
      id: sessao.usuarioId,
      nome: sessao.nome,
      login: credenciais.login,
      perfil: sessao.perfil,
    };

    set({ status: 'autenticado', usuario });
    return usuario;
  },

  async sair() {
    await setToken(null);
    set({ status: 'anonimo', usuario: null });
  },

  async restaurarSessao() {
    if (restauracaoPendente) {
      return restauracaoPendente;
    }

    restauracaoPendente = (async () => {
      const token = await getToken();

      if (!token) {
        set({ status: 'anonimo', usuario: null });
        return;
      }

      try {
        const usuario = await authService.me();
        set({ status: 'autenticado', usuario });
      } catch {
        // Token expirado/inválido: limpa e volta para o login.
        await setToken(null);
        set({ status: 'anonimo', usuario: null });
      }
    })().finally(() => {
      restauracaoPendente = null;
    });

    return restauracaoPendente;
  },
}));
