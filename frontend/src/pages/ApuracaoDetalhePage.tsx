import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonIcon,
  IonPage,
  IonSpinner,
  IonText,
} from '@ionic/react';
import { arrowBackOutline, barChartOutline, refreshOutline, trophyOutline, warningOutline } from 'ionicons/icons';
import { useNavigate, useParams } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import StatusEleicaoBadge from '../components/StatusEleicaoBadge';
import { useApuracaoParcial, useApuracaoResultado } from '../hooks/useApuracao';
import { useAuth } from '../hooks/useAuth';
import { useEleicao } from '../hooks/useEleicoes';
import {
  formatarData,
  formatarDataHora,
  formatarNumero,
  formatarPercentual,
  formatarVotos,
  turnoLabel,
} from '../lib/formato';
import { apiErrorMessage } from '../services/api';
import { CARGO_LABEL, SITUACAO_CARGO_LABEL, type SituacaoCargo } from '../types/dominio';

const COR_SITUACAO: Record<SituacaoCargo, string> = {
  VENCEDOR: 'success',
  EMPATE: 'warning',
  SEM_VOTOS: 'medium',
  SEM_CANDIDATOS: 'medium',
};

const ApuracaoDetalhePage: React.FC = () => {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { id: idParam } = useParams<{ id: string }>();
  const eleicaoId = Number(idParam);

  const eleicao = useEleicao(eleicaoId);
  const status = eleicao.data?.status;

  const parcial = useApuracaoParcial(eleicaoId, status === 'ABERTA');
  const resultado = useApuracaoResultado(eleicaoId, status === 'ENCERRADA');

  const consulta = status === 'ENCERRADA' ? resultado : parcial;
  const apuracao = consulta.data;

  if (eleicao.isLoading) {
    return (
      <IonPage>
        <AppHeader titulo="Apuração" defaultHref="/apuracao" />
        <IonContent className="ion-padding">
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando apuração…</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (eleicao.isError || !eleicao.data) {
    return (
      <IonPage>
        <AppHeader titulo="Apuração" defaultHref="/apuracao" />
        <IonContent className="ion-padding">
          <EstadoErro mensagem={apiErrorMessage(eleicao.error)} aoTentarNovamente={() => void eleicao.refetch()} />
        </IonContent>
      </IonPage>
    );
  }

  const dadosEleicao = eleicao.data;

  return (
    <IonPage>
      <AppHeader titulo="Apuração" defaultHref="/apuracao" />

      <IonContent className="ion-padding pagina-conteudo">
        <div className="pagina-topo">
          <div>
            <h1>
              {formatarData(dadosEleicao.data)} — {turnoLabel(dadosEleicao.turno)}
            </h1>
            <p>
              {dadosEleicao.status === 'ENCERRADA'
                ? 'Resultado final gravado no encerramento.'
                : 'Acompanhamento parcial, atualizado automaticamente.'}
            </p>
          </div>
          <StatusEleicaoBadge status={dadosEleicao.status} />
        </div>

        {dadosEleicao.status === 'AGENDADA' && (
          <EstadoVazio
            titulo="A apuração ainda não começou"
            descricao="Acompanhe os votos quando o Chefe da Seção abrir a votação."
            acao={{ texto: 'Voltar', onClick: () => navigate('/apuracao') }}
          />
        )}

        {(dadosEleicao.status === 'ABERTA' || dadosEleicao.status === 'ENCERRADA') && consulta.isError && (
          <EstadoErro mensagem={apiErrorMessage(consulta.error)} aoTentarNovamente={() => void consulta.refetch()} />
        )}

        {consulta.isLoading && (
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Calculando apuração…</p>
          </div>
        )}

        {apuracao && (
          <>
            <div className="apuracao-resumo">
              <IonCard>
                <IonCardContent>
                  <div className="valor">{formatarNumero(apuracao.totalVotos)}</div>
                  <p>Total de votos</p>
                </IonCardContent>
              </IonCard>
              <IonCard>
                <IonCardContent>
                  <div className="valor">{apuracao.cargos.length}</div>
                  <p>{apuracao.cargos.length === 1 ? 'Cargo apurado' : 'Cargos apurados'}</p>
                </IonCardContent>
              </IonCard>
              <IonCard>
                <IonCardContent>
                  <div className="valor">{apuracao.tipo === 'FINAL' ? 'Final' : 'Parcial'}</div>
                  <p>{apuracao.tipo === 'FINAL' ? 'Resultado gravado' : 'Ao vivo'}</p>
                </IonCardContent>
              </IonCard>
            </div>

            <div className="apuracao-atualizado">
              <IonIcon icon={refreshOutline} aria-hidden="true" />
              <span>
                {apuracao.tipo === 'FINAL'
                  ? `Apurado em ${formatarDataHora(apuracao.apuradaEm)}`
                  : 'Atualiza automaticamente a cada 10 segundos'}
              </span>
            </div>

            {usuario?.perfil === 'ELEITOR' && (
              <IonText color="medium">
                <p>Se você é candidato nesta eleição, a apuração mostra apenas o cargo da sua candidatura.</p>
              </IonText>
            )}

            {apuracao.cargos.length === 0 && (
              <EstadoVazio
                titulo="Nenhum voto registrado ainda"
                descricao="Assim que os primeiros votos forem confirmados, eles aparecem aqui."
              />
            )}

            {apuracao.cargos.map((cargo) => (
              <IonCard key={cargo.cargo} className="cartao-registro apuracao-cargo">
                <IonCardContent>
                  <div className="apuracao-cargo-topo">
                    <h2>{CARGO_LABEL[cargo.cargo]}</h2>
                    <div>
                      <IonBadge color={COR_SITUACAO[cargo.situacao]}>{SITUACAO_CARGO_LABEL[cargo.situacao]}</IonBadge>{' '}
                      <span className="registro-subtitulo">{formatarVotos(cargo.totalVotos)}</span>
                    </div>
                  </div>

                  {cargo.situacao === 'VENCEDOR' && cargo.vencedor && (
                    <div className="apuracao-destaque">
                      <IonIcon icon={trophyOutline} aria-hidden="true" />
                      <span>
                        <strong>{cargo.vencedor.nome}</strong> ({cargo.vencedor.partidoSigla}) —{' '}
                        {formatarVotos(cargo.vencedor.votos)}
                      </span>
                    </div>
                  )}

                  {cargo.situacao === 'EMPATE' && (
                    <div className="apuracao-destaque empate">
                      <IonIcon icon={warningOutline} aria-hidden="true" />
                      <span>
                        Empate entre{' '}
                        {cargo.empatados.map((candidato) => `${candidato.nome} (${candidato.partidoSigla})`).join(', ')}
                        .
                      </span>
                    </div>
                  )}

                  {cargo.situacao === 'SEM_VOTOS' && (
                    <p className="apuracao-vazio">Nenhum voto registrado para este cargo ainda.</p>
                  )}

                  {cargo.situacao === 'SEM_CANDIDATOS' && (
                    <p className="apuracao-vazio">Não há candidatos para este cargo.</p>
                  )}

                  {cargo.candidatos.map((candidato) => (
                    <div key={candidato.candidatoId} className="apuracao-candidato">
                      <div className="apuracao-candidato-topo">
                        <span className="apuracao-candidato-nome">
                          {candidato.numero} — {candidato.nome} <small>({candidato.partidoSigla})</small>
                        </span>
                        <span className="apuracao-candidato-votos">
                          {formatarVotos(candidato.votos)} · {formatarPercentual(candidato.percentual)}
                        </span>
                      </div>
                      <div className="apuracao-barra">
                        <div
                          className={`apuracao-barra-preenchida ${candidato.maisVotado ? 'vencedor' : ''}`}
                          style={{ width: `${Math.min(100, Number(candidato.percentual))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </IonCardContent>
              </IonCard>
            ))}

            <div className="form-acoes">
              <IonButton fill="outline" onClick={() => navigate('/apuracao')}>
                <IonIcon slot="start" icon={arrowBackOutline} aria-hidden="true" />
                Voltar
              </IonButton>
              {usuario?.perfil === 'CHEFE_SECAO' && (
                <IonButton fill="clear" onClick={() => navigate(`/eleicoes/${eleicaoId}`)}>
                  <IonIcon slot="start" icon={barChartOutline} aria-hidden="true" />
                  Ver eleição
                </IonButton>
              )}
            </div>
          </>
        )}
      </IonContent>

      <AppFooter />
    </IonPage>
  );
};

export default ApuracaoDetalhePage;
