import { Navigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { useTelaAtiva } from '../hooks/useTelaAtiva';

import TelaCarregando from './TelaCarregando';

interface RotaProtegidaProps {
  children: React.ReactNode;
  /** Se informado, só estes perfis podem acessar a rota. */
  perfis?: ('CHEFE_SECAO' | 'ELEITOR')[];
}

/**
 * Guarda de rota: exige sessão autenticada (e, opcionalmente, um perfil).
 * Enquanto a sessão é restaurada, mostra o carregamento em vez de redirecionar.
 */
const RotaProtegida: React.FC<RotaProtegidaProps> = ({ children, perfis }) => {
  const { status, usuario } = useAuth();
  const telaAtiva = useTelaAtiva();

  if (status === 'inicializando') {
    return <TelaCarregando mensagem="Restaurando sessão…" />;
  }

  const semAcesso = status !== 'autenticado' || !usuario || (perfis && !perfis.includes(usuario.perfil));

  if (semAcesso) {
    // Escondida na pilha do Ionic: não redireciona, senão sequestra a navegação atual.
    if (!telaAtiva) {
      return null;
    }
    return <Navigate to={status !== 'autenticado' || !usuario ? '/login' : '/inicio'} replace />;
  }

  return <>{children}</>;
};

export default RotaProtegida;
