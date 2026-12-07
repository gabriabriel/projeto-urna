import { zodResolver } from '@hookform/resolvers/zod';
import { IonButton, IonContent, IonPage, IonSpinner, IonText } from '@ionic/react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import AppToast from '../components/AppToast';
import CampoSelect from '../components/CampoSelect';
import CampoTexto from '../components/CampoTexto';
import EstadoErro from '../components/EstadoErro';
import { useAtualizarEleicao, useCriarEleicao, useEleicao } from '../hooks/useEleicoes';
import { useToast } from '../hooks/useToast';
import { dataHojeIso } from '../lib/formato';
import { apiErrorMessage } from '../services/api';

const esquema = z
  .object({
    data: z.string().min(1, 'Informe a data'),
    turno: z.string().min(1, 'Selecione o turno'),
    horarioAbertura: z.string().min(1, 'Informe o horário de abertura'),
    horarioEncerramento: z.string().min(1, 'Informe o horário de encerramento'),
  })
  .superRefine((dados, ctx) => {
    if (dados.data && dados.data < dataHojeIso()) {
      ctx.addIssue({ code: 'custom', path: ['data'], message: 'A data não pode ser no passado' });
    }
    if (dados.horarioAbertura && dados.horarioEncerramento && dados.horarioEncerramento <= dados.horarioAbertura) {
      ctx.addIssue({
        code: 'custom',
        path: ['horarioEncerramento'],
        message: 'O encerramento deve ser posterior à abertura',
      });
    }
  });

type FormularioEleicao = z.infer<typeof esquema>;

const EleicaoFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id: idParam } = useParams<{ id?: string }>();
  const id = idParam ? Number(idParam) : undefined;
  const ehEdicao = typeof id === 'number' && Number.isFinite(id);

  const { data: eleicao, isLoading, isError, error, refetch } = useEleicao(id);
  const criar = useCriarEleicao();
  const atualizar = useAtualizarEleicao();
  const { toast, mostrar, fechar } = useToast();
  const [erroGeral, setErroGeral] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<FormularioEleicao>({
    resolver: zodResolver(esquema),
    defaultValues: {
      data: dataHojeIso(),
      turno: '1',
      horarioAbertura: '08:00',
      horarioEncerramento: '17:00',
    },
    mode: 'onBlur',
  });

  useEffect(() => {
    if (!eleicao) {
      return;
    }
    reset({
      data: eleicao.data,
      turno: String(eleicao.turno),
      horarioAbertura: eleicao.horarioAbertura.slice(0, 5),
      horarioEncerramento: eleicao.horarioEncerramento.slice(0, 5),
    });
  }, [eleicao, reset]);

  const aoEnviar = handleSubmit(async (dados) => {
    setErroGeral(null);

    try {
      const payload = {
        data: dados.data,
        turno: Number(dados.turno),
        horarioAbertura: dados.horarioAbertura,
        horarioEncerramento: dados.horarioEncerramento,
      };

      if (ehEdicao && id) {
        await atualizar.mutateAsync({ id, dados: payload });
        mostrar('Eleição atualizada.');
      } else {
        await criar.mutateAsync(payload);
        mostrar('Eleição criada.');
      }
      navigate('/eleicoes', { replace: true });
    } catch (erro) {
      setErroGeral(apiErrorMessage(erro));
    }
  });

  if (ehEdicao && isLoading) {
    return (
      <IonPage>
        <AppHeader titulo="Editar eleição" defaultHref="/eleicoes" />
        <IonContent className="ion-padding">
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando eleição…</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (ehEdicao && isError) {
    return (
      <IonPage>
        <AppHeader titulo="Editar eleição" defaultHref="/eleicoes" />
        <IonContent className="ion-padding">
          <EstadoErro mensagem={apiErrorMessage(error)} aoTentarNovamente={() => void refetch()} />
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <AppHeader titulo={ehEdicao ? 'Editar eleição' : 'Nova eleição'} defaultHref="/eleicoes" />

      <IonContent className="ion-padding pagina-conteudo">
        <form className="form-pagina" onSubmit={aoEnviar} noValidate>
          <Controller
            control={control}
            name="data"
            render={({ field, fieldState }) => (
              <CampoTexto
                label="Data da eleição"
                tipo="date"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
                hint="A data não pode ser no passado."
              />
            )}
          />

          <Controller
            control={control}
            name="turno"
            render={({ field, fieldState }) => (
              <CampoSelect
                label="Turno"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
                opcoes={[
                  { valor: '1', rotulo: '1º turno' },
                  { valor: '2', rotulo: '2º turno' },
                ]}
              />
            )}
          />

          <Controller
            control={control}
            name="horarioAbertura"
            render={({ field, fieldState }) => (
              <CampoTexto
                label="Horário de abertura"
                tipo="time"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="horarioEncerramento"
            render={({ field, fieldState }) => (
              <CampoTexto
                label="Horário de encerramento"
                tipo="time"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
              />
            )}
          />

          {erroGeral && (
            <IonText color="danger" role="alert">
              <p>{erroGeral}</p>
            </IonText>
          )}

          <div className="form-acoes">
            <IonButton type="button" fill="outline" onClick={() => navigate('/eleicoes')} disabled={isSubmitting}>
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

export default EleicaoFormPage;
