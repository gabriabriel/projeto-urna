import type { Candidato, CandidatoRequest, CandidatoUpdateRequest, Cargo } from '../types/dominio';

import { api } from './api';

export interface FiltrosCandidato {
  eleicaoId?: number;
  cargo?: Cargo;
}

/** Endpoints de candidaturas (Chefe cadastra; qualquer logado consulta). */
export const candidatosService = {
  async listar(filtros: FiltrosCandidato = {}): Promise<Candidato[]> {
    const { data } = await api.get<Candidato[]>('/candidatos', { params: filtros });
    return data;
  },

  async buscar(id: number): Promise<Candidato> {
    const { data } = await api.get<Candidato>(`/candidatos/${id}`);
    return data;
  },

  async criar(dados: CandidatoRequest): Promise<Candidato> {
    const { data } = await api.post<Candidato>('/candidatos', dados);
    return data;
  },

  async atualizar(id: number, dados: CandidatoUpdateRequest): Promise<Candidato> {
    const { data } = await api.put<Candidato>(`/candidatos/${id}`, dados);
    return data;
  },

  async excluir(id: number): Promise<void> {
    await api.delete(`/candidatos/${id}`);
  },
};
