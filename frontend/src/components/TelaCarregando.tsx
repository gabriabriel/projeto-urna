import { IonContent, IonPage, IonSpinner } from '@ionic/react';

interface TelaCarregandoProps {
  mensagem?: string;
}

/** Página neutra exibida enquanto a sessão é restaurada. */
const TelaCarregando: React.FC<TelaCarregandoProps> = ({ mensagem = 'Carregando…' }) => (
  <IonPage>
    <IonContent className="ion-padding">
      <div className="tela-carregando">
        <IonSpinner name="crescent" />
        <p>{mensagem}</p>
      </div>
    </IonContent>
  </IonPage>
);

export default TelaCarregando;
