import { IonButton, IonIcon } from '@ionic/react';
import { fileTrayOutline } from 'ionicons/icons';

interface EstadoVazioProps {
  titulo: string;
  descricao?: string;
  acao?: { texto: string; onClick: () => void };
}

/** Estado vazio reutilizável para listas e apurações sem dados. */
const EstadoVazio: React.FC<EstadoVazioProps> = ({ titulo, descricao, acao }) => (
  <div className="estado-vazio">
    <IonIcon icon={fileTrayOutline} aria-hidden="true" />
    <h2>{titulo}</h2>
    {descricao && <p>{descricao}</p>}
    {acao && (
      <IonButton onClick={acao.onClick} size="small">
        {acao.texto}
      </IonButton>
    )}
  </div>
);

export default EstadoVazio;
