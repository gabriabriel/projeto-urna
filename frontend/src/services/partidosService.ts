import type { Partido } from '../types/dominio';

import { api } from './api';

/** Endpoints de partidos (somente leitura; vêm das migrations do back-end). */
export const partidosService = {
  async listar(): Promise<Partido[]> {
    const { data } = await api.get<Partido[]>('/partidos');
    return data;
  },
};
