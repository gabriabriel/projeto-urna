import type { Eleicao, EleicaoRequest, SituacaoEleicao, StatusEleicao } from '../types/dominio';

import { api } from './api';

/** Endpoints da eleição e do ciclo AGENDADA -> ABERTA -> ENCERRADA. */
export const eleicoesService = {
  async listar(status?: StatusEleicao): Promise<Eleicao[]> {
    const { data } = await api.get<Eleicao[]>('/eleicoes', { params: status ? { status } : undefined });
    return data;
  },

  async buscar(id: number): Promise<Eleicao> {
    const { data } = await api.get<Eleicao>(`/eleicoes/${id}`);
    return data;
  },

  async situacao(id: number): Promise<SituacaoEleicao> {
    const { data } = await api.get<SituacaoEleicao>(`/eleicoes/${id}/situacao`);
    return data;
  },

  async criar(dados: EleicaoRequest): Promise<Eleicao> {
    const { data } = await api.post<Eleicao>('/eleicoes', dados);
    return data;
  },

  async atualizar(id: number, dados: EleicaoRequest): Promise<Eleicao> {
    const { data } = await api.put<Eleicao>(`/eleicoes/${id}`, dados);
    return data;
  },

  async excluir(id: number): Promise<void> {
    await api.delete(`/eleicoes/${id}`);
  },

  async abrir(id: number): Promise<Eleicao> {
    const { data } = await api.post<Eleicao>(`/eleicoes/${id}/abertura`);
    return data;
  },

  async encerrar(id: number): Promise<Eleicao> {
    const { data } = await api.post<Eleicao>(`/eleicoes/${id}/encerramento`);
    return data;
  },
};
