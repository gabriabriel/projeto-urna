import { IonCard, IonCardContent, IonContent, IonPage, IonSearchbar, IonSpinner } from '@ionic/react';
import { useState } from 'react';

import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import { usePartidos } from '../hooks/usePartidos';
import { apiErrorMessage } from '../services/api';

const PartidosPage: React.FC = () => {
  const { data: partidos, isLoading, isError, error, refetch } = usePartidos();
  const [busca, setBusca] = useState('');

  const termo = busca.trim().toLowerCase();
  const filtrados = (partidos ?? []).filter((partido) =>
    [partido.sigla, partido.nome, String(partido.numero)].some((valor) => valor.toLowerCase().includes(termo)),
  );

  return (
    <IonPage>
      <AppHeader titulo="Partidos" defaultHref="/inicio" />

      <IonContent className="ion-padding pagina-conteudo">
        <div className="pagina-topo">
          <div>
            <h1>Partidos</h1>
            <p>Legendas registradas no TSE. A lista é somente leitura.</p>
          </div>
        </div>

        <IonSearchbar
          value={busca}
          onIonInput={(evento) => setBusca(evento.detail.value ?? '')}
          placeholder="Buscar por sigla, nome ou número"
          debounce={250}
        />

        {isLoading && (
          <div className="estado-vazio">
            <IonSpinner name="crescent" />
            <p>Carregando partidos…</p>
          </div>
        )}

        {isError && <EstadoErro mensagem={apiErrorMessage(error)} aoTentarNovamente={() => void refetch()} />}

        {!isLoading && !isError && filtrados.length === 0 && (
          <EstadoVazio titulo="Nenhum partido encontrado" descricao="Tente outro termo de busca." />
        )}

        <div className="lista-cartoes">
          {filtrados.map((partido) => (
            <IonCard key={partido.id} className="cartao-registro">
              <IonCardContent>
                <div className="registro-topo">
                  <div>
                    <h2 className="registro-titulo">
                      {partido.sigla} — {partido.numero}
                    </h2>
                    <p className="registro-subtitulo">{partido.nome}</p>
                  </div>
                </div>
              </IonCardContent>
            </IonCard>
          ))}
        </div>
      </IonContent>

      <AppFooter />
    </IonPage>
  );
};

export default PartidosPage;
