import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

/**
 * Fluxo completo contra o back-end real (H2): Chefe cria eleição e candidaturas,
 * abre a votação, o Eleitor vota pelo teclado numérico e a apuração é conferida.
 *
 * Os eleitores são criados pela API para que o teste foque nas telas do fluxo principal.
 * Requer o back-end em http://localhost:8083 (veja o README).
 */

const API = process.env.E2E_API_URL ?? 'http://localhost:8083';
const SENHA = 'senha123';
const SUFIXO = Date.now().toString().slice(-7);

interface EleitorCriado {
  id: number;
  login: string;
  nome: string;
}

async function prepararEleitores(request: APIRequestContext): Promise<{ eleitores: EleitorCriado[]; token: string }> {
  const login = await request.post(`${API}/auth/login`, { data: { login: 'chefe', senha: 'admin123' } });
  expect(login.status(), await login.text()).toBe(200);
  const { token } = (await login.json()) as { token: string };

  const criados: EleitorCriado[] = [];

  for (const indice of [1, 2, 3, 4]) {
    const nome = `E2E Eleitor ${indice} ${SUFIXO}`;
    const resposta = await request.post(`${API}/eleitores`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        nome,
        login: `e2e${indice}${SUFIXO}`,
        senha: SENHA,
        tituloEleitor: `9${SUFIXO}${indice}${'0'.repeat(12 - (1 + SUFIXO.length + 1))}`.slice(0, 12),
        cpf: `8${SUFIXO}${indice}`.padEnd(11, '0').slice(0, 11),
      },
    });
    expect(resposta.status(), await resposta.text()).toBe(201);
    const corpo = (await resposta.json()) as { id: number; login: string };
    criados.push({ id: corpo.id, login: corpo.login, nome });
  }

  return { eleitores: criados, token };
}

async function entrar(page: Page, login: string, senha: string): Promise<void> {
  await page.goto('/login');
  await page.getByPlaceholder('Seu login').fill(login);
  await page.getByPlaceholder('Sua senha').fill(senha);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/inicio$/);
  await expect(page.getByText('Sessão iniciada')).toBeVisible();
}

/** Abre um ion-select e escolhe a opção pelo texto exibido. */
async function escolherOpcao(page: Page, label: string, texto: string): Promise<void> {
  // O ion-select cobre o botão interno com a div do texto: força o clique no botão.
  await page.getByLabel(label, { exact: false }).click({ force: true });
  await page.getByRole('radio', { name: texto }).first().click();
}

async function criarCandidato(
  page: Page,
  eleicaoId: number,
  eleitorNome: string,
  partidoTexto: string,
  numero: number,
): Promise<void> {
  await page.goto(`/candidatos/novo?eleicaoId=${eleicaoId}`);
  await expect(
    page.getByRole('heading', { name: 'Novo candidato' }).or(page.getByText('Novo candidato')),
  ).toBeVisible();

  await escolherOpcao(page, 'Eleitor', eleitorNome);
  await escolherOpcao(page, 'Partido', partidoTexto);
  await escolherOpcao(page, 'Cargo', 'Presidente');
  await page.getByPlaceholder('Ex.: 1301').fill(String(numero));

  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page).toHaveURL(/\/candidatos$/);
}

/** Vai do início até a tela de votos registrados votando no número informado. */
async function votar(page: Page, eleicaoId: number, numero: number): Promise<void> {
  await page
    .getByRole('heading', { name: 'Votar' })
    .or(page.getByText('Votar', { exact: true }))
    .first()
    .click();
  await expect(page).toHaveURL(/\/votar$/);

  await page.getByRole('button', { name: 'Votar', exact: true }).first().click();
  await expect(page).toHaveURL(new RegExp(`/votacao/${eleicaoId}$`));

  // Teclado numérico: digita o número do candidato.
  for (const digito of String(numero)) {
    await page.getByRole('button', { name: digito, exact: true }).first().click();
  }

  await page.getByRole('button', { name: 'Confirma', exact: true }).click();
  await expect(page.getByText('Confirme seu voto')).toBeVisible();
  await page.getByRole('button', { name: 'Confirma', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'Voto confirmado' })).toBeVisible();
  await page.getByRole('button', { name: 'Concluir' }).click();
}

test('chefe cadastra candidaturas, abre a votação e o eleitor vota', async ({ page, request }) => {
  const { eleitores, token } = await prepararEleitores(request);

  const partidosResposta = await request.get(`${API}/partidos`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(partidosResposta.status(), await partidosResposta.text()).toBe(200);
  const partidos = (await partidosResposta.json()) as { id: number; numero: number; sigla: string }[];
  const partido1 = partidos[0];
  const partido2 = partidos[1];
  const textoPartido1 = `${partido1.numero} — ${partido1.sigla}`;
  const textoPartido2 = `${partido2.numero} — ${partido2.sigla}`;

  // ---------------------------------------------------------------- Chefe
  await entrar(page, 'chefe', 'admin123');
  await expect(page.getByText('Chefe da Seção').first()).toBeVisible();

  await page.goto('/eleicoes/nova');

  // Data futura única por execução: (data + turno) não pode repetir no back-end.
  const diasAFrente = 1 + (Number(SUFIXO) % 300);
  const dataEleicao = new Date();
  dataEleicao.setDate(dataEleicao.getDate() + diasAFrente);
  const dataIso = [
    dataEleicao.getFullYear(),
    String(dataEleicao.getMonth() + 1).padStart(2, '0'),
    String(dataEleicao.getDate()).padStart(2, '0'),
  ].join('-');

  await page.getByLabel('Data da eleição').fill(dataIso);
  await escolherOpcao(page, 'Turno', '1º turno');

  const criacao = page.waitForResponse(
    (resposta) => resposta.url().endsWith('/eleicoes') && resposta.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Salvar' }).click();
  const respostaCriacao = await criacao;
  expect(respostaCriacao.status(), await respostaCriacao.text()).toBe(201);
  const eleicao = (await respostaCriacao.json()) as { id: number; status: string };
  await expect(page).toHaveURL(/\/eleicoes$/);

  await criarCandidato(page, eleicao.id, eleitores[0].nome, textoPartido1, partido1.numero * 100 + 1);
  await criarCandidato(page, eleicao.id, eleitores[1].nome, textoPartido2, partido2.numero * 100 + 2);

  await page.goto(`/eleicoes/${eleicao.id}`);
  await expect(page.getByText(eleitores[0].nome)).toBeVisible();
  await expect(page.getByText(eleitores[1].nome)).toBeVisible();

  await page.getByRole('button', { name: 'Abrir votação' }).click();
  await page.getByRole('button', { name: 'Abrir', exact: true }).click();
  await expect(page.getByText('Aberta', { exact: true })).toBeVisible();

  // ---------------------------------------------------------------- Eleitor
  await page.goto('/inicio');
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page).toHaveURL(/\/login$/);

  // ---------------------------------------------------------------- Eleitor 1
  await entrar(page, eleitores[2].login, SENHA);
  await votar(page, eleicao.id, partido1.numero * 100 + 1);
  await expect(page.getByRole('heading', { name: 'Votos registrados' })).toBeVisible();

  // Sai e entra com OUTRO eleitor no mesmo navegador: o progresso de um não pode
  // vazar para o outro (regressão do "você já votou" ao trocar de eleitor).
  await page.goto('/inicio');
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page).toHaveURL(/\/login$/);

  // ---------------------------------------------------------------- Eleitor 2
  await entrar(page, eleitores[3].login, SENHA);
  await votar(page, eleicao.id, partido1.numero * 100 + 1);
  await expect(page.getByRole('heading', { name: 'Votos registrados' })).toBeVisible();

  // ---------------------------------------------------------------- Apuração
  await page.getByRole('button', { name: 'Ver apuração' }).click();
  await expect(page).toHaveURL(new RegExp(`/apuracao/${eleicao.id}$`));
  await expect(page.getByText(eleitores[0].nome).first()).toBeVisible();
  await expect(page.getByText('Total de votos')).toBeVisible();
  // Dois eleitores diferentes votaram no mesmo cargo: o total precisa ser 2.
  await expect(page.locator('.valor').first()).toHaveText('2');
});
