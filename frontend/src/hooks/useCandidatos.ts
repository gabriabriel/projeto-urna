import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';

import { candidatosService, type FiltrosCandidato } from '../services/candidatosService';
import type { Candidato, CandidatoRequest, CandidatoUpdateRequest } from '../types/dominio';

export const chavesCandidatos = {
  todos: ['candidatos'] as const,
  lista: (filtros: FiltrosCandidato = {}) => [...chavesCandidatos.todos, 'lista', filtros] as const,
  detalhe: (id: number) => [...chavesCandidatos.todos, 'detalhe', id] as const,
};

export function useCandidatos(filtros: FiltrosCandidato = {}): UseQueryResult<Candidato[]> {
  return useQuery({
    queryKey: chavesCandidatos.lista(filtros),
    queryFn: () => candidatosService.listar(filtros),
  });
}

export function useCandidato(id: number | undefined): UseQueryResult<Candidato> {
  return useQuery({
    queryKey: chavesCandidatos.detalhe(id ?? 0),
    queryFn: () => candidatosService.buscar(id!),
    enabled: typeof id === 'number' && Number.isFinite(id),
  });
}

export function useCriarCandidato(): UseMutationResult<Candidato, Error, CandidatoRequest> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dados: CandidatoRequest) => candidatosService.criar(dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chavesCandidatos.todos }),
  });
}

export function useAtualizarCandidato(): UseMutationResult<
  Candidato,
  Error,
  { id: number; dados: CandidatoUpdateRequest }
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dados }: { id: number; dados: CandidatoUpdateRequest }) =>
      candidatosService.atualizar(id, dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chavesCandidatos.todos }),
  });
}

export function useExcluirCandidato(): UseMutationResult<void, Error, number> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => candidatosService.excluir(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chavesCandidatos.todos }),
  });
}
