import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';

import { eleitoresService } from '../services/eleitoresService';
import type { Eleitor, EleitorRequest, EleitorUpdateRequest } from '../types/dominio';

export const chavesEleitores = {
  todos: ['eleitores'] as const,
  lista: () => [...chavesEleitores.todos, 'lista'] as const,
  detalhe: (id: number) => [...chavesEleitores.todos, 'detalhe', id] as const,
};

export function useEleitores(): UseQueryResult<Eleitor[]> {
  return useQuery({
    queryKey: chavesEleitores.lista(),
    queryFn: eleitoresService.listar,
  });
}

export function useEleitor(id: number | undefined): UseQueryResult<Eleitor> {
  return useQuery({
    queryKey: chavesEleitores.detalhe(id ?? 0),
    queryFn: () => eleitoresService.buscar(id!),
    enabled: typeof id === 'number' && Number.isFinite(id),
  });
}

export function useCriarEleitor(): UseMutationResult<Eleitor, Error, EleitorRequest> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dados: EleitorRequest) => eleitoresService.criar(dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chavesEleitores.todos }),
  });
}

export function useAtualizarEleitor(): UseMutationResult<Eleitor, Error, { id: number; dados: EleitorUpdateRequest }> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dados }: { id: number; dados: EleitorUpdateRequest }) => eleitoresService.atualizar(id, dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chavesEleitores.todos }),
  });
}

export function useExcluirEleitor(): UseMutationResult<void, Error, number> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => eleitoresService.excluir(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chavesEleitores.todos }),
  });
}
