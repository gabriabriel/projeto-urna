import {
  IonAlert,
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonIcon,
  IonPage,
  IonSearchbar,
  IonSpinner,
} from '@ionic/react';
import { addOutline, createOutline, trashOutline } from 'ionicons/icons';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import AppToast from '../components/AppToast';
import CampoSelect from '../components/CampoSelect';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import StatusEleicaoBadge from '../components/StatusEleicaoBadge';
import { useCandidatos, useExcluirCandidato } from '../hooks/useCandidatos';
import { useEleicoes } from '../hooks/useEleicoes';
import { useToast } from '../hooks/useToast';
import { formatarData, turnoLabel } from '../lib/formato';
import { apiErrorMessage } from '../services/api';
import { CARGO_LABEL, type Candidato } from '../types/dominio';

const CandidatosPage: React.FC = () => {
  const navigate = useNavigate();
  const [eleicaoId, setEleicaoId] = useState<number | undefined>(undefined);
  const [busca, setBusca] = useState('');
  const [paraExcluir, setParaExcluir] = useState<Candidato | null>(null);

  const eleicoes = useEleicoes();
  const candidatos = useCandidatos(eleicaoId ? { eleicaoId } : {});
  const excluir = useExcluirCandidato();
  const { toast, mostrar, fechar } = useToast();

  const eleicoesPorId = useMemo(
    () => new Map((eleicoes.data ?? []).map((eleicao) => [eleicao.id, eleicao])),
    [eleicoes.data],
  );

  const termo = busca.trim().toLowerCase();
  const filtrados = (candidatos.data ?? []).filter((candidato) =>
    [candidato.nome, candidato.partidoSigla, String(candidato.numero), CARGO_LABEL[candidato.cargo]].some((valor) =>
      valor.toLowerCase().includes(termo),
    ),
  );

  const confirmarExclusao = async () => {
    if (!paraExcluir) {
      return;
    }

    try {
      await excluir.mutateAsync(paraExcluir.id);
      mostrar('Candidatura excluída.');
    } catch (erro) {
      mostrar(apiErrorMessage(erro), 'danger');
    } finally {
      setParaExcluir(null);
    }
  };

  return (
    <IonPage>
      <AppHeader titulo="Candidatos" defaultHref="/inicio" />

      <IonContent className="ion-padding pagina-conteudo">
        <div className="pagina-topo">
          <div>
            <h1>Candidatos</h1>
            <p>Candidaturas por eleição, cargo, partido e número.</p>
          </div>
          <div className="pagina-acoes">
            <IonButton onClick={() => navigate('/candidatos/novo')}>
              <IonIcon slot="start" icon={addOutline} aria-hidden="true" />
              Novo candidato
            </IonButton>
          </div>
        </div>

        <div className="filtro-linha">
          <CampoSelect
            label="Eleição"
            value={eleicaoId ?? ''}
            onChange={(valor) => setEleicaoId(valor ? Number(valor) : undefined)}
            placeholder="Todas as eleições"
            opcoes={[
              { valor: '', rotulo: 'Todas as eleições' },
              ...(eleicoes.data ?? []).map((eleicao) => ({
                valor: eleicao.id,
                rotulo: `${formatarData(eleicao.data)} — ${turnoLabel(eleicao.turno)}`,
              })),
            ]}
          />
        </div>

        <IonSearchbar
          value={busca}
          onIonInput={(evento) => setBusca(evento.detail.value ?? '')}
          placeholder="Buscar por nome, partido, cargo ou número"
          debounce={250}
        />

        {candidatos.isLoading && (
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando candidatos…</p>
          </div>
        )}

        {candidatos.isError && (
          <EstadoErro
            mensagem={apiErrorMessage(candidatos.error)}
            aoTentarNovamente={() => void candidatos.refetch()}
          />
        )}

        {!candidatos.isLoading && !candidatos.isError && filtrados.length === 0 && (
          <EstadoVazio
            titulo={termo ? 'Nenhum candidato encontrado' : 'Nenhum candidato cadastrado'}
            descricao={
              termo ? 'Tente outro termo de busca.' : 'Cadastre candidaturas enquanto a eleição estiver agendada.'
            }
            acao={termo ? undefined : { texto: 'Cadastrar candidato', onClick: () => navigate('/candidatos/novo') }}
          />
        )}

        <div className="lista-cartoes">
          {filtrados.map((candidato) => {
            const eleicao = eleicoesPorId.get(candidato.eleicaoId);
            const podeAlterar = eleicao?.status === 'AGENDADA';

            return (
              <IonCard key={candidato.id} className="cartao-registro">
                <IonCardContent>
                  <div className="registro-topo">
                    <div>
                      <h2 className="registro-titulo">
                        {candidato.numero} — {candidato.nome}
                      </h2>
                      <p className="registro-subtitulo">
                        {CARGO_LABEL[candidato.cargo]} · {candidato.partidoSigla} ({candidato.partidoNumero})
                      </p>
                    </div>
                    {eleicao && <StatusEleicaoBadge status={eleicao.status} />}
                  </div>

                  {eleicao && (
                    <div className="registro-meta">
                      <span>
                        Eleição: {formatarData(eleicao.data)} — {turnoLabel(eleicao.turno)}
                      </span>
                      {!podeAlterar && <IonBadge color="medium">Somente leitura com a votação iniciada</IonBadge>}
                    </div>
                  )}

                  <div className="registro-acoes">
                    <IonButton
                      size="small"
                      fill="outline"
                      disabled={!podeAlterar}
                      onClick={() => navigate(`/candidatos/${candidato.id}/editar`)}
                    >
                      <IonIcon slot="start" icon={createOutline} aria-hidden="true" />
                      Editar
                    </IonButton>
                    <IonButton
                      size="small"
                      fill="clear"
                      color="danger"
                      disabled={!podeAlterar}
                      onClick={() => setParaExcluir(candidato)}
                    >
                      <IonIcon slot="start" icon={trashOutline} aria-hidden="true" />
                      Excluir
                    </IonButton>
                  </div>
                </IonCardContent>
              </IonCard>
            );
          })}
        </div>

        <IonAlert
          isOpen={paraExcluir !== null}
          header="Excluir candidatura"
          message={
            paraExcluir
              ? `Excluir a candidatura de ${paraExcluir.nome}? Esta ação não pode ser desfeita.`
              : 'Deseja excluir esta candidatura?'
          }
          buttons={[
            { text: 'Cancelar', role: 'cancel', handler: () => setParaExcluir(null) },
            { text: 'Excluir', role: 'destructive', handler: () => void confirmarExclusao() },
          ]}
          onDidDismiss={() => setParaExcluir(null)}
        />
      </IonContent>

      <AppFooter />
      <AppToast toast={toast} onFechar={fechar} />
    </IonPage>
  );
};

export default CandidatosPage;
