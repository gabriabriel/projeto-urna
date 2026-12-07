import type { Apuracao, Cargo } from '../types/dominio';

import { api } from './api';

/** Endpoints de apuração (parcial com a eleição ABERTA, final com ENCERRADA). */
export const apuracaoService = {
  async parcial(eleicaoId: number, cargo?: Cargo): Promise<Apuracao> {
    const { data } = await api.get<Apuracao>(`/apuracao/eleicoes/${eleicaoId}/parcial`, {
      params: cargo ? { cargo } : undefined,
    });
    return data;
  },

  async resultado(eleicaoId: number, cargo?: Cargo): Promise<Apuracao> {
    const { data } = await api.get<Apuracao>(`/apuracao/eleicoes/${eleicaoId}/resultado`, {
      params: cargo ? { cargo } : undefined,
    });
    return data;
  },
};
