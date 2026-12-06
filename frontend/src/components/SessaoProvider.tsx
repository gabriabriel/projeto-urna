import { useEffect, type ReactNode } from 'react';

import { onUnauthorized } from '../services/api';
import { useAuthStore } from '../stores/authStore';

/**
 * Inicializa a sessão:
 * 1. Restaura o usuário a partir do token salvo (GET /auth/me).
 * 2. Registra o logout automático quando a API responder 401.
 *
 * Deve ficar acima do IonReactRouter em App.tsx.
 */
const SessaoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const restaurarSessao = useAuthStore((state) => state.restaurarSessao);

  useEffect(() => {
    void restaurarSessao();

    onUnauthorized(() => {
      void useAuthStore.getState().sair();
    });

    return () => {
      onUnauthorized(null);
    };
  }, [restaurarSessao]);

  return <>{children}</>;
};

export default SessaoProvider;
