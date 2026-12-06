import { IonButton, IonContent, IonIcon, IonPage } from '@ionic/react';
import { alertCircleOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';

import AppHeader from '../components/AppHeader';
import './NotFoundPage.css';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <IonPage>
      <AppHeader titulo="Não encontrado" defaultHref="/inicio" />

      <IonContent className="ion-padding">
        <div className="nao-encontrado">
          <IonIcon icon={alertCircleOutline} aria-hidden="true" />
          <h1>404</h1>
          <h2>Página não encontrada</h2>
          <p>O endereço acessado não existe ou o recurso foi removido.</p>
          <IonButton onClick={() => navigate('/inicio', { replace: true })}>Voltar ao início</IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default NotFoundPage;
