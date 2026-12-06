import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonIcon,
  IonPage,
} from '@ionic/react';
import { logoGithub, peopleCircleOutline } from 'ionicons/icons';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import { INTEGRANTES } from '../lib/integrantes';
import './IntegrantesPage.css';

const IntegrantesPage: React.FC = () => (
  <IonPage>
    <AppHeader titulo="Integrantes" defaultHref="/login" />

    <IonContent className="ion-padding">
      <div className="integrantes-topo">
        <IonIcon icon={peopleCircleOutline} aria-hidden="true" />
        <h1>Sistema de Simulação de Eleição Eletrônica</h1>
        <p>Trabalho de Front-end — Ionic React + Capacitor</p>
      </div>

      {INTEGRANTES.map((integrante) => (
        <IonCard key={integrante.nome} className="integrante-cartao">
          <IonCardHeader>
            <IonCardSubtitle>{integrante.papel}</IonCardSubtitle>
            <IonCardTitle>{integrante.nome}</IonCardTitle>
          </IonCardHeader>
          {integrante.github && (
            <IonCardContent>
              <a
                className="integrante-github"
                href={`https://github.com/${integrante.github}`}
                target="_blank"
                rel="noreferrer"
              >
                <IonIcon icon={logoGithub} aria-hidden="true" /> @{integrante.github}
              </a>
            </IonCardContent>
          )}
        </IonCard>
      ))}
    </IonContent>

    <AppFooter />
  </IonPage>
);

export default IntegrantesPage;
