import { IonButton, IonCard, IonCardContent, IonContent, IonIcon, IonPage, IonSpinner } from '@ionic/react';
import { barChartOutline, checkmarkDoneCircleOutline, homeOutline } from 'ionicons/icons';
import { useNavigate, useParams } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../hooks/useAuth';
import { useEleicao } from '../hooks/useEleicoes';
import { formatarData, formatarDataHora, turnoLabel } from '../lib/formato';
import { lerComprovantes } from '../lib/votacaoLocal';
import { CARGO_LABEL } from '../types/dominio';

const VotoConfirmadoPage: React.FC = () => {
  const navigate = useNavigate();
  const { eleicaoId: eleicaoIdParam } = useParams<{ eleicaoId: string }>();
  const eleicaoId = Number(eleicaoIdParam);
  const eleicao = useEleicao(eleicaoId);
  const { usuario } = useAuth();
  // Comprovantes são por eleitor: no mesmo aparelho cada um vê apenas os seus.
  const comprovantes = lerComprovantes(eleicaoId, usuario?.id ?? 0);

  return (
    <IonPage>
      <AppHeader titulo="Votação concluída" defaultHref="/inicio" />

      <IonContent className="ion-padding pagina-conteudo">
        <div className="votacao-revisao">
          <IonIcon
            icon={checkmarkDoneCircleOutline}
            color="success"
            style={{ fontSize: '4.5rem' }}
            aria-hidden="true"
          />
          <h1>Votos registrados</h1>
          <p>Obrigado por participar da simulação de eleição eletrônica.</p>

          {eleicao.isLoading ? (
            <IonSpinner name="crescent" />
          ) : (
            eleicao.data && (
              <p className="registro-subtitulo">
                {formatarData(eleicao.data.data)} — {turnoLabel(eleicao.data.turno)}
              </p>
            )
          )}
        </div>

        <IonCard className="cartao-registro">
          <IonCardContent>
            <h2 className="registro-titulo">Comprovantes</h2>
            {comprovantes.length === 0 && (
              <p className="registro-subtitulo">
                Seu voto foi registrado. Os comprovantes ficam disponíveis apenas neste dispositivo.
              </p>
            )}
            {comprovantes.map((comprovante) => (
              <div key={comprovante.cargo} className="registro-meta">
                <span>
                  <strong>{CARGO_LABEL[comprovante.cargo]}</strong> — {formatarDataHora(comprovante.confirmadoEm)}
                </span>
              </div>
            ))}
          </IonCardContent>
        </IonCard>

        <div className="votacao-acoes">
          <IonButton fill="outline" onClick={() => navigate('/inicio')}>
            <IonIcon slot="start" icon={homeOutline} aria-hidden="true" />
            Início
          </IonButton>
          <IonButton onClick={() => navigate(`/apuracao/${eleicaoId}`)}>
            <IonIcon slot="start" icon={barChartOutline} aria-hidden="true" />
            Ver apuração
          </IonButton>
        </div>
      </IonContent>

      <AppFooter />
    </IonPage>
  );
};

export default VotoConfirmadoPage;
