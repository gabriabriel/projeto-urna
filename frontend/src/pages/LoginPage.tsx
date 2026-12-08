import { zodResolver } from '@hookform/resolvers/zod';
import { IonButton, IonContent, IonIcon, IonInput, IonNote, IonPage, IonSpinner, IonText } from '@ionic/react';
import { personOutline, shieldCheckmarkOutline } from 'ionicons/icons';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import AppFooter from '../components/AppFooter';
import { useAuth } from '../hooks/useAuth';
import { useTelaAtiva } from '../hooks/useTelaAtiva';
import { apiErrorMessage } from '../services/api';
import './LoginPage.css';

const esquema = z.object({
  login: z.string().trim().min(1, 'Informe o login').max(60, 'O login deve ter no máximo 60 caracteres'),
  senha: z.string().min(1, 'Informe a senha').max(72, 'A senha deve ter no máximo 72 caracteres'),
});

type FormularioLogin = z.infer<typeof esquema>;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { entrar, status } = useAuth();
  const telaAtiva = useTelaAtiva();
  const [erroGeral, setErroGeral] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormularioLogin>({
    resolver: zodResolver(esquema),
    defaultValues: { login: '', senha: '' },
    mode: 'onBlur',
  });

  // Quem já está logado não vê a tela de login (só redireciona se ela estiver visível).
  if (status === 'autenticado' && telaAtiva) {
    return <Navigate to="/inicio" replace />;
  }

  const aoEnviar = handleSubmit(async (dados) => {
    setErroGeral(null);

    try {
      await entrar(dados);
      navigate('/inicio', { replace: true });
    } catch (erro) {
      setErroGeral(apiErrorMessage(erro));
    }
  });

  return (
    <IonPage>
      <IonContent fullscreen className="login-conteudo">
        <div className="login-container">
          <header className="login-marca">
            <div className="login-logo">
              <IonIcon icon={shieldCheckmarkOutline} />
            </div>
            <h1>Urna Eletrônica</h1>
            <p>Simulação de Eleição Eletrônica</p>
          </header>

          <form className="login-form" onSubmit={aoEnviar} noValidate>
            <Controller
              control={control}
              name="login"
              render={({ field, fieldState }) => (
                <IonInput
                  label="Login"
                  labelPlacement="stacked"
                  fill="outline"
                  placeholder="Seu login"
                  value={field.value}
                  onIonInput={(evento) => field.onChange(evento.detail.value ?? '')}
                  onIonBlur={field.onBlur}
                  autocapitalize="off"
                  autocorrect={false}
                  spellcheck={false}
                  errorText={fieldState.error?.message}
                  className={fieldState.invalid ? 'ion-invalid ion-touched' : ''}
                >
                  <IonIcon slot="start" icon={personOutline} aria-hidden="true" />
                </IonInput>
              )}
            />

            <Controller
              control={control}
              name="senha"
              render={({ field, fieldState }) => (
                <IonInput
                  type="password"
                  label="Senha"
                  labelPlacement="stacked"
                  fill="outline"
                  placeholder="Sua senha"
                  value={field.value}
                  onIonInput={(evento) => field.onChange(evento.detail.value ?? '')}
                  onIonBlur={field.onBlur}
                  errorText={fieldState.error?.message}
                  className={fieldState.invalid ? 'ion-invalid ion-touched' : ''}
                />
              )}
            />

            {erroGeral && (
              <IonText color="danger" role="alert">
                <p className="login-erro">{erroGeral}</p>
              </IonText>
            )}

            <IonButton expand="block" type="submit" disabled={isSubmitting} className="login-botao">
              {isSubmitting ? <IonSpinner name="crescent" /> : 'Entrar'}
            </IonButton>
          </form>

          <IonNote className="login-dica">
            <p>
              Acesso do Chefe da Seção: <strong>chefe</strong> / <strong>admin123</strong>
            </p>
            <p>
              <Link to="/integrantes">Ver integrantes do grupo</Link>
            </p>
          </IonNote>
        </div>
      </IonContent>

      <AppFooter />
    </IonPage>
  );
};

export default LoginPage;
