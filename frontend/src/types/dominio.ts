export type Perfil = 'CHEFE_SECAO' | 'ELEITOR';

export type Cargo = 'DEPUTADO_ESTADUAL' | 'DEPUTADO_FEDERAL' | 'SENADOR' | 'GOVERNADOR' | 'PRESIDENTE';

export type StatusEleicao = 'AGENDADA' | 'ABERTA' | 'ENCERRADA';

export const CARGOS: Cargo[] = ['DEPUTADO_ESTADUAL', 'DEPUTADO_FEDERAL', 'SENADOR', 'GOVERNADOR', 'PRESIDENTE'];

export const CARGO_LABEL: Record<Cargo, string> = {
  DEPUTADO_ESTADUAL: 'Deputado Estadual',
  DEPUTADO_FEDERAL: 'Deputado Federal',
  SENADOR: 'Senador',
  GOVERNADOR: 'Governador',
  PRESIDENTE: 'Presidente',
};

export const PERFIL_LABEL: Record<Perfil, string> = {
  CHEFE_SECAO: 'Chefe da Seção',
  ELEITOR: 'Eleitor',
};

export const STATUS_ELEICAO_LABEL: Record<StatusEleicao, string> = {
  AGENDADA: 'Agendada',
  ABERTA: 'Aberta',
  ENCERRADA: 'Encerrada',
};

export const STATUS_ELEICAO_COR: Record<StatusEleicao, string> = {
  AGENDADA: 'warning',
  ABERTA: 'success',
  ENCERRADA: 'medium',
};

/** Espelha o UsuarioResponse do back-end. */
export interface UsuarioLogado {
  id: number;
  nome: string;
  login: string;
  perfil: Perfil;
}

// ------------------------------------------------------------------ eleitores

/** Espelha o EleitorResponse do back-end. */
export interface Eleitor {
  id: number;
  nome: string;
  login: string;
  tituloEleitor: string;
  cpf: string;
}

/** Espelha o EleitorRequest (POST /eleitores). */
export interface EleitorRequest {
  nome: string;
  login: string;
  senha: string;
  tituloEleitor: string;
  cpf: string;
}

/** Espelha o EleitorUpdateRequest (PUT /eleitores/{id}); a senha não muda por aqui. */
export type EleitorUpdateRequest = Omit<EleitorRequest, 'senha'>;

// ------------------------------------------------------------------ partidos

/** Espelha o PartidoResponse do back-end (somente leitura). */
export interface Partido {
  id: number;
  numero: number;
  sigla: string;
  nome: string;
}

// ------------------------------------------------------------------ candidatos

/** Espelha o CandidatoResponse do back-end. */
export interface Candidato {
  id: number;
  eleitorId: number;
  nome: string;
  partidoSigla: string;
  partidoNumero: number;
  cargo: Cargo;
  numero: number;
  eleicaoId: number;
}

/** Espelha o CandidatoRequest (POST /candidatos). */
export interface CandidatoRequest {
  eleitorId: number;
  eleicaoId: number;
  partidoId: number;
  cargo: Cargo;
  numero: number;
}

/** Espelha o CandidatoUpdateRequest (PUT /candidatos/{id}). */
export interface CandidatoUpdateRequest {
  partidoId: number;
  cargo: Cargo;
  numero: number;
}

// ------------------------------------------------------------------ eleições

/** Espelha o EleicaoResponse do back-end. */
export interface Eleicao {
  id: number;
  data: string;
  turno: number;
  horarioAbertura: string;
  horarioEncerramento: string;
  status: StatusEleicao;
  abertaEm: string | null;
  encerradaEm: string | null;
}

/** Espelha o EleicaoRequest (POST/PUT /eleicoes). */
export interface EleicaoRequest {
  data: string;
  turno: number;
  horarioAbertura: string;
  horarioEncerramento: string;
}

/** Espelha o SituacaoEleicaoResponse do back-end. */
export interface SituacaoEleicao {
  eleicaoId: number;
  status: StatusEleicao;
  abertaEm: string | null;
  encerradaEm: string | null;
  totalCandidatos: number;
  candidatosPorCargo: Partial<Record<Cargo, number>>;
}

// ------------------------------------------------------------------ votação

/** Espelha o CandidatoVotavelResponse do back-end (cédula). */
export interface CandidatoVotavel {
  id: number;
  numero: number;
  nome: string;
  partidoSigla: string;
  partidoNumero: number;
}

/** Espelha o VotoRequest do back-end. */
export interface VotoRequest {
  cargo: Cargo;
  candidatoId: number;
}

/** Espelha o ResumoVotoResponse (registro, nada foi gravado). */
export interface ResumoVoto {
  eleicaoId: number;
  cargo: Cargo;
  candidato: CandidatoVotavel;
}

/** Espelha o ComprovanteVotoResponse (confirmação, sem revelar o candidato). */
export interface ComprovanteVoto {
  eleicaoId: number;
  cargo: Cargo;
  confirmadoEm: string;
}

// ------------------------------------------------------------------ apuração

export type TipoApuracao = 'PARCIAL' | 'FINAL';

export type SituacaoCargo = 'VENCEDOR' | 'EMPATE' | 'SEM_VOTOS' | 'SEM_CANDIDATOS';

export const SITUACAO_CARGO_LABEL: Record<SituacaoCargo, string> = {
  VENCEDOR: 'Vencedor',
  EMPATE: 'Empate',
  SEM_VOTOS: 'Sem votos',
  SEM_CANDIDATOS: 'Sem candidatos',
};

/** Espelha o ResultadoCandidatoResponse do back-end. */
export interface ResultadoCandidato {
  candidatoId: number;
  numero: number;
  nome: string;
  partidoSigla: string;
  partidoNumero: number;
  votos: number;
  percentual: number;
  maisVotado: boolean;
}

/** Espelha o ResultadoCargoResponse do back-end. */
export interface ResultadoCargo {
  cargo: Cargo;
  totalVotos: number;
  situacao: SituacaoCargo;
  vencedor: ResultadoCandidato | null;
  empatados: ResultadoCandidato[];
  candidatos: ResultadoCandidato[];
}

/** Espelha o ApuracaoResponse do back-end. */
export interface Apuracao {
  eleicaoId: number;
  statusEleicao: StatusEleicao;
  tipo: TipoApuracao;
  apuradaEm: string;
  totalVotos: number;
  cargos: ResultadoCargo[];
}
