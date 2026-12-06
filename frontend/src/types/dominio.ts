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

/** Espelha o UsuarioResponse do back-end. */
export interface UsuarioLogado {
  id: number;
  nome: string;
  login: string;
  perfil: Perfil;
}
