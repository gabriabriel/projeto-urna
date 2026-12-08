# Projeto Urna — Front-end

Aplicativo mobile (Ionic React + Capacitor) para o **Sistema de Simulação de Eleição Eletrônica**.
Consome a API REST do back-end Spring Boot (`projeto-urna`) e apresenta funcionalidades
diferentes conforme o perfil autenticado: **Chefe da Seção**, **Eleitor** e **Candidato**
(eleitor com candidatura).

## Stack

- Ionic React 9 + React 19 + TypeScript
- Vite 8
- Capacitor 9 (Android)
- TanStack Query, Zustand, Axios
- React Hook Form + Zod
- Vitest + Testing Library + Playwright

## Requisitos

- Node.js 20+ (testado com 24) e npm 10+
- Back-end `projeto-urna` rodando em `http://localhost:8083`
- Para gerar o APK: Android Studio + JDK 17+

## Como rodar

### 1. Back-end

O back-end de demonstração roda com **H2 em memória** e semeia automaticamente:

- Chefe da Seção: **`chefe` / `admin123`**
- Partidos registrados no TSE

```powershell
cd ..\projeto-urna
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

A API sobe em `http://localhost:8083`. O Swagger fica em
`http://localhost:8083/swagger-ui.html`.

> O H2 é em memória: ao reiniciar o back-end, os dados cadastrados são perdidos. Isso é
> intencional para a demonstração. O CORS está liberado para o app Ionic/Capacitor.

### 2. Front-end

```powershell
npm install
Copy-Item .env.example .env   # ajuste VITE_API_URL se necessário
npm run dev
```

O app abre em `http://localhost:5173`.

### URL da API por ambiente

| Ambiente | `VITE_API_URL` |
| --- | --- |
| Navegador / `npm run dev` | `http://localhost:8083` |
| Emulador Android | `http://10.0.2.2:8083` |
| Celular físico na mesma rede Wi-Fi | `http://<IP-DA-SUA-MAQUINA>:8083` |
| Celular em rede móvel (sem Wi-Fi) | URL do túnel, ex.: `https://xxxx.ngrok-free.app` |

> Para o celular físico, o firewall do Windows precisa permitir a porta 8083 e o aparelho
> deve estar na mesma rede (Wi-Fi ou hotspot do PC). Sem isso, use um túnel:
> `ngrok http 8083` e gere o app com a URL HTTPS do túnel.

## Funcionalidades

### Chefe da Seção

- **Eleitores**: listar, buscar, cadastrar, editar e excluir (com validação de CPF e título).
- **Candidatos**: cadastrar/editar/excluir candidaturas por eleição, cargo, partido e número.
- **Partidos**: consultar as legendas registradas no TSE.
- **Eleições**: criar, editar, excluir, abrir e encerrar a votação, ver a situação e as
  candidaturas por cargo.
- **Apuração**: acompanhar a votação em tempo real e consultar o resultado final.

### Eleitor

- **Votar**: escolhe a eleição aberta e vota em cada cargo com teclado numérico, no fluxo de
  duas etapas da urna (`registro` → conferência → `confirmação`).
- **Apuração**: acompanha a parcial (atualizada a cada 10 s) e o resultado final.

### Candidato

O candidato é um `ELEITOR` com candidatura. Ele vota normalmente e, na apuração, o back-end
mostra **apenas o cargo da própria candidatura**.

### Regras e erros tratados

- Falha de autenticação: 401 desloga e volta ao login.
- Falha de API/offline: mensagem amigável e botão "Tentar novamente".
- Eleição fechada: a votação bloqueia o fluxo e explica o status.
- Voto duplicado: 409 é tratado como "você já votou neste cargo" e o fluxo continua.
- Não encontrado: 404 exibe o estado de erro da tela.
- Conflitos de cadastro (CPF, título, login, número de candidato): mensagem do back-end no formulário.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm run build` | Type-check + build de produção em `dist/` |
| `npm run preview` | Pré-visualiza o build |
| `npm run lint` | ESLint + Prettier + type-check dos testes e2e |
| `npm run test:unit` | Testes unitários (Vitest) |
| `npm run test:e2e` | Testes end-to-end (Playwright); o back-end precisa estar rodando em `http://localhost:8083` |

## Android (APK)

```powershell
# Um comando: build web + cap sync + gradle + cópia para apk/
./scripts/gerar-apk.ps1 -ApiUrl https://projeto-urna-api.onrender.com
```

Manual, se preferir:

```powershell
# 1. Build web apontando para a API acessível pelo celular
$env:VITE_API_URL = "http://192.168.1.37:8083"
npm run build

# 2. Sincronizar com o projeto nativo
npx cap sync android

# 3. Gerar o APK de debug
cd android
./gradlew assembleDebug
```

O APK fica em `android/app/build/outputs/apk/debug/app-debug.apk` e a cópia pronta para
download está versionada no repositório em **`apk/projeto-urna-debug.apk`**.

O APK já gerado neste repositório aponta para `http://192.168.1.37:8083` (Wi-Fi local).
Para o celular acessar a API, a porta 8083 precisa estar liberada no firewall do Windows
(execute em um PowerShell **como administrador**):

```powershell
netsh advfirewall firewall add rule name="Projeto Urna API 8083" dir=in action=allow protocol=TCP localport=8083 profile=private,domain
```

> A URL é "assada" no build. Se o IP da máquina mudar, gere o APK novamente com o novo
> `VITE_API_URL`. Para usar em rede móvel (4G), suba a API na nuvem e gere com a URL HTTPS
> pública (veja a seção **Deploy na nuvem** do README do back-end) — assim não depende de
> Wi-Fi, firewall nem do PC ligado.
> Para instalar: `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`.

## Entrega

- **Repositório:** https://github.com/breno-freitas/projeto-urna-frontend
- **APK (GitHub):** [`apk/projeto-urna-debug.apk`](apk/projeto-urna-debug.apk) — versão 1.0.0 (debug assinado)
- **APK (Google Drive):** https://drive.google.com/open?id=1g5Rp0S0pva8aK9xsVD4SEjw1ya_KUgs7
- **Prints:** [`docs/prints`](docs/prints)
- **Checklist e links da entrega:** [`docs/ENTREGA.md`](docs/ENTREGA.md)

Credenciais de demonstração: **`chefe` / `admin123`**. Eleitores e candidatos são criados pelo Chefe.

## Telas

Prints gerados pelo próprio app em execução (dados reais da API): `docs/prints/`.

| Arquivo | Tela |
| --- | --- |
| `01-login.png` | Login |
| `02-inicio-chefe.png` | Início do Chefe da Seção |
| `03-eleitores.png` | Eleitores |
| `04-eleicoes.png` | Eleições |
| `05-eleicao-detalhe.png` | Detalhe da eleição e candidaturas |
| `06-apuracao.png` | Apuração parcial |
| `07-votar.png` | Escolha da eleição aberta |
| `08-votacao.png` | Urna com teclado numérico |

Para regenerar (back-end e `npm run dev` rodando):

```powershell
node scripts/capturar-telas.mjs
```

## Organização do projeto

```
src/
├── services/   # Comunicação com a API (axios, interceptors, JWT e endpoints)
├── pages/      # Telas por perfil (auth, chefe, eleitor, apuração)
├── components/ # Componentes reutilizáveis (formulários, estados, header/footer)
├── stores/     # Estado global (Zustand)
├── hooks/      # Hooks de dados (TanStack Query) e utilitários
├── lib/        # Ambiente, formatação, progresso local da votação
├── types/      # Tipos do domínio (Cargo, Perfil, StatusEleicao, DTOs)
└── theme/      # Tema e estilos compartilhados do Ionic
```

## API consumida

| Serviço | Endpoints |
| --- | --- |
| `authService` | `POST /auth/login`, `GET /auth/me` |
| `eleitoresService` | `GET/POST/PUT/DELETE /eleitores` |
| `candidatosService` | `GET/POST/PUT/DELETE /candidatos` |
| `partidosService` | `GET /partidos` |
| `eleicoesService` | `GET/POST/PUT/DELETE /eleicoes`, `/situacao`, `/abertura`, `/encerramento` |
| `votacaoService` | `GET .../cargos/{cargo}/candidatos`, `POST .../voto/registro`, `POST .../voto/confirmacao` |
| `apuracaoService` | `GET /apuracao/eleicoes/{id}/parcial`, `GET /apuracao/eleicoes/{id}/resultado` |

## Perfis e funcionalidades

| Perfil | Funcionalidades |
| --- | --- |
| Chefe da Seção | CRUD de eleitores e candidatos; consulta de partidos; criar/abrir/encerrar eleição; apuração |
| Eleitor | Votar uma vez por cargo; acompanhar apuração e resultado |
| Candidato | Tudo de eleitor + apuração restrita ao próprio cargo |

## Integrantes

Os nomes do grupo ficam em `src/lib/integrantes.ts` e aparecem na tela **Integrantes** e no
rodapé do app.

## Documentação

Guia de desenvolvimento (branches por princípio SOLID, componentes, fases e checklist de
entrega): [`docs/DESENVOLVIMENTO_FRONTEND.md`](docs/DESENVOLVIMENTO_FRONTEND.md).
