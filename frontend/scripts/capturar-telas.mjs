/**
 * Gera prints das telas principais para a documentação.
 *
 * Requer o back-end em http://localhost:8083 e o front-end em http://localhost:5173.
 * Uso: node scripts/capturar-telas.mjs
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const APP = process.env.APP_URL ?? 'http://localhost:5173';
const API = process.env.E2E_API_URL ?? 'http://localhost:8083';
const DESTINO = 'docs/prints';

await mkdir(DESTINO, { recursive: true });

const navegador = await chromium.launch();
const contexto = await navegador.newContext({
  viewport: { width: 412, height: 915 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const pagina = await contexto.newPage();

async function entrar(login, senha) {
  await pagina.goto(`${APP}/login`);
  await pagina.getByPlaceholder('Seu login').fill(login);
  await pagina.getByPlaceholder('Sua senha').fill(senha);
  await pagina.getByRole('button', { name: 'Entrar' }).click();
  await pagina.waitForURL(/\/inicio$/);
}

async function salvar(nome) {
  await pagina.waitForTimeout(400);
  await pagina.screenshot({ path: `${DESTINO}/${nome}.png`, fullPage: true });
  console.log(`salvo: ${DESTINO}/${nome}.png`);
}

/** Cria um eleitor de demonstração para a tela de votação. */
async function criarEleitorDemo() {
  const login = await pagina.request.post(`${API}/auth/login`, {
    data: { login: 'chefe', senha: 'admin123' },
  });
  const { token } = await login.json();
  const sufixo = Date.now().toString().slice(-7);
  const criado = await pagina.request.post(`${API}/eleitores`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      nome: `Eleitor Demonstração ${sufixo}`,
      login: `demo${sufixo}`,
      senha: 'senha123',
      tituloEleitor: `9${sufixo}00000`.slice(0, 12).padEnd(12, '0'),
      cpf: `7${sufixo}0000`.slice(0, 11).padEnd(11, '0'),
    },
  });
  const corpo = await criado.json();
  return corpo.login;
}

await pagina.goto(`${APP}/login`);
await pagina.getByPlaceholder('Seu login').waitFor();
await salvar('01-login');

await entrar('chefe', 'admin123');
await salvar('02-inicio-chefe');

await pagina.goto(`${APP}/eleitores`);
await pagina.getByRole('heading', { name: 'Eleitores' }).waitFor();
await salvar('03-eleitores');

await pagina.goto(`${APP}/eleicoes`);
await pagina.getByRole('heading', { name: 'Eleições' }).waitFor();
await salvar('04-eleicoes');

// Usa a primeira eleição aberta; se não houver, só as telas do Chefe são capturadas.
const loginApi = await pagina.request.post(`${API}/auth/login`, {
  data: { login: 'chefe', senha: 'admin123' },
});
const { token } = await loginApi.json();
const resposta = await pagina.request.get(`${API}/eleicoes?status=ABERTA`, {
  headers: { Authorization: `Bearer ${token}` },
});
const eleicoes = await resposta.json();
const eleicao = eleicoes[0];

if (eleicao) {
  await pagina.goto(`${APP}/eleicoes/${eleicao.id}`);
  await pagina.getByText('Candidaturas').waitFor();
  await salvar('05-eleicao-detalhe');

  await pagina.goto(`${APP}/apuracao/${eleicao.id}`);
  await pagina.getByText('Total de votos').waitFor();
  await salvar('06-apuracao');

  const loginEleitor = await criarEleitorDemo();
  await pagina.evaluate(() => window.localStorage.clear());
  await entrar(loginEleitor, 'senha123');
  await pagina.goto(`${APP}/votar`);
  await pagina.getByRole('button', { name: 'Votar', exact: true }).first().waitFor();
  await salvar('07-votar');

  await pagina.goto(`${APP}/votacao/${eleicao.id}`);
  await pagina.getByRole('heading', { name: 'Candidatos' }).waitFor();
  await salvar('08-votacao');
} else {
  console.warn('Nenhuma eleição ABERTA: prints de votação/apuração não gerados.');
}

await navegador.close();
