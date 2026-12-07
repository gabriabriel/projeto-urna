import { IonButton, IonCard, IonCardContent, IonContent, IonIcon, IonPage, IonSpinner } from '@ionic/react';
import { barChartOutline, trophyOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import StatusEleicaoBadge from '../components/StatusEleicaoBadge';
import { useEleicoes } from '../hooks/useEleicoes';
import { formatarData, formatarHora, turnoLabel } from '../lib/formato';
import { apiErrorMessage } from '../services/api';

const ApuracaoPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: eleicoes, isLoading, isError, error, refetch } = useEleicoes();

  const disponiveis = (eleicoes ?? []).filter(
    (eleicao) => eleicao.status === 'ABERTA' || eleicao.status === 'ENCERRADA',
  );

  return (
    <IonPage>
      <AppHeader titulo="Apuração" defaultHref="/inicio" />

      <IonContent className="ion-padding pagina-conteudo">
        <div className="pagina-topo">
          <div>
            <h1>Apuração</h1>
            <p>Acompanhe a votação em tempo real ou consulte o resultado final.</p>
          </div>
        </div>

        {isLoading && (
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando eleições…</p>
          </div>
        )}

        {isError && <EstadoErro mensagem={apiErrorMessage(error)} aoTentarNovamente={() => void refetch()} />}

        {!isLoading && !isError && disponiveis.length === 0 && (
          <EstadoVazio
            titulo="Nenhuma apuração disponível"
            descricao="A apuração aparece quando a votação é aberta ou encerrada."
          />
        )}

        <div className="lista-cartoes">
          {disponiveis.map((eleicao) => (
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
                  <StatusEleicaoBadge status={eleicao.status} />
                </div>

                <div className="registro-acoes">
                  <IonButton onClick={() => navigate(`/apuracao/${eleicao.id}`)}>
                    <IonIcon
                      slot="start"
                      icon={eleicao.status === 'ENCERRADA' ? trophyOutline : barChartOutline}
                      aria-hidden="true"
                    />
                    {eleicao.status === 'ENCERRADA' ? 'Resultado final' : 'Acompanhar votação'}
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

export default ApuracaoPage;
