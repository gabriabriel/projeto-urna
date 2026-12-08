import type { Cargo, ComprovanteVoto } from '../types/dominio';

/**
 * Progresso local da votação (sessionStorage).
 *
 * O back-end não expõe "em quais cargos eu já votei"; ele apenas recusa um voto repetido com 409.
 * Guardamos o progresso no dispositivo para retomar o fluxo e, mesmo que o armazenamento seja
 * perdido, o 409 do back-end continua sendo a fonte da verdade.
 *
 * A chave inclui o `usuarioId`: vários eleitores podem usar o mesmo aparelho (é o caso da
 * demonstração), e o progresso/comprovantes de um não podem aparecer para o outro.
 * O `usuarioId === 0` é usado apenas enquanto a sessão ainda não foi resolvida.
 */
const chaveConcluidos = (eleicaoId: number, usuarioId: number) => `urna.votacao.${eleicaoId}.${usuarioId}.concluidos`;
const chaveComprovantes = (eleicaoId: number, usuarioId: number) =>
  `urna.votacao.${eleicaoId}.${usuarioId}.comprovantes`;

function lerJson<T>(chave: string, padrao: T): T {
  try {
    const valor = window.sessionStorage.getItem(chave);
    return valor ? (JSON.parse(valor) as T) : padrao;
  } catch {
    return padrao;
  }
}

function gravarJson(chave: string, valor: unknown): void {
  try {
    window.sessionStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Armazenamento indisponível: o fluxo continua, só não retoma depois.
  }
}

export function lerCargosConcluidos(eleicaoId: number, usuarioId: number): Cargo[] {
  return lerJson<Cargo[]>(chaveConcluidos(eleicaoId, usuarioId), []);
}

export function marcarCargoConcluido(eleicaoId: number, usuarioId: number, cargo: Cargo): Cargo[] {
  const atuais = lerCargosConcluidos(eleicaoId, usuarioId);
  if (atuais.includes(cargo)) {
    return atuais;
  }
  const novos = [...atuais, cargo];
  gravarJson(chaveConcluidos(eleicaoId, usuarioId), novos);
  return novos;
}

export function lerComprovantes(eleicaoId: number, usuarioId: number): ComprovanteVoto[] {
  return lerJson<ComprovanteVoto[]>(chaveComprovantes(eleicaoId, usuarioId), []);
}

export function adicionarComprovante(eleicaoId: number, usuarioId: number, comprovante: ComprovanteVoto): void {
  const atuais = lerComprovantes(eleicaoId, usuarioId).filter((item) => item.cargo !== comprovante.cargo);
  gravarJson(chaveComprovantes(eleicaoId, usuarioId), [...atuais, comprovante]);
}

/**
 * Remove o progresso antigo gravado sem o `usuarioId` (formato anterior), que era compartilhado
 * entre todos os eleitores do aparelho e fazia o segundo eleitor ver "você já votou".
 */
export function limparProgressoLegado(eleicaoId: number): void {
  try {
    window.sessionStorage.removeItem(`urna.votacao.${eleicaoId}.concluidos`);
    window.sessionStorage.removeItem(`urna.votacao.${eleicaoId}.comprovantes`);
  } catch {
    // Sem armazenamento: nada a limpar.
  }
}
