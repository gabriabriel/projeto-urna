import type { Eleitor, EleitorRequest, EleitorUpdateRequest } from '../types/dominio';

import { api } from './api';

/** Endpoints de eleitores (Chefe da Seção). */
export const eleitoresService = {
  async listar(): Promise<Eleitor[]> {
    const { data } = await api.get<Eleitor[]>('/eleitores');
    return data;
  },

  async buscar(id: number): Promise<Eleitor> {
    const { data } = await api.get<Eleitor>(`/eleitores/${id}`);
    return data;
  },

  async criar(dados: EleitorRequest): Promise<Eleitor> {
    const { data } = await api.post<Eleitor>('/eleitores', dados);
    return data;
  },

  async atualizar(id: number, dados: EleitorUpdateRequest): Promise<Eleitor> {
    const { data } = await api.put<Eleitor>(`/eleitores/${id}`, dados);
    return data;
  },

  async excluir(id: number): Promise<void> {
    await api.delete(`/eleitores/${id}`);
  },
};
