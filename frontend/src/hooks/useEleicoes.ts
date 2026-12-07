import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';

import { eleicoesService } from '../services/eleicoesService';
import type { Eleicao, EleicaoRequest, SituacaoEleicao, StatusEleicao } from '../types/dominio';

export const chavesEleicoes = {
  todos: ['eleicoes'] as const,
  lista: (status?: StatusEleicao) => [...chavesEleicoes.todos, 'lista', status ?? 'TODAS'] as const,
  detalhe: (id: number) => [...chavesEleicoes.todos, 'detalhe', id] as const,
  situacao: (id: number) => [...chavesEleicoes.todos, 'situacao', id] as const,
};

export function useEleicoes(status?: StatusEleicao): UseQueryResult<Eleicao[]> {
  return useQuery({
    queryKey: chavesEleicoes.lista(status),
    queryFn: () => eleicoesService.listar(status),
  });
}

export function useEleicao(id: number | undefined): UseQueryResult<Eleicao> {
  return useQuery({
    queryKey: chavesEleicoes.detalhe(id ?? 0),
    queryFn: () => eleicoesService.buscar(id!),
    enabled: typeof id === 'number' && Number.isFinite(id),
  });
}

export function useSituacaoEleicao(id: number | undefined): UseQueryResult<SituacaoEleicao> {
  return useQuery({
    queryKey: chavesEleicoes.situacao(id ?? 0),
    queryFn: () => eleicoesService.situacao(id!),
    enabled: typeof id === 'number' && Number.isFinite(id),
  });
}

function invalidarEleicoes(queryClient: ReturnType<typeof useQueryClient>): void {
  void queryClient.invalidateQueries({ queryKey: chavesEleicoes.todos });
}

export function useCriarEleicao(): UseMutationResult<Eleicao, Error, EleicaoRequest> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dados: EleicaoRequest) => eleicoesService.criar(dados),
    onSuccess: () => invalidarEleicoes(queryClient),
  });
}

export function useAtualizarEleicao(): UseMutationResult<Eleicao, Error, { id: number; dados: EleicaoRequest }> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dados }: { id: number; dados: EleicaoRequest }) => eleicoesService.atualizar(id, dados),
    onSuccess: () => invalidarEleicoes(queryClient),
  });
}

export function useExcluirEleicao(): UseMutationResult<void, Error, number> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => eleicoesService.excluir(id),
    onSuccess: () => invalidarEleicoes(queryClient),
  });
}

export function useAbrirEleicao(): UseMutationResult<Eleicao, Error, number> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => eleicoesService.abrir(id),
    onSuccess: () => invalidarEleicoes(queryClient),
  });
}

export function useEncerrarEleicao(): UseMutationResult<Eleicao, Error, number> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => eleicoesService.encerrar(id),
    onSuccess: () => invalidarEleicoes(queryClient),
  });
}
