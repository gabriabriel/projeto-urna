import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Navigate, Route } from 'react-router-dom';

import RotaProtegida from './components/RotaProtegida';
import SessaoProvider from './components/SessaoProvider';
import TelaCarregando from './components/TelaCarregando';
import { useAuth } from './hooks/useAuth';
import InicioPage from './pages/InicioPage';
import IntegrantesPage from './pages/IntegrantesPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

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

setupIonicReact();

/** Redireciona "/" conforme o estado da sessão. */
const RedirecionarRaiz: React.FC = () => {
  const { status } = useAuth();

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
          <Route path="/" element={<RedirecionarRaiz />} />
          <Route path="*" element={<NotFoundPage />} />
        </IonRouterOutlet>
      </IonReactRouter>
    </SessaoProvider>
  </IonApp>
);

export default App;
