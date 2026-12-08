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
import {
  arrowForwardOutline,
  backspaceOutline,
  checkmarkCircleOutline,
  checkmarkDoneOutline,
  refreshOutline,
  warningOutline,
} from 'ionicons/icons';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import StatusEleicaoBadge from '../components/StatusEleicaoBadge';
import { useAuth } from '../hooks/useAuth';
import { useEleicao, useSituacaoEleicao } from '../hooks/useEleicoes';
import { useCandidatosVotaveis, useConfirmarVoto, useRegistrarVoto } from '../hooks/useVotacao';
import { formatarData, formatarDataHora, formatarHora, turnoLabel } from '../lib/formato';
import {
  adicionarComprovante,
  lerCargosConcluidos,
  limparProgressoLegado,
  marcarCargoConcluido,
} from '../lib/votacaoLocal';
import { apiErrorMessage, isApiError } from '../services/api';
import {
  CARGOS,
  CARGO_LABEL,
  type CandidatoVotavel,
  type Cargo,
  type ComprovanteVoto,
  type ResumoVoto,
} from '../types/dominio';

type Fase = 'digitar' | 'revisao' | 'confirmado' | 'jaVotou';

const VotacaoPage: React.FC = () => {
  const navigate = useNavigate();
  const { eleicaoId: eleicaoIdParam } = useParams<{ eleicaoId: string }>();
  const eleicaoId = Number(eleicaoIdParam);

  const eleicao = useEleicao(eleicaoId);
  const situacao = useSituacaoEleicao(eleicaoId);
  const registrar = useRegistrarVoto();
  const confirmar = useConfirmarVoto();
  const { usuario } = useAuth();
  const usuarioId = usuario?.id ?? 0;

  // O progresso é por eleitor: vários eleitores podem usar o mesmo aparelho e o
  // sessionStorage guarda os dados separados por `usuarioId`. O back-end continua
  // sendo a fonte da verdade e responde 409 para voto repetido.
  const [concluidos, setConcluidos] = useState<Cargo[]>(() => lerCargosConcluidos(eleicaoId, usuarioId));
  const [fase, setFase] = useState<Fase>('digitar');
  const [digitos, setDigitos] = useState('');
  const [resumo, setResumo] = useState<ResumoVoto | null>(null);
  const [comprovante, setComprovante] = useState<ComprovanteVoto | null>(null);
  const [cargoPulado, setCargoPulado] = useState<Cargo | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const cargosComCandidatos = useMemo(
    () => CARGOS.filter((cargo) => (situacao.data?.candidatosPorCargo[cargo] ?? 0) > 0),
    [situacao.data],
  );

  const pendentes = useMemo(
    () => cargosComCandidatos.filter((cargo) => !concluidos.includes(cargo)),
    [cargosComCandidatos, concluidos],
  );

  const cargoAtual = pendentes[0];
  const candidatos = useCandidatosVotaveis(eleicaoId, cargoAtual);

  const tamanhoNumero = Math.max(2, ...(candidatos.data ?? []).map((item) => String(item.numero).length));
  const candidatoSelecionado = (candidatos.data ?? []).find((item) => String(item.numero) === digitos);

  useEffect(() => {
    limparProgressoLegado(eleicaoId);
  }, [eleicaoId]);

  useEffect(() => {
    if (situacao.data && cargosComCandidatos.length > 0 && pendentes.length === 0 && fase === 'digitar') {
      navigate(`/votacao/${eleicaoId}/confirmado`, { replace: true });
    }
  }, [situacao.data, cargosComCandidatos.length, pendentes.length, fase, eleicaoId, navigate]);

  const adicionarDigito = (digito: string) => {
    setErro(null);
    if (digitos.length < tamanhoNumero) {
      setDigitos((atual) => atual + digito);
    }
  };

  const apagarDigito = () => {
    setErro(null);
    setDigitos((atual) => atual.slice(0, -1));
  };

  const corrigir = () => {
    setErro(null);
    setDigitos('');
  };

  const selecionarCandidato = (candidato: CandidatoVotavel) => {
    setErro(null);
    setDigitos(String(candidato.numero));
  };

  const tratarErro = (erroVoto: unknown, cargo: Cargo) => {
    if (isApiError(erroVoto) && erroVoto.status === 409) {
      const novos = marcarCargoConcluido(eleicaoId, usuarioId, cargo);
      setConcluidos(novos);
      setCargoPulado(cargo);
      setFase('jaVotou');
      setErro(null);
      return;
    }
    setErro(apiErrorMessage(erroVoto));
  };

  const aoConfirmarNumero = async () => {
    if (!cargoAtual) {
      return;
    }
    if (!candidatoSelecionado) {
      setErro('Número não encontrado. Confira o número do candidato e tente novamente.');
      return;
    }

    setErro(null);

    try {
      const dados = await registrar.mutateAsync({
        eleicaoId,
        voto: { cargo: cargoAtual, candidatoId: candidatoSelecionado.id },
      });
      setResumo(dados);
      setFase('revisao');
    } catch (erroVoto) {
      tratarErro(erroVoto, cargoAtual);
    }
  };

  const aoConfirmarVoto = async () => {
    if (!cargoAtual || !resumo) {
      return;
    }

    try {
      const dados = await confirmar.mutateAsync({
        eleicaoId,
        voto: { cargo: cargoAtual, candidatoId: resumo.candidato.id },
      });
      adicionarComprovante(eleicaoId, usuarioId, dados);
      const novos = marcarCargoConcluido(eleicaoId, usuarioId, cargoAtual);
      setConcluidos(novos);
      setComprovante(dados);
      setFase('confirmado');
    } catch (erroVoto) {
      tratarErro(erroVoto, cargoAtual);
    }
  };

  const proximoCargo = () => {
    setDigitos('');
    setResumo(null);
    setComprovante(null);
    setCargoPulado(null);
    setErro(null);
    setFase('digitar');
  };

  const concluir = () => {
    navigate(`/votacao/${eleicaoId}/confirmado`, { replace: true });
  };

  if (eleicao.isLoading || situacao.isLoading) {
    return (
      <IonPage>
        <AppHeader titulo="Votação" defaultHref="/votar" />
        <IonContent className="ion-padding">
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Preparando a urna…</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (eleicao.isError || situacao.isError || !eleicao.data) {
    return (
      <IonPage>
        <AppHeader titulo="Votação" defaultHref="/votar" />
        <IonContent className="ion-padding">
          <EstadoErro
            mensagem={apiErrorMessage(eleicao.error ?? situacao.error)}
            aoTentarNovamente={() => {
              void eleicao.refetch();
              void situacao.refetch();
            }}
          />
        </IonContent>
      </IonPage>
    );
  }

  const dadosEleicao = eleicao.data;

  if (dadosEleicao.status !== 'ABERTA') {
    return (
      <IonPage>
        <AppHeader titulo="Votação" defaultHref="/votar" />
        <IonContent className="ion-padding pagina-conteudo">
          <div className="pagina-topo">
            <div>
              <h1>Votação não está aberta</h1>
              <p>
                {formatarData(dadosEleicao.data)} — {turnoLabel(dadosEleicao.turno)}
              </p>
            </div>
            <StatusEleicaoBadge status={dadosEleicao.status} />
          </div>

          <EstadoVazio
            titulo={dadosEleicao.status === 'AGENDADA' ? 'A votação ainda não começou' : 'Votação encerrada'}
            descricao={
              dadosEleicao.status === 'AGENDADA'
                ? 'Aguarde o Chefe da Seção abrir a votação.'
                : 'Não é mais possível votar nesta eleição. Consulte o resultado final.'
            }
            acao={
              dadosEleicao.status === 'ENCERRADA'
                ? { texto: 'Ver resultado', onClick: () => navigate(`/apuracao/${eleicaoId}`) }
                : { texto: 'Voltar', onClick: () => navigate('/votar') }
            }
          />
        </IonContent>
        <AppFooter />
      </IonPage>
    );
  }

  if (cargosComCandidatos.length === 0) {
    return (
      <IonPage>
        <AppHeader titulo="Votação" defaultHref="/votar" />
        <IonContent className="ion-padding pagina-conteudo">
          <EstadoVazio
            titulo="Nenhum candidato cadastrado"
            descricao="Esta eleição ainda não tem candidaturas. Avise o Chefe da Seção."
            acao={{ texto: 'Voltar', onClick: () => navigate('/votar') }}
          />
        </IonContent>
        <AppFooter />
      </IonPage>
    );
  }

  const cabecalho = (
    <div className="votacao-cabecalho">
      <p className="votacao-cargo">{cargoAtual ? CARGO_LABEL[cargoAtual] : 'Votação'}</p>
      <h1 className="votacao-titulo">
        {formatarData(dadosEleicao.data)} — {turnoLabel(dadosEleicao.turno)}
      </h1>
      <p className="registro-subtitulo">
        Das {formatarHora(dadosEleicao.horarioAbertura)} às {formatarHora(dadosEleicao.horarioEncerramento)}
      </p>
    </div>
  );

  if (fase === 'jaVotou' && cargoPulado) {
    return (
      <IonPage>
        <AppHeader titulo="Votação" defaultHref="/votar" />
        <IonContent className="ion-padding pagina-conteudo">
          {cabecalho}
          <IonCard className="cartao-registro">
            <IonCardContent>
              <div className="votacao-revisao">
                <IonIcon icon={warningOutline} color="warning" style={{ fontSize: '3rem' }} aria-hidden="true" />
                <h2>Você já votou para {CARGO_LABEL[cargoPulado]}</h2>
                <p>Cada eleitor vota uma única vez por cargo nesta eleição.</p>
              </div>
            </IonCardContent>
          </IonCard>

          <div className="votacao-acoes">
            <IonButton onClick={pendentes.length > 0 ? proximoCargo : concluir}>
              {pendentes.length > 0 ? 'Continuar' : 'Concluir'}
            </IonButton>
          </div>
        </IonContent>
        <AppFooter />
      </IonPage>
    );
  }

  if (fase === 'confirmado' && comprovante) {
    return (
      <IonPage>
        <AppHeader titulo="Voto confirmado" defaultHref="/votar" />
        <IonContent className="ion-padding pagina-conteudo">
          <div className="votacao-revisao">
            <IonIcon icon={checkmarkCircleOutline} color="success" style={{ fontSize: '4rem' }} aria-hidden="true" />
            <h1>Voto confirmado</h1>
            <p className="votacao-cargo">{CARGO_LABEL[comprovante.cargo]}</p>
            <p>Seu voto para este cargo foi registrado com sucesso.</p>
            <p className="registro-subtitulo">Confirmado em {formatarDataHora(comprovante.confirmadoEm)}</p>
          </div>

          <div className="votacao-acoes">
            <IonButton color="success" onClick={pendentes.length > 0 ? proximoCargo : concluir}>
              {pendentes.length > 0 ? 'Votar no próximo cargo' : 'Concluir'}
              <IonIcon slot="end" icon={arrowForwardOutline} aria-hidden="true" />
            </IonButton>
          </div>
        </IonContent>
        <AppFooter />
      </IonPage>
    );
  }

  if (fase === 'revisao' && resumo) {
    return (
      <IonPage>
        <AppHeader titulo="Confirme seu voto" defaultHref="/votar" />
        <IonContent className="ion-padding pagina-conteudo">
          {cabecalho}

          <IonCard className="cartao-registro">
            <IonCardContent>
              <div className="votacao-revisao">
                <p className="votacao-cargo">Seu voto para {CARGO_LABEL[resumo.cargo]}</p>
                <div className="votacao-revisao-numero">{resumo.candidato.numero}</div>
                <div className="votacao-revisao-nome">{resumo.candidato.nome}</div>
                <p className="registro-subtitulo">
                  {resumo.candidato.partidoSigla} ({resumo.candidato.partidoNumero})
                </p>
              </div>
            </IonCardContent>
          </IonCard>

          <div className="votacao-aviso">Confira seu voto. Depois de confirmar, não será possível alterá-lo.</div>

          {erro && (
            <IonText color="danger" role="alert">
              <p>{erro}</p>
            </IonText>
          )}

          <div className="votacao-acoes">
            <IonButton
              fill="outline"
              color="warning"
              onClick={() => {
                setFase('digitar');
                setResumo(null);
              }}
              disabled={confirmar.isPending}
            >
              Corrige
            </IonButton>
            <IonButton color="success" onClick={() => void aoConfirmarVoto()} disabled={confirmar.isPending}>
              {confirmar.isPending ? <IonSpinner name="crescent" /> : 'Confirma'}
            </IonButton>
          </div>
        </IonContent>
        <AppFooter />
      </IonPage>
    );
  }

  return (
    <IonPage>
      <AppHeader titulo="Votação" defaultHref="/votar" />
      <IonContent className="ion-padding pagina-conteudo">
        {cabecalho}

        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <IonBadge color="medium">
            Cargo {concluidos.length + 1} de {cargosComCandidatos.length}
          </IonBadge>
        </div>

        <div className="votacao-display" aria-label={`Número digitado: ${digitos || 'nenhum'}`}>
          {Array.from({ length: tamanhoNumero }).map((_, indice) => (
            <span key={indice} className={`votacao-digito ${indice < digitos.length ? 'preenchido' : ''}`}>
              {digitos[indice] ?? ''}
            </span>
          ))}
        </div>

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

        <div className="votacao-teclado">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digito) => (
            <IonButton key={digito} fill="outline" onClick={() => adicionarDigito(digito)}>
              {digito}
            </IonButton>
          ))}
          <IonButton fill="outline" onClick={() => adicionarDigito('0')}>
            0
          </IonButton>
          <IonButton fill="clear" color="medium" onClick={apagarDigito} aria-label="Apagar último dígito">
            <IonIcon icon={backspaceOutline} aria-hidden="true" />
          </IonButton>
          <IonButton fill="clear" color="warning" onClick={corrigir}>
            <IonIcon icon={refreshOutline} aria-hidden="true" />
          </IonButton>
        </div>

        {erro && (
          <IonText color="danger" role="alert">
            <p style={{ textAlign: 'center' }}>{erro}</p>
          </IonText>
        )}

        <div className="votacao-acoes">
          <IonButton
            color="success"
            onClick={() => void aoConfirmarNumero()}
            disabled={registrar.isPending || candidatos.isLoading}
          >
            {registrar.isPending ? <IonSpinner name="crescent" /> : 'Confirma'}
          </IonButton>
        </div>

        <h2 className="inicio-secao">Candidatos</h2>
        <p className="registro-subtitulo">Digite o número no teclado ou toque em um candidato para preencher.</p>

        <div className="votacao-candidatos">
          {(candidatos.data ?? []).map((candidato) => (
            <button
              key={candidato.id}
              type="button"
              className={`votacao-candidato ${candidatoSelecionado?.id === candidato.id ? 'selecionado' : ''}`}
              onClick={() => selecionarCandidato(candidato)}
            >
              <span className="votacao-candidato-numero">{candidato.numero}</span>
              <span className="votacao-candidato-info">
                <strong>{candidato.nome}</strong>
                <span>
                  {candidato.partidoSigla} ({candidato.partidoNumero})
                </span>
              </span>
              {candidatoSelecionado?.id === candidato.id && (
                <IonIcon icon={checkmarkDoneOutline} color="primary" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </IonContent>

      <AppFooter />
    </IonPage>
  );
};

export default VotacaoPage;
