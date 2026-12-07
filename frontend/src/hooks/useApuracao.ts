import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';

import { apuracaoService } from '../services/apuracaoService';
import type { Apuracao } from '../types/dominio';

export const chavesApuracao = {
  todos: ['apuracao'] as const,
  parcial: (eleicaoId: number) => [...chavesApuracao.todos, 'parcial', eleicaoId] as const,
  resultado: (eleicaoId: number) => [...chavesApuracao.todos, 'resultado', eleicaoId] as const,
};

/** Parcial: atualiza a cada 10 s enquanto a eleição estiver ABERTA. */
export function useApuracaoParcial(eleicaoId: number | undefined, habilitado: boolean): UseQueryResult<Apuracao> {
  return useQuery({
    queryKey: chavesApuracao.parcial(eleicaoId ?? 0),
    queryFn: () => apuracaoService.parcial(eleicaoId!),
    enabled: habilitado && typeof eleicaoId === 'number' && Number.isFinite(eleicaoId),
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
    staleTime: 0,
  });
}

/** Final: resultado gravado no encerramento, não muda mais. */
export function useApuracaoResultado(eleicaoId: number | undefined, habilitado: boolean): UseQueryResult<Apuracao> {
  return useQuery({
    queryKey: chavesApuracao.resultado(eleicaoId ?? 0),
    queryFn: () => apuracaoService.resultado(eleicaoId!),
    enabled: habilitado && typeof eleicaoId === 'number' && Number.isFinite(eleicaoId),
  });
}
