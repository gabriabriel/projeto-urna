export interface Integrante {
  nome: string;
  papel: string;
  github?: string;
}

/**
 * Integrantes do grupo.
 *
 * Este é o único lugar que precisa ser editado para atualizar a tela
 * "Integrantes" (exigida pelo enunciado).
 */
export const INTEGRANTES: Integrante[] = [
  {
    nome: 'Breno Freitas',
    papel: 'Desenvolvimento full-stack',
    github: 'breno-freitas',
  },
  {
    nome: 'Gabriel Rocha',
    papel: 'Desenvolvimento full-stack',
    github: 'gabriabriel',
  },
  {
    nome: 'Guilherme Silva',
    papel: 'Desenvolvimento full-stack',
    github: 'guilherme-leal-ith',
  },
  {
    nome: 'Luis Felipe Coelho',
    papel: 'Desenvolvimento full-stack',
    github: 'Luisfpcoelho',
  },
];
