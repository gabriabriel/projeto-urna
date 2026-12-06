import type { CredenciaisLogin } from '../services/authService';
import { useAuthStore, type StatusSessao } from '../stores/authStore';
import type { Perfil, UsuarioLogado } from '../types/dominio';

export interface AuthContexto {
  status: StatusSessao;
  usuario: UsuarioLogado | null;
  entrar: (credenciais: CredenciaisLogin) => Promise<UsuarioLogado>;
  sair: () => Promise<void>;
  autenticado: boolean;
  ehChefe: boolean;
  temPerfil: (perfil: Perfil) => boolean;
}

/** Açúcar sintático em cima do authStore para uso nas telas. */
export function useAuth(): AuthContexto {
  const status = useAuthStore((state) => state.status);
  const usuario = useAuthStore((state) => state.usuario);
  const entrar = useAuthStore((state) => state.entrar);
  const sair = useAuthStore((state) => state.sair);

  return {
    status,
    usuario,
    entrar,
    sair,
    autenticado: status === 'autenticado',
    ehChefe: usuario?.perfil === 'CHEFE_SECAO',
    temPerfil: (perfil) => usuario?.perfil === perfil,
  };
}
