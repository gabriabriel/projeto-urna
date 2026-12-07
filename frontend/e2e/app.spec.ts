import { expect, test } from '@playwright/test';

test('abre a tela de login', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Urna Eletrônica' })).toBeVisible();
  await expect(page.getByPlaceholder('Seu login')).toBeVisible();
  await expect(page.getByPlaceholder('Sua senha')).toBeVisible();
});

test('navega para a tela de integrantes', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('link', { name: /integrantes do grupo/i }).click();

  await expect(page.getByRole('heading', { name: /Sistema de Simulação de Eleição Eletrônica/i })).toBeVisible();
});
