import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Navigate, Route } from 'react-router-dom';

import RotaProtegida from './components/RotaProtegida';
import SessaoProvider from './components/SessaoProvider';
import TelaCarregando from './components/TelaCarregando';
import { useAuth } from './hooks/useAuth';
import { useTelaAtiva } from './hooks/useTelaAtiva';
import ApuracaoDetalhePage from './pages/ApuracaoDetalhePage';
import ApuracaoPage from './pages/ApuracaoPage';
import CandidatoFormPage from './pages/CandidatoFormPage';
import CandidatosPage from './pages/CandidatosPage';
import EleicaoDetalhePage from './pages/EleicaoDetalhePage';
import EleicaoFormPage from './pages/EleicaoFormPage';
import EleicoesPage from './pages/EleicoesPage';
import EleitorFormPage from './pages/EleitorFormPage';
import EleitoresPage from './pages/EleitoresPage';
import InicioPage from './pages/InicioPage';
import IntegrantesPage from './pages/IntegrantesPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import PartidosPage from './pages/PartidosPage';
import VotacaoPage from './pages/VotacaoPage';
import VotarPage from './pages/VotarPage';
import VotoConfirmadoPage from './pages/VotoConfirmadoPage';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * Para seguir o tema do sistema operacional.
 */
import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';
import './theme/paginas.css';

setupIonicReact();

/** Redireciona "/" conforme o estado da sessão. */
const RedirecionarRaiz: React.FC = () => {
  const { status } = useAuth();
  const telaAtiva = useTelaAtiva();

  // Escondida na pilha do Ionic: não renderiza nem redireciona (veja useTelaAtiva).
  if (!telaAtiva) {
    return null;
  }

  if (status === 'inicializando') {
    return <TelaCarregando mensagem="Restaurando sessão…" />;
  }

  return <Navigate to={status === 'autenticado' ? '/inicio' : '/login'} replace />;
};

const App: React.FC = () => (
  <IonApp>
    <SessaoProvider>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/integrantes" element={<IntegrantesPage />} />

          <Route
            path="/inicio"
            element={
              <RotaProtegida>
                <InicioPage />
              </RotaProtegida>
            }
          />

          {/* Chefe da Seção */}
          <Route
            path="/eleitores"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <EleitoresPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/eleitores/novo"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <EleitorFormPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/eleitores/:id/editar"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <EleitorFormPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/candidatos"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <CandidatosPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/candidatos/novo"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <CandidatoFormPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/candidatos/:id/editar"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <CandidatoFormPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/eleicoes"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <EleicoesPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/eleicoes/nova"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <EleicaoFormPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/eleicoes/:id/editar"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <EleicaoFormPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/eleicoes/:id"
            element={
              <RotaProtegida perfis={['CHEFE_SECAO']}>
                <EleicaoDetalhePage />
              </RotaProtegida>
            }
          />

          {/* Eleitor (o candidato também é ELEITOR) */}
          <Route
            path="/votar"
            element={
              <RotaProtegida perfis={['ELEITOR']}>
                <VotarPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/votacao/:eleicaoId/confirmado"
            element={
              <RotaProtegida perfis={['ELEITOR']}>
                <VotoConfirmadoPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/votacao/:eleicaoId"
            element={
              <RotaProtegida perfis={['ELEITOR']}>
                <VotacaoPage />
              </RotaProtegida>
            }
          />

          {/* Compartilhadas */}
          <Route
            path="/partidos"
            element={
              <RotaProtegida>
                <PartidosPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/apuracao"
            element={
              <RotaProtegida>
                <ApuracaoPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/apuracao/:id"
            element={
              <RotaProtegida>
                <ApuracaoDetalhePage />
              </RotaProtegida>
            }
          />

          <Route path="/" element={<RedirecionarRaiz />} />
          <Route path="*" element={<NotFoundPage />} />
        </IonRouterOutlet>
      </IonReactRouter>
    </SessaoProvider>
  </IonApp>
);

export default App;
