import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';

import { partidosService } from '../services/partidosService';
import type { Partido } from '../types/dominio';

export const chavesPartidos = {
  todos: ['partidos'] as const,
  lista: () => [...chavesPartidos.todos, 'lista'] as const,
};

export function usePartidos(): UseQueryResult<Partido[]> {
  return useQuery({
    queryKey: chavesPartidos.lista(),
    queryFn: partidosService.listar,
    staleTime: 5 * 60_000,
  });
}
