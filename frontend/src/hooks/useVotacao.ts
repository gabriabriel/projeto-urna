import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';

import { votacaoService } from '../services/votacaoService';
import type { CandidatoVotavel, Cargo, ComprovanteVoto, ResumoVoto, VotoRequest } from '../types/dominio';

export const chavesVotacao = {
  todos: ['votacao'] as const,
  candidatos: (eleicaoId: number, cargo: Cargo) => [...chavesVotacao.todos, 'candidatos', eleicaoId, cargo] as const,
};

interface VariaveisVoto {
  eleicaoId: number;
  voto: VotoRequest;
}

export function useCandidatosVotaveis(
  eleicaoId: number | undefined,
  cargo: Cargo | undefined,
): UseQueryResult<CandidatoVotavel[]> {
  return useQuery({
    queryKey: chavesVotacao.candidatos(eleicaoId ?? 0, cargo ?? 'PRESIDENTE'),
    queryFn: () => votacaoService.listarCandidatos(eleicaoId!, cargo!),
    enabled:
      typeof eleicaoId === 'number' && Number.isFinite(eleicaoId) && typeof cargo === 'string' && cargo.length > 0,
  });
}

export function useRegistrarVoto(): UseMutationResult<ResumoVoto, Error, VariaveisVoto> {
  return useMutation({
    mutationFn: ({ eleicaoId, voto }: VariaveisVoto) => votacaoService.registrar(eleicaoId, voto),
  });
}

export function useConfirmarVoto(): UseMutationResult<ComprovanteVoto, Error, VariaveisVoto> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eleicaoId, voto }: VariaveisVoto) => votacaoService.confirmar(eleicaoId, voto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['apuracao'] }),
  });
}
