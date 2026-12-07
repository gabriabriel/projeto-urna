import {
  IonAlert,
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonIcon,
  IonNote,
  IonPage,
  IonSpinner,
} from '@ionic/react';
import { addOutline, barChartOutline, createOutline, lockOpenOutline, stopOutline, trashOutline } from 'ionicons/icons';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import AppToast from '../components/AppToast';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import StatusEleicaoBadge from '../components/StatusEleicaoBadge';
import { useCandidatos, useExcluirCandidato } from '../hooks/useCandidatos';
import {
  useAbrirEleicao,
  useEleicao,
  useEncerrarEleicao,
  useExcluirEleicao,
  useSituacaoEleicao,
} from '../hooks/useEleicoes';
import { useToast } from '../hooks/useToast';
import { formatarData, formatarDataHora, formatarHora, turnoLabel } from '../lib/formato';
import { apiErrorMessage } from '../services/api';
import { CARGOS, CARGO_LABEL, type Candidato } from '../types/dominio';

type AcaoEleicao = 'abrir' | 'encerrar' | 'excluir';

const TEXTOS: Record<AcaoEleicao, { titulo: string; botao: string; mensagem: string }> = {
  abrir: {
    titulo: 'Abrir votação',
    botao: 'Abrir',
    mensagem:
      'Abrir a votação agora? A eleição precisa ter pelo menos 2 candidatos e, depois de aberta, as candidaturas não podem mais ser alteradas.',
  },
  encerrar: {
    titulo: 'Encerrar votação',
    botao: 'Encerrar',
    mensagem: 'Encerrar a votação agora? Nenhum voto será aceito depois disso e o resultado final será gravado.',
  },
  excluir: {
    titulo: 'Excluir eleição',
    botao: 'Excluir',
    mensagem:
      'Excluir esta eleição? Só é possível excluir uma eleição agendada e sem candidatos. Esta ação não pode ser desfeita.',
  },
};

const EleicaoDetalhePage: React.FC = () => {
  const navigate = useNavigate();
  const { id: idParam } = useParams<{ id: string }>();
  const id = Number(idParam);

  const eleicao = useEleicao(id);
  const situacao = useSituacaoEleicao(id);
  const candidatos = useCandidatos({ eleicaoId: id });
  const abrir = useAbrirEleicao();
  const encerrar = useEncerrarEleicao();
  const excluir = useExcluirEleicao();
  const excluirCandidato = useExcluirCandidato();
  const { toast, mostrar, fechar } = useToast();
  const [acao, setAcao] = useState<AcaoEleicao | null>(null);
  const [candidatoParaExcluir, setCandidatoParaExcluir] = useState<Candidato | null>(null);

  const carregando = eleicao.isLoading || situacao.isLoading || candidatos.isLoading;
  const erro = eleicao.error ?? situacao.error ?? candidatos.error;

  const executarAcao = async () => {
    if (!acao) {
      return;
    }

    try {
      if (acao === 'abrir') {
        await abrir.mutateAsync(id);
        mostrar('Votação aberta.');
      } else if (acao === 'encerrar') {
        await encerrar.mutateAsync(id);
        mostrar('Votação encerrada e resultado gravado.');
      } else {
        await excluir.mutateAsync(id);
        mostrar('Eleição excluída.');
        navigate('/eleicoes', { replace: true });
      }
    } catch (erroAcao) {
      mostrar(apiErrorMessage(erroAcao), 'danger');
    } finally {
      setAcao(null);
    }
  };

  const executarExclusaoCandidato = async () => {
    if (!candidatoParaExcluir) {
      return;
    }

    try {
      await excluirCandidato.mutateAsync(candidatoParaExcluir.id);
      mostrar('Candidatura excluída.');
    } catch (erroExclusao) {
      mostrar(apiErrorMessage(erroExclusao), 'danger');
    } finally {
      setCandidatoParaExcluir(null);
    }
  };

  if (carregando) {
    return (
      <IonPage>
        <AppHeader titulo="Eleição" defaultHref="/eleicoes" />
        <IonContent className="ion-padding">
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando eleição…</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (erro || !eleicao.data) {
    return (
      <IonPage>
        <AppHeader titulo="Eleição" defaultHref="/eleicoes" />
        <IonContent className="ion-padding">
          <EstadoErro
            mensagem={apiErrorMessage(erro ?? new Error('Eleição não encontrada.'))}
            aoTentarNovamente={() => {
              void eleicao.refetch();
              void situacao.refetch();
              void candidatos.refetch();
            }}
          />
        </IonContent>
      </IonPage>
    );
  }

  const dados = eleicao.data;
  const agendada = dados.status === 'AGENDADA';
  const aberta = dados.status === 'ABERTA';
  const encerrada = dados.status === 'ENCERRADA';
  const listaCandidatos = candidatos.data ?? [];

  return (
    <IonPage>
      <AppHeader titulo="Eleição" defaultHref="/eleicoes" />

      <IonContent className="ion-padding pagina-conteudo">
        <div className="pagina-topo">
          <div>
            <h1>
              {formatarData(dados.data)} — {turnoLabel(dados.turno)}
            </h1>
            <p>
              Das {formatarHora(dados.horarioAbertura)} às {formatarHora(dados.horarioEncerramento)}
            </p>
          </div>
          <StatusEleicaoBadge status={dados.status} />
        </div>

        <IonCard className="cartao-registro">
          <IonCardContent>
            <div className="registro-meta">
              <span>Candidatos: {situacao.data?.totalCandidatos ?? listaCandidatos.length}</span>
              {dados.abertaEm && <span>Aberta em: {formatarDataHora(dados.abertaEm)}</span>}
              {dados.encerradaEm && <span>Encerrada em: {formatarDataHora(dados.encerradaEm)}</span>}
            </div>

            {situacao.data && (
              <div className="registro-meta">
                {CARGOS.filter((cargo) => (situacao.data?.candidatosPorCargo[cargo] ?? 0) > 0).map((cargo) => (
                  <span key={cargo}>
                    {CARGO_LABEL[cargo]}: {situacao.data?.candidatosPorCargo[cargo]}
                  </span>
                ))}
              </div>
            )}

            <div className="registro-acoes">
              {agendada && (
                <>
                  <IonButton size="small" fill="outline" onClick={() => navigate(`/eleicoes/${id}/editar`)}>
                    <IonIcon slot="start" icon={createOutline} aria-hidden="true" />
                    Editar
                  </IonButton>
                  <IonButton size="small" onClick={() => setAcao('abrir')}>
                    <IonIcon slot="start" icon={lockOpenOutline} aria-hidden="true" />
                    Abrir votação
                  </IonButton>
                  <IonButton size="small" fill="clear" color="danger" onClick={() => setAcao('excluir')}>
                    <IonIcon slot="start" icon={trashOutline} aria-hidden="true" />
                    Excluir
                  </IonButton>
                </>
              )}

              {aberta && (
                <IonButton size="small" color="danger" onClick={() => setAcao('encerrar')}>
                  <IonIcon slot="start" icon={stopOutline} aria-hidden="true" />
                  Encerrar votação
                </IonButton>
              )}

              {encerrada && (
                <IonButton size="small" onClick={() => navigate(`/apuracao/${id}`)}>
                  <IonIcon slot="start" icon={barChartOutline} aria-hidden="true" />
                  Ver resultado
                </IonButton>
              )}

              {agendada && (
                <IonButton size="small" fill="outline" onClick={() => navigate(`/candidatos/novo?eleicaoId=${id}`)}>
                  <IonIcon slot="start" icon={addOutline} aria-hidden="true" />
                  Adicionar candidato
                </IonButton>
              )}
            </div>
          </IonCardContent>
        </IonCard>

        {agendada && (
          <IonNote>
            <p>As candidaturas só podem ser alteradas enquanto a eleição está agendada.</p>
          </IonNote>
        )}

        <h2 className="inicio-secao">Candidaturas</h2>

        {listaCandidatos.length === 0 && (
          <EstadoVazio
            titulo="Nenhuma candidatura"
            descricao={
              agendada
                ? 'Cadastre pelo menos 2 candidatos para poder abrir a votação.'
                : 'Esta eleição não possui candidaturas cadastradas.'
            }
            acao={
              agendada
                ? { texto: 'Adicionar candidato', onClick: () => navigate(`/candidatos/novo?eleicaoId=${id}`) }
                : undefined
            }
          />
        )}

        {CARGOS.map((cargo) => {
          const doCargo = listaCandidatos.filter((candidato) => candidato.cargo === cargo);
          if (doCargo.length === 0) {
            return null;
          }

          return (
            <section key={cargo}>
              <h3 className="inicio-secao">{CARGO_LABEL[cargo]}</h3>
              <div className="lista-cartoes">
                {doCargo.map((candidato) => (
                  <IonCard key={candidato.id} className="cartao-registro">
                    <IonCardContent>
                      <div className="registro-topo">
                        <div>
                          <h2 className="registro-titulo">
                            {candidato.numero} — {candidato.nome}
                          </h2>
                          <p className="registro-subtitulo">
                            {candidato.partidoSigla} ({candidato.partidoNumero})
                          </p>
                        </div>
                        <IonBadge color="tertiary">{CARGO_LABEL[candidato.cargo]}</IonBadge>
                      </div>

                      {agendada && (
                        <div className="registro-acoes">
                          <IonButton
                            size="small"
                            fill="outline"
                            onClick={() => navigate(`/candidatos/${candidato.id}/editar`)}
                          >
                            <IonIcon slot="start" icon={createOutline} aria-hidden="true" />
                            Editar
                          </IonButton>
                          <IonButton
                            size="small"
                            fill="clear"
                            color="danger"
                            onClick={() => setCandidatoParaExcluir(candidato)}
                          >
                            <IonIcon slot="start" icon={trashOutline} aria-hidden="true" />
                            Excluir
                          </IonButton>
                        </div>
                      )}
                    </IonCardContent>
                  </IonCard>
                ))}
              </div>
            </section>
          );
        })}

        <IonAlert
          isOpen={acao !== null}
          header={acao ? TEXTOS[acao].titulo : ''}
          message={acao ? TEXTOS[acao].mensagem : ''}
          buttons={[
            { text: 'Cancelar', role: 'cancel', handler: () => setAcao(null) },
            {
              text: acao ? TEXTOS[acao].botao : 'Confirmar',
              role: acao === 'excluir' ? 'destructive' : 'confirm',
              handler: () => void executarAcao(),
            },
          ]}
          onDidDismiss={() => setAcao(null)}
        />

        <IonAlert
          isOpen={candidatoParaExcluir !== null}
          header="Excluir candidatura"
          message={
            candidatoParaExcluir
              ? `Excluir a candidatura de ${candidatoParaExcluir.nome}?`
              : 'Deseja excluir esta candidatura?'
          }
          buttons={[
            { text: 'Cancelar', role: 'cancel', handler: () => setCandidatoParaExcluir(null) },
            { text: 'Excluir', role: 'destructive', handler: () => void executarExclusaoCandidato() },
          ]}
          onDidDismiss={() => setCandidatoParaExcluir(null)}
        />
      </IonContent>

      <AppFooter />
      <AppToast toast={toast} onFechar={fechar} />
    </IonPage>
  );
};

export default EleicaoDetalhePage;
