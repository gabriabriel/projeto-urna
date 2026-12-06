export interface Integrante {
  nome: string;
  papel: string;
  github?: string;
}

/**
 * Integrantes do grupo.
 *
 * Este é o único lugar que precisa ser editado para atualizar a tela
 * "Integrantes" (exigida pelo enunciado) e o rodapé do app.
 */
export const INTEGRANTES: Integrante[] = [
  {
    nome: 'Breno Freitas',
    papel: 'Desenvolvimento full-stack',
    github: 'breno-freitas',
  },
];
