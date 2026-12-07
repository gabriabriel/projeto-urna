import {
  IonAlert,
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
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import AppToast from '../components/AppToast';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import { useEleitores, useExcluirEleitor } from '../hooks/useEleitores';
import { useToast } from '../hooks/useToast';
import { formatarCpf, formatarTituloEleitor } from '../lib/formato';
import { apiErrorMessage } from '../services/api';
import type { Eleitor } from '../types/dominio';

const EleitoresPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: eleitores, isLoading, isError, error, refetch } = useEleitores();
  const excluir = useExcluirEleitor();
  const { toast, mostrar, fechar } = useToast();
  const [busca, setBusca] = useState('');
  const [paraExcluir, setParaExcluir] = useState<Eleitor | null>(null);

  const termo = busca.trim().toLowerCase();
  const filtrados = (eleitores ?? []).filter((eleitor) =>
    [eleitor.nome, eleitor.login, eleitor.cpf, eleitor.tituloEleitor].some((valor) =>
      valor.toLowerCase().includes(termo),
    ),
  );

  const confirmarExclusao = async () => {
    if (!paraExcluir) {
      return;
    }

    try {
      await excluir.mutateAsync(paraExcluir.id);
      mostrar('Eleitor excluído.');
    } catch (erro) {
      mostrar(apiErrorMessage(erro), 'danger');
    } finally {
      setParaExcluir(null);
    }
  };

  return (
    <IonPage>
      <AppHeader titulo="Eleitores" defaultHref="/inicio" />

      <IonContent className="ion-padding pagina-conteudo">
        <div className="pagina-topo">
          <div>
            <h1>Eleitores</h1>
            <p>Cadastro e manutenção dos eleitores da seção.</p>
          </div>
          <div className="pagina-acoes">
            <IonButton onClick={() => navigate('/eleitores/novo')}>
              <IonIcon slot="start" icon={addOutline} aria-hidden="true" />
              Novo eleitor
            </IonButton>
          </div>
        </div>

        <IonSearchbar
          value={busca}
          onIonInput={(evento) => setBusca(evento.detail.value ?? '')}
          placeholder="Buscar por nome, login, CPF ou título"
          debounce={250}
        />

        {isLoading && (
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando eleitores…</p>
          </div>
        )}

        {isError && <EstadoErro mensagem={apiErrorMessage(error)} aoTentarNovamente={() => void refetch()} />}

        {!isLoading && !isError && filtrados.length === 0 && (
          <EstadoVazio
            titulo={termo ? 'Nenhum eleitor encontrado' : 'Nenhum eleitor cadastrado'}
            descricao={
              termo
                ? 'Tente outro nome, login, CPF ou título.'
                : 'Cadastre o primeiro eleitor para que ele possa votar.'
            }
            acao={termo ? undefined : { texto: 'Cadastrar eleitor', onClick: () => navigate('/eleitores/novo') }}
          />
        )}

        <div className="lista-cartoes">
          {filtrados.map((eleitor) => (
            <IonCard key={eleitor.id} className="cartao-registro">
              <IonCardContent>
                <div className="registro-topo">
                  <div>
                    <h2 className="registro-titulo">{eleitor.nome}</h2>
                    <p className="registro-subtitulo">Login: {eleitor.login}</p>
                  </div>
                </div>

                <div className="registro-meta">
                  <span>CPF: {formatarCpf(eleitor.cpf)}</span>
                  <span>Título: {formatarTituloEleitor(eleitor.tituloEleitor)}</span>
                </div>

                <div className="registro-acoes">
                  <IonButton size="small" fill="outline" onClick={() => navigate(`/eleitores/${eleitor.id}/editar`)}>
                    <IonIcon slot="start" icon={createOutline} aria-hidden="true" />
                    Editar
                  </IonButton>
                  <IonButton size="small" fill="clear" color="danger" onClick={() => setParaExcluir(eleitor)}>
                    <IonIcon slot="start" icon={trashOutline} aria-hidden="true" />
                    Excluir
                  </IonButton>
                </div>
              </IonCardContent>
            </IonCard>
          ))}
        </div>

        <IonAlert
          isOpen={paraExcluir !== null}
          header="Excluir eleitor"
          message={
            paraExcluir
              ? `Excluir ${paraExcluir.nome}? Esta ação não pode ser desfeita.`
              : 'Deseja excluir este eleitor?'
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

export default EleitoresPage;
