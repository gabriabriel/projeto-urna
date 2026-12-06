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

- Node.js 20+ (testado com 24)
- npm 10+
- Back-end `projeto-urna` rodando (Spring Boot em `http://localhost:8080`)
- Para gerar o APK: Android Studio + JDK 17+

## Como rodar

```bash
npm install
cp .env.example .env      # ajuste VITE_API_URL se necessário
npm run dev
```

O app abre em `http://localhost:5173`.

### URL da API por ambiente

| Ambiente | `VITE_API_URL` |
| --- | --- |
| Navegador / `npm run dev` | `http://localhost:8080` |
| Emulador Android | `http://10.0.2.2:8080` |
| Celular físico | `http://<IP-DA-SUA-MAQUINA>:8080` (mesma rede Wi-Fi) |

> O back-end precisa liberar CORS e o firewall do Windows deve permitir a porta 8080
> para o celular acessar a API.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm run build` | Type-check + build de produção em `dist/` |
| `npm run preview` | Pré-visualiza o build |
| `npm run lint` | ESLint + Prettier + type-check dos testes e2e |
| `npm run test:unit` | Testes unitários (Vitest) |
| `npm run test:e2e` | Testes end-to-end (Playwright) |

## Android (APK)

```bash
# 1. Build web apontando para a API da sua máquina
$env:VITE_API_URL = "http://192.168.0.15:8080"
npm run build

# 2. Sincronizar com o projeto nativo
npx cap sync android

# 3. Abrir no Android Studio
npx cap open android
```

No Android Studio: **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
O APK fica em `android/app/build/outputs/apk/debug/app-debug.apk`.

## Organização do projeto

```
src/
├── services/   # Comunicação com a API (axios, interceptors, JWT)
├── pages/      # Telas por perfil (auth, chefe, eleitor, candidato, shared)
├── components/ # Componentes reutilizáveis
├── stores/     # Estado global (Zustand)
├── hooks/      # Hooks customizados
├── lib/        # Utilitários e configuração de ambiente
├── types/      # Tipos do domínio (Cargo, Perfil, StatusEleicao...)
└── theme/      # Variáveis de tema do Ionic
```

Guia completo de desenvolvimento (branches por princípio SOLID, componentes,
fases e checklist de entrega): [`docs/DESENVOLVIMENTO_FRONTEND.md`](docs/DESENVOLVIMENTO_FRONTEND.md).

## Perfis e funcionalidades

| Perfil | Funcionalidades |
| --- | --- |
| Chefe da Seção | CRUD de eleitores, candidatos e partidos; criar eleição; abrir/encerrar votação |
| Eleitor | Consultar candidatos, votar (uma vez por cargo), acompanhar apuração e resultado |
| Candidato | Tudo de eleitor + acompanhamento restrito ao próprio cargo |

## Integrantes

> Preencher com os nomes do grupo (também aparece na tela "Integrantes" do app).
