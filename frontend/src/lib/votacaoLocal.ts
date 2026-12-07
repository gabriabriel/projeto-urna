import type { Cargo, ComprovanteVoto } from '../types/dominio';

/**
 * Progresso local da votação (sessionStorage).
 *
 * O back-end não expõe "em quais cargos eu já votei"; ele apenas recusa um voto repetido com 409.
 * Guardamos o progresso no dispositivo para retomar o fluxo e, mesmo que o armazenamento seja
 * perdido, o 409 do back-end continua sendo a fonte da verdade.
 */
const chaveConcluidos = (eleicaoId: number) => `urna.votacao.${eleicaoId}.concluidos`;
const chaveComprovantes = (eleicaoId: number) => `urna.votacao.${eleicaoId}.comprovantes`;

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

export function lerCargosConcluidos(eleicaoId: number): Cargo[] {
  return lerJson<Cargo[]>(chaveConcluidos(eleicaoId), []);
}

export function marcarCargoConcluido(eleicaoId: number, cargo: Cargo): Cargo[] {
  const atuais = lerCargosConcluidos(eleicaoId);
  if (atuais.includes(cargo)) {
    return atuais;
  }
  const novos = [...atuais, cargo];
  gravarJson(chaveConcluidos(eleicaoId), novos);
  return novos;
}

export function lerComprovantes(eleicaoId: number): ComprovanteVoto[] {
  return lerJson<ComprovanteVoto[]>(chaveComprovantes(eleicaoId), []);
}

export function adicionarComprovante(eleicaoId: number, comprovante: ComprovanteVoto): void {
  const atuais = lerComprovantes(eleicaoId).filter((item) => item.cargo !== comprovante.cargo);
  gravarJson(chaveComprovantes(eleicaoId), [...atuais, comprovante]);
}
