import { useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Indica se a tela que chama o hook é a que está visível agora.
 *
 * O IonRouterOutlet mantém as telas anteriores montadas (escondidas) na pilha
 * e continua re-renderizando essas telas a cada mudança de rota. Um
 * `<Navigate>` dentro de uma tela escondida dispara de novo a cada navegação
 * e "puxa" o usuário de volta. Por exemplo: a tela "/" (RedirecionarRaiz)
 * fica na pilha e, a cada toque em um botão, redireciona para "/inicio".
 *
 * Use este hook para só redirecionar quando a tela estiver ativa.
 */
export function useTelaAtiva(): boolean {
  const { pathname } = useLocation();
  // Caminho em que a tela foi montada; não muda enquanto ela existir.
  const [caminhoDaTela] = useState(pathname);
  return pathname === caminhoDaTela;
}
