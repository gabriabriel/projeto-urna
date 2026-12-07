import { zodResolver } from '@hookform/resolvers/zod';
import { IonButton, IonContent, IonNote, IonPage, IonSpinner, IonText } from '@ionic/react';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { z } from 'zod';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import AppToast from '../components/AppToast';
import CampoSelect from '../components/CampoSelect';
import CampoTexto from '../components/CampoTexto';
import EstadoErro from '../components/EstadoErro';
import { useAtualizarCandidato, useCandidato, useCriarCandidato } from '../hooks/useCandidatos';
import { useEleicoes } from '../hooks/useEleicoes';
import { useEleitores } from '../hooks/useEleitores';
import { usePartidos } from '../hooks/usePartidos';
import { useToast } from '../hooks/useToast';
import { formatarData, somenteDigitos, turnoLabel } from '../lib/formato';
import { apiErrorMessage } from '../services/api';
import { CARGOS, CARGO_LABEL, type Cargo } from '../types/dominio';

const esquema = z.object({
  eleicaoId: z.string().min(1, 'Selecione a eleição'),
  eleitorId: z.string().min(1, 'Selecione o eleitor'),
  partidoId: z.string().min(1, 'Selecione o partido'),
  cargo: z.string().min(1, 'Selecione o cargo'),
  numero: z
    .string()
    .min(1, 'Informe o número')
    .regex(/^\d{1,5}$/, 'O número deve ter de 1 a 5 dígitos')
    .refine((valor) => Number(valor) >= 1, 'O número deve ser no mínimo 1'),
});

type FormularioCandidato = z.infer<typeof esquema>;

const CandidatoFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id: idParam } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const id = idParam ? Number(idParam) : undefined;
  const ehEdicao = typeof id === 'number' && Number.isFinite(id);

  const candidato = useCandidato(id);
  const eleicoes = useEleicoes();
  const eleitores = useEleitores();
  const partidos = usePartidos();
  const criar = useCriarCandidato();
  const atualizar = useAtualizarCandidato();
  const { toast, mostrar, fechar } = useToast();
  const [erroGeral, setErroGeral] = useState<string | null>(null);

  const eleicaoIdInicial = searchParams.get('eleicaoId') ?? '';

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<FormularioCandidato>({
    resolver: zodResolver(esquema),
    defaultValues: {
      eleicaoId: eleicaoIdInicial,
      eleitorId: '',
      partidoId: '',
      cargo: '',
      numero: '',
    },
    mode: 'onBlur',
  });

  useEffect(() => {
    if (!candidato.data) {
      return;
    }

    // O CandidatoResponse traz a sigla/número do partido, não o id: achamos o id na lista.
    const partido = (partidos.data ?? []).find(
      (item) => item.numero === candidato.data?.partidoNumero || item.sigla === candidato.data?.partidoSigla,
    );

    reset({
      eleicaoId: String(candidato.data.eleicaoId),
      eleitorId: String(candidato.data.eleitorId),
      partidoId: partido ? String(partido.id) : '',
      cargo: candidato.data.cargo,
      numero: String(candidato.data.numero),
    });
  }, [candidato.data, partidos.data, reset]);

  const partidoId = useWatch({ control, name: 'partidoId' });
  const partidoSelecionado = (partidos.data ?? []).find((partido) => String(partido.id) === partidoId);

  const eleicoesDisponiveis = useMemo(
    () => (eleicoes.data ?? []).filter((eleicao) => eleicao.status === 'AGENDADA'),
    [eleicoes.data],
  );

  const carregando = eleicoes.isLoading || eleitores.isLoading || partidos.isLoading || candidato.isLoading;
  const erroCarregamento = eleicoes.error ?? eleitores.error ?? partidos.error ?? (ehEdicao ? candidato.error : null);

  const aoEnviar = handleSubmit(async (dados) => {
    setErroGeral(null);

    try {
      if (ehEdicao && id) {
        await atualizar.mutateAsync({
          id,
          dados: {
            partidoId: Number(dados.partidoId),
            cargo: dados.cargo as Cargo,
            numero: Number(dados.numero),
          },
        });
        mostrar('Candidatura atualizada.');
      } else {
        await criar.mutateAsync({
          eleicaoId: Number(dados.eleicaoId),
          eleitorId: Number(dados.eleitorId),
          partidoId: Number(dados.partidoId),
          cargo: dados.cargo as Cargo,
          numero: Number(dados.numero),
        });
        mostrar('Candidatura cadastrada.');
      }
      navigate('/candidatos', { replace: true });
    } catch (erro) {
      setErroGeral(apiErrorMessage(erro));
    }
  });

  if (carregando) {
    return (
      <IonPage>
        <AppHeader titulo={ehEdicao ? 'Editar candidato' : 'Novo candidato'} defaultHref="/candidatos" />
        <IonContent className="ion-padding">
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando dados…</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (erroCarregamento) {
    return (
      <IonPage>
        <AppHeader titulo={ehEdicao ? 'Editar candidato' : 'Novo candidato'} defaultHref="/candidatos" />
        <IonContent className="ion-padding">
          <EstadoErro
            mensagem={apiErrorMessage(erroCarregamento)}
            aoTentarNovamente={() => {
              void eleicoes.refetch();
              void eleitores.refetch();
              void partidos.refetch();
              if (ehEdicao) {
                void candidato.refetch();
              }
            }}
          />
        </IonContent>
      </IonPage>
    );
  }

  if (ehEdicao && !candidato.data) {
    return (
      <IonPage>
        <AppHeader titulo="Editar candidato" defaultHref="/candidatos" />
        <IonContent className="ion-padding">
          <EstadoErro mensagem="Candidato não encontrado." />
        </IonContent>
      </IonPage>
    );
  }

  const eleicaoDoCandidato = (eleicoes.data ?? []).find((eleicao) => eleicao.id === candidato.data?.eleicaoId);

  return (
    <IonPage>
      <AppHeader titulo={ehEdicao ? 'Editar candidato' : 'Novo candidato'} defaultHref="/candidatos" />

      <IonContent className="ion-padding pagina-conteudo">
        <form className="form-pagina" onSubmit={aoEnviar} noValidate>
          {ehEdicao && candidato.data ? (
            <>
              <IonNote>
                <p>
                  <strong>Eleitor:</strong> {candidato.data.nome}
                </p>
                <p>
                  <strong>Eleição:</strong>{' '}
                  {eleicaoDoCandidato
                    ? `${formatarData(eleicaoDoCandidato.data)} — ${turnoLabel(eleicaoDoCandidato.turno)}`
                    : `#${candidato.data.eleicaoId}`}
                </p>
                <p>Eleitor e eleição não podem ser alterados. Exclua e cadastre novamente se necessário.</p>
              </IonNote>
            </>
          ) : (
            <>
              <Controller
                control={control}
                name="eleicaoId"
                render={({ field, fieldState }) => (
                  <CampoSelect
                    label="Eleição"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    erro={fieldState.error?.message}
                    placeholder="Selecione uma eleição agendada"
                    opcoes={eleicoesDisponiveis.map((eleicao) => ({
                      valor: eleicao.id,
                      rotulo: `${formatarData(eleicao.data)} — ${turnoLabel(eleicao.turno)}`,
                    }))}
                  />
                )}
              />

              <Controller
                control={control}
                name="eleitorId"
                render={({ field, fieldState }) => (
                  <CampoSelect
                    label="Eleitor"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    erro={fieldState.error?.message}
                    placeholder="Selecione o eleitor"
                    opcoes={(eleitores.data ?? []).map((eleitor) => ({
                      valor: eleitor.id,
                      rotulo: `${eleitor.nome} (${eleitor.login})`,
                    }))}
                  />
                )}
              />
            </>
          )}

          <Controller
            control={control}
            name="partidoId"
            render={({ field, fieldState }) => (
              <CampoSelect
                label="Partido"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
                placeholder="Selecione o partido"
                opcoes={(partidos.data ?? []).map((partido) => ({
                  valor: partido.id,
                  rotulo: `${partido.numero} — ${partido.sigla}`,
                }))}
              />
            )}
          />

          <Controller
            control={control}
            name="cargo"
            render={({ field, fieldState }) => (
              <CampoSelect
                label="Cargo"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
                placeholder="Selecione o cargo"
                opcoes={CARGOS.map((cargo) => ({ valor: cargo, rotulo: CARGO_LABEL[cargo] }))}
              />
            )}
          />

          <Controller
            control={control}
            name="numero"
            render={({ field, fieldState }) => (
              <CampoTexto
                label="Número do candidato"
                value={field.value}
                onChange={(valor) => field.onChange(somenteDigitos(valor).slice(0, 5))}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
                placeholder="Ex.: 1301"
                inputMode="numeric"
                hint={
                  partidoSelecionado
                    ? `Deve começar com ${partidoSelecionado.numero}, o número de ${partidoSelecionado.sigla}.`
                    : 'O número deve começar com o número do partido.'
                }
              />
            )}
          />

          {erroGeral && (
            <IonText color="danger" role="alert">
              <p>{erroGeral}</p>
            </IonText>
          )}

          <div className="form-acoes">
            <IonButton type="button" fill="outline" onClick={() => navigate('/candidatos')} disabled={isSubmitting}>
              Cancelar
            </IonButton>
            <IonButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? <IonSpinner name="crescent" /> : 'Salvar'}
            </IonButton>
          </div>
        </form>
      </IonContent>

      <AppFooter />
      <AppToast toast={toast} onFechar={fechar} />
    </IonPage>
  );
};

export default CandidatoFormPage;
