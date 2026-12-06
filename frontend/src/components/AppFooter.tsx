import { IonFooter, IonToolbar } from '@ionic/react';

import { INTEGRANTES } from '../lib/integrantes';

/** Rodapé com os nomes dos integrantes do grupo. */
const AppFooter: React.FC = () => (
  <IonFooter>
    <IonToolbar>
      <div className="rodape-integrantes">{INTEGRANTES.map((integrante) => integrante.nome).join(' • ')}</div>
    </IonToolbar>
  </IonFooter>
);

export default AppFooter;
