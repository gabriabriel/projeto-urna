import { Navigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';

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

  if (status === 'inicializando') {
    return <TelaCarregando mensagem="Restaurando sessão…" />;
  }

  if (status !== 'autenticado' || !usuario) {
    return <Navigate to="/login" replace />;
  }

  if (perfis && !perfis.includes(usuario.perfil)) {
    return <Navigate to="/inicio" replace />;
  }

  return <>{children}</>;
};

export default RotaProtegida;
