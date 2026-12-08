# Guia de Desenvolvimento — Front-end (Ionic React)

Documento de apoio do repositório `projeto-urna-frontend`, alinhado ao enunciado do
trabalho de Front-end (Ionic + consumo da API do back-end `projeto-urna`).

- **Stack:** Ionic React + Capacitor + Vite + TypeScript
- **Back-end:** Spring Boot 3.3 + MySQL + JWT
- **Entrega:** repositório Git, README, APK Android e tela de integrantes

---

## 1. Inicialização do projeto

O scaffold já foi feito com o starter `blank` do Ionic (React + Vite + Capacitor).
Comandos usados (referência):

```bash
npx @ionic/cli start projeto-urna-frontend blank --type=react --no-git
npm install @tanstack/react-query zustand react-hook-form @hookform/resolvers zod axios date-fns
npm install @capacitor/preferences @capacitor/android
npm install -D @tanstack/eslint-plugin-query
npx cap add android
```

Estrutura resultante:

```
projeto-urna-frontend/
├── android/                 # Projeto nativo gerado pelo Capacitor
├── src/
│   ├── pages/               # Telas
│   ├── components/          # Componentes reutilizáveis
│   ├── services/            # Comunicação com a API
│   ├── stores/              # Estado global (Zustand)
│   ├── hooks/               # Hooks customizados
│   ├── lib/                 # Utilitários e ambiente (env.ts)
│   ├── types/               # Tipos do domínio
│   └── theme/               # Tema do Ionic
├── capacitor.config.ts
├── vite.config.ts
└── docs/
```

---

## 2. Branches por princípio SOLID

Estratégia: uma branch por princípio, integrada na `main` via Pull Request e
`git merge --squash` (histórico da `main` limpo, um commit por entrega).

| Branch | Princípio | Escopo |
| --- | --- | --- |
| `feat/auth-service` | SRP — Single Responsibility | Serviço de autenticação isolado: login, logout, leitura do JWT. Não conhece votação/cadastro. |
| `feat/cadastro-eleitor` | OCP — Open/Closed | Cadastro de eleitores/candidatos/partidos. Novas validações entram sem alterar as existentes. |
| `feat/votacao-flow` | LSP — Liskov Substitution | Fluxo de votação para eleitor e candidato: o mesmo contrato de tela, comportamento por perfil. |
| `feat/apuracao-charts` | DIP — Dependency Inversion | Gráficos/consulta de apuração dependem de uma interface de dados, não do axios diretamente. |
| `feat/cors-ionic` | ISP — Interface Segregation | Configuração de CORS/rede separada da lógica de API (config do Capacitor + serviços enxutos). |
| `main` | — | Integração. Só recebe código revisado. |

Fluxo:

```bash
git checkout main
git checkout -b feat/auth-service
# ... commits pequenos ...
git checkout main
git merge --squash feat/auth-service
git commit -m "feat(auth): servico de autenticacao com JWT"
git branch -d feat/auth-service
git push origin main
```

> **Estado das branches no repositório:** cada fase foi desenvolvida na branch indicada e
> integrada à `main` com `git merge --squash`; depois do merge as branches foram apagadas.
> A única mantida no remoto é `feat/auth-service`, como exemplo do fluxo. O histórico da
> `main` tem um commit por entrega.

Convenção de commits: **Conventional Commits** (`feat:`, `fix:`, `test:`, `docs:`, `chore:`).

---

## 3. Componentes

### 3.1 UI / reutilizáveis

| Componente | Base | Responsabilidade |
| --- | --- | --- |
| `AppHeader` | `IonHeader` + `IonToolbar` + `IonTitle` | Cabeçalho padrão; botão voltar e título por tela |
| `AppFooter` | `IonFooter` + `IonToolbar` | Rodapé com nomes dos integrantes |
| `FormField` | `IonInput` + `IonLabel` | Input com label, mensagem de erro e máscara |
| `FormSelect` | `IonSelect` + `IonSelectOption` | Seleção de cargo/turno/partido com validação |
| `PrimaryButton` | `IonButton` | Botão com estado de loading e disabled |
| `EmptyState` | `IonIcon` + texto | “Nenhum registro encontrado” |
| `ErrorState` | `IonIcon` + `PrimaryButton` | Erro de API com ação “Tentar novamente” |
| `LoadingState` | `IonSpinner` | Carregamento centralizado |
| `CandidatoCard` | `IonCard` | Número, nome, partido e cargo do candidato |
| `CandidatoListItem` | `IonItem` | Versão compacta para listas |
| `TecladoNumerico` | componentes próprios | Teclado 0–9, corrige e confirma (fluxo da urna) |
| `NumeroDisplay` | próprio | Exibe os dígitos digitados no padrão da urna |
| `PerfilBadge` | `IonBadge` | Identifica o perfil logado |
| `StatusEleicaoBadge` | `IonBadge` | AGENDADA / ABERTA / ENCERRADA |
| `ResultadoBar` | próprio | Barra de votos/percentual por candidato |
| `ConfirmDialog` | `IonAlert` | Confirmações destrutivas (excluir, encerrar eleição) |
| `AppToast` | `IonToast` | Mensagens de sucesso/erro |
| `PerfilGuard` | rota/container | Bloqueia telas por perfil (`CHEFE_SECAO` / `ELEITOR`) |

### 3.2 Páginas

**Autenticação**
- `LoginPage` — login/senha → `POST /auth/login`, guarda JWT e redireciona por perfil.
- `EsqueciSenhaPage` — opcional (o back-end não possui essa rota; pode ser apenas informativa).

**Chefe da Seção**
- `ChefeDashboardPage` — status da eleição e atalhos.
- `EleitoresPage` — listar/criar/editar/excluir eleitores.
- `CandidatosPage` — listar/criar/editar/excluir candidatos (com partido e cargo).
- `PartidosPage` — listar partidos (dados já vêm das migrations do back-end).
- `EleicoesPage` — criar eleição, abrir e encerrar votação, ver situação.

**Eleitor**
- `EleitorHomePage` — cargos disponíveis para votar.
- `VotacaoPage` — candidatos do cargo + teclado numérico + confirmação em 2 etapas.
- `VotoConfirmadoPage` — comprovante visual de voto computado.
- `ApuracaoPage` — parcial em tempo real (gráficos/barras).
- `ResultadoPage` — resultado final após encerramento.

**Candidato**
- `CandidatoHomePage` — atalho para o próprio cargo.
- `CandidatoApuracaoPage` — parcial restrita ao cargo do candidato.

**Compartilhadas**
- `IntegrantesPage` — nomes do grupo (obrigatório pelo enunciado).
- `NotFoundPage` — rota inexistente / recurso não encontrado.

### 3.3 Hooks

| Hook | Responsabilidade |
| --- | --- |
| `useAuth` | Sessão, login, logout, usuário logado e perfil. |
| `useApiQuery` | Wrapper do TanStack Query com retry e mensagens de erro padronizadas. |
| `useToast` | Abre toasts de sucesso/erro. |
| `useCpf` | Máscara e validação de CPF. |
| `useTituloEleitor` | Máscara/validação do título de eleitor. |
| `useNumeroCandidato` | Regra do número (começa com o número do partido). |
| `useBackButton` | Trata o botão voltar do Android (`@capacitor/app`). |
| `useEleicaoAtual` | Eleição em andamento e status (com polling). |

### 3.4 Serviços

| Serviço | Endpoints |
| --- | --- |
| `authService` | `POST /auth/login`, `GET /auth/me` |
| `eleitorService` | `GET/POST/PUT/DELETE /eleitores` |
| `candidatoService` | `GET/POST/PUT/DELETE /candidatos` |
| `partidoService` | `GET /partidos` |
| `eleicaoService` | `GET/POST/PUT/DELETE /eleicoes`, `/situacao`, `/abertura`, `/encerramento` |
| `votacaoService` | `GET /votacao/eleicoes/{id}/cargos/{cargo}/candidatos`, `POST .../voto/registro`, `POST .../voto/confirmacao` |
| `apuracaoService` | `GET /apuracao/eleicoes/{id}/parcial`, `GET /apuracao/eleicoes/{id}/resultado` |

> `src/services/api.ts` já concentra axios, injeção do JWT e normalização de erros.

---

## 4. Integração com a API

### 4.1 Ambiente

`VITE_API_URL` define a URL base (ver `.env.example`). O APK precisa ser gerado com
a URL da máquina na rede local:

```powershell
$env:VITE_API_URL = "http://192.168.0.15:8083"
npm run build
npx cap sync android
```

### 4.2 Autenticação

- Login em `POST /auth/login` devolve o token JWT (validade de 2h no back-end).
- Token salvo com `@capacitor/preferences` (chave `urna.token`).
- `api.ts` injeta `Authorization: Bearer <token>` em toda requisição.
- Em `401`, o handler registrado por `onUnauthorized()` desloga e volta ao login.

### 4.3 CORS no back-end

O WebView do Android roda em `https://localhost`, então as chamadas ao IP da máquina
são cross-origin. No Spring Boot, configurar CORS liberando a origem do app
(ou `*` durante a apresentação):

```java
@Bean
CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.addAllowedOriginPattern("*");
    config.addAllowedMethod("*");
    config.addAllowedHeader("*");
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    return source;
}
```

E registrar no `SecurityConfig` com `http.cors(Customizer.withDefaults())`.

### 4.4 HTTP no Android

`capacitor.config.ts` já define `server.cleartext: true` e
`android.allowMixedContent: true` para permitir `http://<IP>:8083` no APK.

### 4.5 Perfis

| Perfil | Acesso |
| --- | --- |
| `CHEFE_SECAO` | Todas as rotas de administração (CRUD, abrir/encerrar) |
| `ELEITOR` | Votação, acompanhamento e resultado |
| Candidato | É um `ELEITOR` com candidatura: acompanha apenas o próprio cargo |

A regra “candidato só vê o próprio cargo” é decidida pelos dados da API
(não existe perfil `CANDIDATO` no back-end).

---

## 5. Fases de desenvolvimento

### Fase 1 — Estrutura base (branch `feat/auth-service`)
1. Revisar `capacitor.config.ts`, `vite.config.ts` e `tsconfig.json` (já criados).
2. `src/services/authService.ts` com login e `me`.
3. `src/stores/authStore.ts` (Zustand) + `useAuth`.
4. `LoginPage` com React Hook Form + Zod.
5. Testar com o usuário inicial do back-end: `chefe` / `admin123`.
6. Merge squash na `main`.

### Fase 2 — API e perfis (branch `feat/cors-ionic`)
1. CORS no back-end e `api.ts` (já pronto).
2. `onUnauthorized` ligado ao `authStore` (logout automático).
3. Rotas protegidas por perfil + redirecionamento pós-login.
4. Layouts: `ChefeDashboardPage` e `EleitorHomePage`.
5. Testar login dos dois perfis.

### Fase 3 — Cadastro e eleição (branch `feat/cadastro-eleitor`)
1. `EleitoresPage`: listar, criar, editar e excluir.
2. `CandidatosPage` com partido e cargo; `PartidosPage` (somente leitura).
3. `EleicoesPage`: criar eleição (data, turno, horários) e abrir/encerrar.
4. Validações de CPF, título, número do candidato (Zod).
5. Tratar `409` (duplicidade) e `422` (regra de negócio).

### Fase 4 — Votação (branch `feat/votacao-flow`)
1. `VotacaoPage`: lista candidatos por cargo + `TecladoNumerico`.
2. Fluxo: digitar número → validar candidato → `voto/registro` → `voto/confirmacao`.
3. `VotoConfirmadoPage` com haptics e toast.
4. Tratar: eleição fechada (`422`), voto repetido (`409`), dados não encontrados (`404`).

### Fase 5 — Apuração e resultado (branch `feat/apuracao-charts`)
1. `ApuracaoPage` com parcial por cargo (polling de 10s).
2. `ResultadoPage` com total, percentual e mais votado.
3. `CandidatoApuracaoPage` restrita ao cargo do candidato.
4. Gráficos com `recharts` (ou barras próprias) e estado vazio.

### Fase 6 — Build e APK
1. `VITE_API_URL` com o IP da máquina.
2. `npm run build && npx cap sync android`.
3. Android Studio → Build APK.
4. Instalar no celular, testar na rede local.

### Fase 7 — Entrega
1. README atualizado (execução, IP, APK).
2. Repositório no GitHub com as branches documentadas.
3. APK + prints dos fluxos.

---

## 6. Checklist do enunciado

- [x] Link do repositório Git — https://github.com/breno-freitas/projeto-urna-frontend
- [x] README com instruções de execução
- [x] APK gerado e disponibilizado (instalação pelo link do [`ENTREGA.md`](ENTREGA.md))
- [x] Tela com os nomes dos integrantes
- [x] Login funcionando (Chefe e Eleitor)
- [x] Navegação entre telas
- [x] Funcionalidades diferentes por perfil
- [x] Cadastro realizado pelo Chefe (eleitores, candidatos, partidos)
- [x] Abertura da eleição
- [x] Votação por Eleitor (teclado/confirmação)
- [x] Acompanhamento da evolução da votação
- [x] Visualização dos resultados
- [x] Integração real com a API (sem dados mockados)
- [x] Tratamento de erros (401, falha de rede, eleição fechada, voto repetido, 404)
- [x] Princípios SOLID documentados nas branches (seção 2; branches integradas por squash)

---

## 7. Dicas

- **Sem mocks:** todo dado exibido deve vir da API.
- **Erros:** use `apiErrorMessage()` para mostrar a mensagem do back-end.
- **Estados:** sempre prever carregando, vazio, erro e sucesso.
- **Acessibilidade:** labels nos inputs, contraste alto e fontes grandes na votação.
- **Android:** testar o botão voltar e o teclado sobrepondo o conteúdo.
- **Cache:** TanStack Query já evita refetch desnecessário; use `refetchInterval`
  apenas nas telas de apuração.

---

## 8. Estado da implementação (fases 1–7)

O plano acima é o roteiro; esta seção registra o que está de fato no repositório.

### Arquivos por camada

| Camada | Arquivos |
| --- | --- |
| Serviços | `authService`, `eleitoresService`, `partidosService`, `candidatosService`, `eleicoesService`, `votacaoService`, `apuracaoService` |
| Hooks de dados | `useEleitores`, `usePartidos`, `useCandidatos`, `useEleicoes`, `useVotacao`, `useApuracao`, `useToast` |
| Componentes | `AppHeader`, `AppFooter`, `AppToast`, `CampoTexto`, `CampoSelect`, `EstadoVazio`, `EstadoErro`, `StatusEleicaoBadge`, `RotaProtegida`, `SessaoProvider`, `TelaCarregando` |
| Páginas | `LoginPage`, `InicioPage`, `IntegrantesPage`, `NotFoundPage`, `EleitoresPage`, `EleitorFormPage`, `PartidosPage`, `CandidatosPage`, `CandidatoFormPage`, `EleicoesPage`, `EleicaoFormPage`, `EleicaoDetalhePage`, `VotarPage`, `VotacaoPage`, `VotoConfirmadoPage`, `ApuracaoPage`, `ApuracaoDetalhePage` |
| Utilitários | `lib/env.ts`, `lib/formato.ts` (CPF, título, data, hora, percentual), `lib/votacaoLocal.ts` (progresso da votação em `sessionStorage`) |

Os nomes planejados na seção 3 (`FormField`, `EmptyState`, `ResultadoPage`, …) foram
implementados como `CampoTexto`, `EstadoVazio`, `ApuracaoDetalhePage` etc.

### Decisões de implementação

- **Votação em duas etapas:** `registro` apenas devolve o resumo; `confirmacao` grava.
  O progresso por cargo fica em `sessionStorage` para retomar o fluxo, mas a fonte da
  verdade continua sendo o `409` do back-end para voto repetido.
- **Apuração:** a mesma tela serve parcial e final (`ApuracaoDetalhePage`), escolhendo o
  endpoint pelo status da eleição. Parcial atualiza a cada 10 s; final não faz polling.
- **Gráficos:** barras em CSS acessíveis (sem dependência nova), com percentual e votos
  em texto.
- **Candidato:** não existe perfil `CANDIDATO` no back-end; o candidato é um `ELEITOR`
  e a apuração restrita ao próprio cargo é aplicada pelo back-end (403 nos demais).

### Testes

- Unitários: `npm run test:unit` (Vitest).
- End-to-end: `npm run test:e2e` (Playwright). O teste `e2e/fluxo-completo.spec.ts`
  exercita o fluxo real contra o back-end em `http://localhost:8083`: o Chefe cria a
  eleição e as candidaturas pela interface, abre a votação, o Eleitor vota pelo teclado
  numérico e a apuração é conferida. **O back-end precisa estar rodando.**
- Verificação rápida da API: o README lista os endpoints e credenciais de demonstração.

### APK

`android/app/build/outputs/apk/debug/app-debug.apk` gerado com
`VITE_API_URL=http://192.168.1.37:8083` (Wi-Fi local, perfil `dev` do back-end na 8083).
A cópia pronta para download fica em `apk/projeto-urna-debug.apk` (versionada no repositório).
Para regenerar com outro endereço, veja a seção **Android (APK)** do README.

### Fases 6 e 7 — entrega

- **Build reproduzível:** `scripts/gerar-apk.ps1 -ApiUrl <url>` executa `npm run build`,
  `npx cap sync android`, `gradlew assembleDebug` e copia o resultado para
  `apk/projeto-urna-debug.apk`.
- **APK 1.0.0 (versionCode 2)**, debug assinado, versionado no repositório e publicado no
  Google Drive; o nome exibido no Android é **Projeto Urna**.
- **Prints:** oito telas reais em `docs/prints/`.
- **Entrega consolidada:** [`docs/ENTREGA.md`](ENTREGA.md) reúne links, credenciais,
  checklist do enunciado e resultados dos testes.
- **Nuvem:** o back-end já tem `Dockerfile` e `render.yaml`; para rede móvel, basta gerar o
  APK com a URL HTTPS pública.
