import { IonAlert, IonButton, IonCard, IonCardContent, IonContent, IonIcon, IonPage, IonSpinner } from '@ionic/react';
import {
  addOutline,
  barChartOutline,
  createOutline,
  eyeOutline,
  lockOpenOutline,
  stopOutline,
  trashOutline,
} from 'ionicons/icons';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import AppToast from '../components/AppToast';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import StatusEleicaoBadge from '../components/StatusEleicaoBadge';
import { useAbrirEleicao, useEleicoes, useEncerrarEleicao, useExcluirEleicao } from '../hooks/useEleicoes';
import { useToast } from '../hooks/useToast';
import { formatarData, formatarDataHora, formatarHora, turnoLabel } from '../lib/formato';
import { apiErrorMessage } from '../services/api';
import type { Eleicao } from '../types/dominio';

type AcaoEleicao = 'abrir' | 'encerrar' | 'excluir';

interface Confirmacao {
  tipo: AcaoEleicao;
  eleicao: Eleicao;
}

const TEXTOS: Record<AcaoEleicao, { titulo: string; botao: string; mensagem: (eleicao: Eleicao) => string }> = {
  abrir: {
    titulo: 'Abrir votação',
    botao: 'Abrir',
    mensagem: (eleicao) =>
      `Abrir a votação de ${formatarData(eleicao.data)} (${turnoLabel(eleicao.turno)})? ` +
      'Depois de aberta, as candidaturas não podem mais ser alteradas.',
  },
  encerrar: {
    titulo: 'Encerrar votação',
    botao: 'Encerrar',
    mensagem: (eleicao) =>
      `Encerrar a votação de ${formatarData(eleicao.data)} (${turnoLabel(eleicao.turno)})? ` +
      'A partir daí nenhum voto será aceito e o resultado final será gravado.',
  },
  excluir: {
    titulo: 'Excluir eleição',
    botao: 'Excluir',
    mensagem: (eleicao) =>
      `Excluir a eleição de ${formatarData(eleicao.data)} (${turnoLabel(eleicao.turno)})? ` +
      'Só é possível excluir uma eleição agendada e sem candidatos.',
  },
};

const EleicoesPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: eleicoes, isLoading, isError, error, refetch } = useEleicoes();
  const abrir = useAbrirEleicao();
  const encerrar = useEncerrarEleicao();
  const excluir = useExcluirEleicao();
  const { toast, mostrar, fechar } = useToast();
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);

  const executar = async () => {
    if (!confirmacao) {
      return;
    }

    const { tipo, eleicao } = confirmacao;

    try {
      if (tipo === 'abrir') {
        await abrir.mutateAsync(eleicao.id);
        mostrar('Votação aberta.');
      } else if (tipo === 'encerrar') {
        await encerrar.mutateAsync(eleicao.id);
        mostrar('Votação encerrada e resultado gravado.');
      } else {
        await excluir.mutateAsync(eleicao.id);
        mostrar('Eleição excluída.');
      }
    } catch (erro) {
      mostrar(apiErrorMessage(erro), 'danger');
    } finally {
      setConfirmacao(null);
    }
  };

  return (
    <IonPage>
      <AppHeader titulo="Eleições" defaultHref="/inicio" />

      <IonContent className="ion-padding pagina-conteudo">
        <div className="pagina-topo">
          <div>
            <h1>Eleições</h1>
            <p>Crie a eleição, cadastre candidatos, abra e encerre a votação.</p>
          </div>
          <div className="pagina-acoes">
            <IonButton onClick={() => navigate('/eleicoes/nova')}>
              <IonIcon slot="start" icon={addOutline} aria-hidden="true" />
              Nova eleição
            </IonButton>
          </div>
        </div>

        {isLoading && (
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando eleições…</p>
          </div>
        )}

        {isError && <EstadoErro mensagem={apiErrorMessage(error)} aoTentarNovamente={() => void refetch()} />}

        {!isLoading && !isError && (eleicoes ?? []).length === 0 && (
          <EstadoVazio
            titulo="Nenhuma eleição cadastrada"
            descricao="Crie a primeira eleição para começar o processo."
            acao={{ texto: 'Criar eleição', onClick: () => navigate('/eleicoes/nova') }}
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
                  <StatusEleicaoBadge status={eleicao.status} />
                </div>

                <div className="registro-meta">
                  {eleicao.abertaEm && <span>Aberta em: {formatarDataHora(eleicao.abertaEm)}</span>}
                  {eleicao.encerradaEm && <span>Encerrada em: {formatarDataHora(eleicao.encerradaEm)}</span>}
                </div>

                <div className="registro-acoes">
                  <IonButton size="small" fill="outline" onClick={() => navigate(`/eleicoes/${eleicao.id}`)}>
                    <IonIcon slot="start" icon={eyeOutline} aria-hidden="true" />
                    Detalhes
                  </IonButton>

                  {eleicao.status === 'AGENDADA' && (
                    <>
                      <IonButton size="small" fill="outline" onClick={() => navigate(`/eleicoes/${eleicao.id}/editar`)}>
                        <IonIcon slot="start" icon={createOutline} aria-hidden="true" />
                        Editar
                      </IonButton>
                      <IonButton size="small" onClick={() => setConfirmacao({ tipo: 'abrir', eleicao })}>
                        <IonIcon slot="start" icon={lockOpenOutline} aria-hidden="true" />
                        Abrir
                      </IonButton>
                      <IonButton
                        size="small"
                        fill="clear"
                        color="danger"
                        onClick={() => setConfirmacao({ tipo: 'excluir', eleicao })}
                      >
                        <IonIcon slot="start" icon={trashOutline} aria-hidden="true" />
                        Excluir
                      </IonButton>
                    </>
                  )}

                  {eleicao.status === 'ABERTA' && (
                    <IonButton
                      size="small"
                      color="danger"
                      onClick={() => setConfirmacao({ tipo: 'encerrar', eleicao })}
                    >
                      <IonIcon slot="start" icon={stopOutline} aria-hidden="true" />
                      Encerrar
                    </IonButton>
                  )}

                  {eleicao.status === 'ENCERRADA' && (
                    <IonButton size="small" fill="outline" onClick={() => navigate(`/apuracao/${eleicao.id}`)}>
                      <IonIcon slot="start" icon={barChartOutline} aria-hidden="true" />
                      Resultado
                    </IonButton>
                  )}
                </div>
              </IonCardContent>
            </IonCard>
          ))}
        </div>

        <IonAlert
          isOpen={confirmacao !== null}
          header={confirmacao ? TEXTOS[confirmacao.tipo].titulo : ''}
          message={confirmacao ? TEXTOS[confirmacao.tipo].mensagem(confirmacao.eleicao) : ''}
          buttons={[
            { text: 'Cancelar', role: 'cancel', handler: () => setConfirmacao(null) },
            {
              text: confirmacao ? TEXTOS[confirmacao.tipo].botao : 'Confirmar',
              role: confirmacao?.tipo === 'excluir' ? 'destructive' : 'confirm',
              handler: () => void executar(),
            },
          ]}
          onDidDismiss={() => setConfirmacao(null)}
        />
      </IonContent>

      <AppFooter />
      <AppToast toast={toast} onFechar={fechar} />
    </IonPage>
  );
};

export default EleicoesPage;
