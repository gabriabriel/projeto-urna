import { IonToast } from '@ionic/react';

import type { MensagemToast } from '../hooks/useToast';

interface AppToastProps {
  toast: MensagemToast | null;
  onFechar: () => void;
}

/** Toast padrão do app, posicionado acima do rodapé. */
const AppToast: React.FC<AppToastProps> = ({ toast, onFechar }) => (
  <IonToast
    isOpen={toast !== null}
    message={toast?.texto}
    color={toast?.cor}
    duration={3500}
    position="bottom"
    onDidDismiss={onFechar}
  />
);

export default AppToast;
