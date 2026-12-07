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
  flagOutline,
  logOutOutline,
  megaphoneOutline,
  peopleCircleOutline,
  peopleOutline,
  personCircleOutline,
} from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../hooks/useAuth';
import { PERFIL_LABEL } from '../types/dominio';
import './InicioPage.css';

interface Atalho {
  icone: string;
  titulo: string;
  descricao: string;
  rota: string;
}

const ATALHOS_CHEFE: Atalho[] = [
  {
    icone: peopleOutline,
    titulo: 'Eleitores',
    descricao: 'Cadastro e manutenção de eleitores',
    rota: '/eleitores',
  },
  {
    icone: megaphoneOutline,
    titulo: 'Candidatos',
    descricao: 'Candidaturas por eleição, cargo e partido',
    rota: '/candidatos',
  },
  {
    icone: flagOutline,
    titulo: 'Partidos',
    descricao: 'Legendas registradas no TSE',
    rota: '/partidos',
  },
  {
    icone: createOutline,
    titulo: 'Eleições',
    descricao: 'Criar eleição, abrir e encerrar votação',
    rota: '/eleicoes',
  },
  {
    icone: barChartOutline,
    titulo: 'Apuração',
    descricao: 'Acompanhar votos em tempo real',
    rota: '/apuracao',
  },
];

const ATALHOS_ELEITOR: Atalho[] = [
  {
    icone: checkmarkDoneCircleOutline,
    titulo: 'Votar',
    descricao: 'Escolha seu candidato por cargo',
    rota: '/votar',
  },
  {
    icone: barChartOutline,
    titulo: 'Apuração',
    descricao: 'Acompanhe a evolução da votação',
    rota: '/apuracao',
  },
  {
    icone: flagOutline,
    titulo: 'Partidos',
    descricao: 'Consulte as legendas registradas',
    rota: '/partidos',
  },
];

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

  const atalhos = ehChefe ? ATALHOS_CHEFE : ATALHOS_ELEITOR;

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
            <IonItem key={atalho.titulo} button detail onClick={() => navigate(atalho.rota)}>
              <IonIcon slot="start" icon={atalho.icone} color="primary" aria-hidden="true" />
              <IonLabel>
                <h3>{atalho.titulo}</h3>
                <p>{atalho.descricao}</p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>

        <IonButton expand="block" fill="clear" onClick={() => navigate('/integrantes')} className="inicio-integrantes">
          <IonIcon slot="start" icon={peopleCircleOutline} aria-hidden="true" />
          Integrantes do grupo
        </IonButton>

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
