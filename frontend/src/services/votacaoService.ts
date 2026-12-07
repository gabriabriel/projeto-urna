import type { CandidatoVotavel, Cargo, ComprovanteVoto, ResumoVoto, VotoRequest } from '../types/dominio';

import { api } from './api';

/** Endpoints da votação (Eleitor). */
export const votacaoService = {
  async listarCandidatos(eleicaoId: number, cargo: Cargo): Promise<CandidatoVotavel[]> {
    const { data } = await api.get<CandidatoVotavel[]>(`/votacao/eleicoes/${eleicaoId}/cargos/${cargo}/candidatos`);
    return data;
  },

  /** Etapa 1: confere e devolve o resumo; nada é gravado. */
  async registrar(eleicaoId: number, voto: VotoRequest): Promise<ResumoVoto> {
    const { data } = await api.post<ResumoVoto>(`/votacao/eleicoes/${eleicaoId}/voto/registro`, voto);
    return data;
  },

  /** Etapa 2: grava o voto. Depois não há como alterar. */
  async confirmar(eleicaoId: number, voto: VotoRequest): Promise<ComprovanteVoto> {
    const { data } = await api.post<ComprovanteVoto>(`/votacao/eleicoes/${eleicaoId}/voto/confirmacao`, voto);
    return data;
  },
};
