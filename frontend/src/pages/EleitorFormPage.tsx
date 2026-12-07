import { zodResolver } from '@hookform/resolvers/zod';
import { IonButton, IonContent, IonPage, IonSpinner, IonText } from '@ionic/react';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import AppToast from '../components/AppToast';
import CampoTexto from '../components/CampoTexto';
import EstadoErro from '../components/EstadoErro';
import { useAtualizarEleitor, useCriarEleitor, useEleitor } from '../hooks/useEleitores';
import { useToast } from '../hooks/useToast';
import { formatarCpfParcial, formatarTituloParcial, somenteDigitos } from '../lib/formato';
import { apiErrorMessage } from '../services/api';

const esquema = z
  .object({
    nome: z.string().trim().min(1, 'Informe o nome').max(120, 'No máximo 120 caracteres'),
    login: z.string().trim().min(3, 'O login deve ter entre 3 e 60 caracteres').max(60, 'No máximo 60 caracteres'),
    senha: z.string().max(72, 'A senha deve ter no máximo 72 caracteres').optional(),
    tituloEleitor: z.string().regex(/^\d{12}$/, 'O título deve ter exatamente 12 dígitos'),
    cpf: z.string().regex(/^\d{11}$/, 'O CPF deve ter exatamente 11 dígitos'),
  })
  .superRefine((dados, ctx) => {
    if (dados.senha !== undefined && dados.senha.length > 0 && dados.senha.length < 6) {
      ctx.addIssue({
        code: 'custom',
        path: ['senha'],
        message: 'A senha deve ter entre 6 e 72 caracteres',
      });
    }
  });

type FormularioEleitor = z.infer<typeof esquema>;

const EleitorFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id: idParam } = useParams<{ id?: string }>();
  const id = idParam ? Number(idParam) : undefined;
  const ehEdicao = typeof id === 'number' && Number.isFinite(id);

  const { data: eleitor, isLoading, isError, error, refetch } = useEleitor(id);
  const criar = useCriarEleitor();
  const atualizar = useAtualizarEleitor();
  const { toast, mostrar, fechar } = useToast();
  const [erroGeral, setErroGeral] = useState<string | null>(null);

  const esquemaCompleto = useMemo(
    () =>
      esquema.superRefine((dados, ctx) => {
        if (!ehEdicao && (!dados.senha || dados.senha.length < 6)) {
          ctx.addIssue({
            code: 'custom',
            path: ['senha'],
            message: 'A senha deve ter entre 6 e 72 caracteres',
          });
        }
      }),
    [ehEdicao],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<FormularioEleitor>({
    resolver: zodResolver(esquemaCompleto),
    defaultValues: { nome: '', login: '', senha: '', tituloEleitor: '', cpf: '' },
    mode: 'onBlur',
  });

  useEffect(() => {
    if (!eleitor) {
      return;
    }
    reset({
      nome: eleitor.nome,
      login: eleitor.login,
      senha: '',
      tituloEleitor: eleitor.tituloEleitor,
      cpf: eleitor.cpf,
    });
  }, [eleitor, reset]);

  const aoEnviar = handleSubmit(async (dados) => {
    setErroGeral(null);

    try {
      if (ehEdicao && id) {
        await atualizar.mutateAsync({
          id,
          dados: {
            nome: dados.nome,
            login: dados.login,
            tituloEleitor: dados.tituloEleitor,
            cpf: dados.cpf,
          },
        });
        mostrar('Eleitor atualizado.');
      } else {
        await criar.mutateAsync({
          nome: dados.nome,
          login: dados.login,
          senha: dados.senha ?? '',
          tituloEleitor: dados.tituloEleitor,
          cpf: dados.cpf,
        });
        mostrar('Eleitor cadastrado.');
      }
      navigate('/eleitores', { replace: true });
    } catch (erro) {
      setErroGeral(apiErrorMessage(erro));
    }
  });

  if (ehEdicao && isLoading) {
    return (
      <IonPage>
        <AppHeader titulo="Editar eleitor" defaultHref="/eleitores" />
        <IonContent className="ion-padding">
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando eleitor…</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (ehEdicao && isError) {
    return (
      <IonPage>
        <AppHeader titulo="Editar eleitor" defaultHref="/eleitores" />
        <IonContent className="ion-padding">
          <EstadoErro mensagem={apiErrorMessage(error)} aoTentarNovamente={() => void refetch()} />
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <AppHeader titulo={ehEdicao ? 'Editar eleitor' : 'Novo eleitor'} defaultHref="/eleitores" />

      <IonContent className="ion-padding pagina-conteudo">
        <form className="form-pagina" onSubmit={aoEnviar} noValidate>
          <Controller
            control={control}
            name="nome"
            render={({ field, fieldState }) => (
              <CampoTexto
                label="Nome completo"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
                placeholder="Nome do eleitor"
                maxlength={120}
              />
            )}
          />

          <Controller
            control={control}
            name="login"
            render={({ field, fieldState }) => (
              <CampoTexto
                label="Login"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
                placeholder="Login de acesso do eleitor"
                maxlength={60}
                autocomplete="off"
              />
            )}
          />

          {!ehEdicao && (
            <Controller
              control={control}
              name="senha"
              render={({ field, fieldState }) => (
                <CampoTexto
                  label="Senha"
                  tipo="password"
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  erro={fieldState.error?.message}
                  placeholder="Senha de acesso"
                  hint="Entre 6 e 72 caracteres."
                  autocomplete="new-password"
                />
              )}
            />
          )}

          <Controller
            control={control}
            name="cpf"
            render={({ field, fieldState }) => (
              <CampoTexto
                label="CPF"
                value={formatarCpfParcial(field.value)}
                onChange={(valor) => field.onChange(somenteDigitos(valor).slice(0, 11))}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
                placeholder="000.000.000-00"
                inputMode="numeric"
                hint="Somente os 11 dígitos, sem pontos ou traço."
              />
            )}
          />

          <Controller
            control={control}
            name="tituloEleitor"
            render={({ field, fieldState }) => (
              <CampoTexto
                label="Título de eleitor"
                value={formatarTituloParcial(field.value)}
                onChange={(valor) => field.onChange(somenteDigitos(valor).slice(0, 12))}
                onBlur={field.onBlur}
                erro={fieldState.error?.message}
                placeholder="0000 0000 0000"
                inputMode="numeric"
                hint="Exatamente 12 dígitos."
              />
            )}
          />

          {erroGeral && (
            <IonText color="danger" role="alert">
              <p>{erroGeral}</p>
            </IonText>
          )}

          <div className="form-acoes">
            <IonButton type="button" fill="outline" onClick={() => navigate('/eleitores')} disabled={isSubmitting}>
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

export default EleitorFormPage;
