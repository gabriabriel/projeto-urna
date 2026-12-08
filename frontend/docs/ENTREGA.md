# Entrega — Projeto Urna (front-end)

Documento de entrega das **fases 6 (build/APK)** e **7 (entrega)** do plano em
[`DESENVOLVIMENTO_FRONTEND.md`](./DESENVOLVIMENTO_FRONTEND.md).

## Links

| Item | Link |
| --- | --- |
| Front-end (Ionic React) | https://github.com/breno-freitas/projeto-urna-frontend |
| Back-end (Spring Boot) | https://github.com/gabriabriel/projeto-urna |
| APK de debug (GitHub) | https://github.com/breno-freitas/projeto-urna-frontend/raw/main/apk/projeto-urna-debug.apk |
| APK (Google Drive) | https://drive.google.com/open?id=1g5Rp0S0pva8aK9xsVD4SEjw1ya_KUgs7 |
| Prints das telas | [`prints/`](./prints) |

## APK

- **Versão:** 1.0.0 (versionCode 2), APK de **debug assinado** — instalável sem Android Studio.
- **API configurada no build:** `http://192.168.1.37:8083` (Wi-Fi local, perfil `dev`).
- **Arquivo:** `apk/projeto-urna-debug.apk`
- **Tamanho:** 5.643.093 bytes (~5,6 MB)
- **SHA-256:** `16517144d8a2af981a6304e61cb8689b67ad622ed78726001981fbefb5c3118b`

### Instalar no celular

1. Baixe o APK pelo link do GitHub ou do Drive **no próprio celular**.
2. Autorize "instalar apps de fontes desconhecidas" para o navegador/gerenciador de arquivos.
3. Abra o APK e instale.

Ou, com o celular no USB e depuração ativada:

```powershell
adb install -r apk/projeto-urna-debug.apk
```

> O APK aponta para a API na rede local. O celular precisa estar no mesmo Wi-Fi e a porta
> 8083 liberada no firewall do Windows (veja o README). Para regenerar com outra URL:
> `./scripts/gerar-apk.ps1 -ApiUrl https://sua-api.exemplo.com`.

## Credenciais

| Perfil | Login | Senha |
| --- | --- | --- |
| Chefe da Seção | `chefe` | `admin123` |
| Eleitor/Candidato | criados pelo Chefe | — |

O back-end de demonstração usa o perfil `dev` (H2 em memória): ao reiniciar, volta a
`chefe`/`admin123` + 30 partidos.

## Checklist do enunciado

| Requisito | Situação | Evidência |
| --- | --- | --- |
| Link do repositório Git | ✅ | links acima |
| README com instruções | ✅ | [`README.md`](../README.md) |
| APK gerado e instalado | ✅ gerado (instalação pelo link) | seção APK |
| Tela com integrantes | ✅ | `IntegrantesPage` + prints |
| Login (Chefe e Eleitor) | ✅ | `LoginPage`, e2e |
| Navegação entre telas | ✅ | rotas em `App.tsx`, e2e |
| Funcionalidades por perfil | ✅ | `RotaProtegida`, menus |
| Cadastro pelo Chefe | ✅ | `EleitoresPage`, `CandidatosPage`, `PartidosPage` |
| Abertura da eleição | ✅ | `EleicaoDetalhePage` |
| Votação por eleitor | ✅ | `VotacaoPage`, e2e |
| Acompanhamento da votação | ✅ | `ApuracaoPage` |
| Visualização dos resultados | ✅ | `ApuracaoDetalhePage` |
| Integração real com a API | ✅ | `src/services/*`, e2e (sem mocks) |
| Tratamento de erros | ✅ | `apiErrorMessage`, 401/404/409/422 |
| SOLID documentado | ✅ | seção 2 do guia + histórico de commits |

## Verificação

```powershell
npm run build
npm run lint
npm run test:unit
npm run test:e2e   # back-end em http://localhost:8083
```

Resultados na entrega: build, lint e unitários passando; Playwright **3/3**
(`e2e/fluxo-completo.spec.ts`), incluindo a regressão de **dois eleitores votando no
mesmo cargo** no mesmo aparelho.

## Prints

Os oito prints em [`prints/`](./prints) foram gerados pelo app real
(`node scripts/capturar-telas.mjs`), com dados vindos da API.

## Observações

- A URL da API é "assada" no build; trocar de rede exige regerar o APK
  (`scripts/gerar-apk.ps1`).
- Para uso em rede móvel (4G), o back-end pode ser publicado na nuvem (Render) — o
  repositório já tem `Dockerfile` e `render.yaml`; depois basta gerar o APK com a URL HTTPS.
