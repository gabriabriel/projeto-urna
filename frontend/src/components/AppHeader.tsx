import { IonBackButton, IonButtons, IonHeader, IonTitle, IonToolbar } from '@ionic/react';

interface AppHeaderProps {
  titulo: string;
  /** Mostra o botão voltar (padrão: true). */
  comVoltar?: boolean;
  /** Href padrão do botão voltar. */
  defaultHref?: string;
  /** Botões/ícones exibidos à direita. */
  fim?: React.ReactNode;
}

/** Cabeçalho padrão do app. */
const AppHeader: React.FC<AppHeaderProps> = ({ titulo, comVoltar = true, defaultHref, fim }) => (
  <IonHeader>
    <IonToolbar color="primary">
      {comVoltar && (
        <IonButtons slot="start">
          <IonBackButton defaultHref={defaultHref} text="" />
        </IonButtons>
      )}
      <IonTitle>{titulo}</IonTitle>
      {fim && <IonButtons slot="end">{fim}</IonButtons>}
    </IonToolbar>
  </IonHeader>
);

export default AppHeader;
