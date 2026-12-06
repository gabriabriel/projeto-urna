import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
} from '@ionic/react';
import {
  barChartOutline,
  checkmarkDoneCircleOutline,
  createOutline,
  logOutOutline,
  megaphoneOutline,
  peopleOutline,
  personCircleOutline,
} from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../hooks/useAuth';
import { PERFIL_LABEL } from '../types/dominio';
import './InicioPage.css';

const InicioPage: React.FC = () => {
  const navigate = useNavigate();
  const { usuario, sair, ehChefe } = useAuth();

  if (!usuario) {
    return null;
  }

  const aoSair = async () => {
    await sair();
    navigate('/login', { replace: true });
  };

  const atalhos = ehChefe
    ? [
        { icone: peopleOutline, titulo: 'Eleitores', descricao: 'Cadastro e manutenção de eleitores' },
        { icone: megaphoneOutline, titulo: 'Candidatos', descricao: 'Cadastro de candidatos e partidos' },
        { icone: createOutline, titulo: 'Eleições', descricao: 'Criar eleição, abrir e encerrar votação' },
        { icone: barChartOutline, titulo: 'Apuração', descricao: 'Acompanhar votos em tempo real' },
      ]
    : [
        { icone: checkmarkDoneCircleOutline, titulo: 'Votar', descricao: 'Escolha seu candidato por cargo' },
        { icone: barChartOutline, titulo: 'Apuração', descricao: 'Acompanhe a evolução da votação' },
      ];

  return (
    <IonPage>
      <AppHeader titulo="Início" comVoltar={false} />

      <IonContent className="ion-padding">
        <IonCard className="inicio-cartao">
          <IonCardHeader>
            <IonCardSubtitle>Sessão iniciada</IonCardSubtitle>
            <IonCardTitle className="inicio-nome">
              <IonIcon icon={personCircleOutline} aria-hidden="true" /> {usuario.nome}
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <IonList lines="none">
              <IonItem>
                <IonLabel>Login</IonLabel>
                <IonBadge slot="end" color="medium">
                  {usuario.login}
                </IonBadge>
              </IonItem>
              <IonItem>
                <IonLabel>Perfil</IonLabel>
                <IonBadge slot="end" color="primary">
                  {PERFIL_LABEL[usuario.perfil]}
                </IonBadge>
              </IonItem>
            </IonList>
          </IonCardContent>
        </IonCard>

        <h2 className="inicio-secao">O que você pode fazer</h2>

        <IonList inset>
          {atalhos.map((atalho) => (
            <IonItem key={atalho.titulo} detail={false}>
              <IonIcon slot="start" icon={atalho.icone} color="primary" aria-hidden="true" />
              <IonLabel>
                <h3>{atalho.titulo}</h3>
                <p>{atalho.descricao}</p>
              </IonLabel>
              <IonBadge slot="end" color="warning">
                Em breve
              </IonBadge>
            </IonItem>
          ))}
        </IonList>

        <IonButton expand="block" fill="outline" color="danger" onClick={aoSair} className="inicio-sair">
          <IonIcon slot="start" icon={logOutOutline} aria-hidden="true" />
          Sair
        </IonButton>
      </IonContent>

      <AppFooter />
    </IonPage>
  );
};

export default InicioPage;
