import { IonButton, IonIcon } from '@ionic/react';
import { alertCircleOutline } from 'ionicons/icons';

interface EstadoErroProps {
  mensagem: string;
  aoTentarNovamente?: () => void;
}

/** Erro de API com ação de tentar novamente. */
const EstadoErro: React.FC<EstadoErroProps> = ({ mensagem, aoTentarNovamente }) => (
  <div className="estado-erro" role="alert">
    <IonIcon icon={alertCircleOutline} aria-hidden="true" />
    <h2>Não foi possível carregar</h2>
    <p>{mensagem}</p>
    {aoTentarNovamente && (
      <IonButton size="small" fill="outline" onClick={aoTentarNovamente}>
        Tentar novamente
      </IonButton>
    )}
  </div>
);

export default EstadoErro;
