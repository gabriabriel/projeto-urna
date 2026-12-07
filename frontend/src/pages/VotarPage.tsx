import { IonButton, IonCard, IonCardContent, IonContent, IonIcon, IonPage, IonSpinner } from '@ionic/react';
import { barChartOutline, checkmarkDoneCircleOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import { useEleicoes } from '../hooks/useEleicoes';
import { formatarData, formatarHora, turnoLabel } from '../lib/formato';
import { apiErrorMessage } from '../services/api';

const VotarPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: eleicoes, isLoading, isError, error, refetch } = useEleicoes('ABERTA');

  return (
    <IonPage>
      <AppHeader titulo="Votar" defaultHref="/inicio" />

      <IonContent className="ion-padding pagina-conteudo">
        <div className="pagina-topo">
          <div>
            <h1>Votação aberta</h1>
            <p>Escolha a eleição e vote em cada cargo, um de cada vez.</p>
          </div>
        </div>

        {isLoading && (
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Procurando votações abertas…</p>
          </div>
        )}

        {isError && <EstadoErro mensagem={apiErrorMessage(error)} aoTentarNovamente={() => void refetch()} />}

        {!isLoading && !isError && (eleicoes ?? []).length === 0 && (
          <EstadoVazio
            titulo="Nenhuma votação aberta"
            descricao="Aguarde o Chefe da Seção abrir a votação. Você pode acompanhar a apuração enquanto isso."
            acao={{ texto: 'Ver apuração', onClick: () => navigate('/apuracao') }}
          />
        )}

        <div className="lista-cartoes">
          {(eleicoes ?? []).map((eleicao) => (
            <IonCard key={eleicao.id} className="cartao-registro">
              <IonCardContent>
                <div className="registro-topo">
                  <div>
                    <h2 className="registro-titulo">
                      {formatarData(eleicao.data)} — {turnoLabel(eleicao.turno)}
                    </h2>
                    <p className="registro-subtitulo">
                      Das {formatarHora(eleicao.horarioAbertura)} às {formatarHora(eleicao.horarioEncerramento)}
                    </p>
                  </div>
                </div>

                <div className="registro-acoes">
                  <IonButton onClick={() => navigate(`/votacao/${eleicao.id}`)}>
                    <IonIcon slot="start" icon={checkmarkDoneCircleOutline} aria-hidden="true" />
                    Votar
                  </IonButton>
                  <IonButton fill="outline" onClick={() => navigate(`/apuracao/${eleicao.id}`)}>
                    <IonIcon slot="start" icon={barChartOutline} aria-hidden="true" />
                    Acompanhar
                  </IonButton>
                </div>
              </IonCardContent>
            </IonCard>
          ))}
        </div>
      </IonContent>

      <AppFooter />
    </IonPage>
  );
};

export default VotarPage;
