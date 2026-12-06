import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, test } from 'vitest';

import LoginPage from './LoginPage';

beforeEach(() => {
  localStorage.clear();
});

test('exibe o formulário de login', () => {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <LoginPage />
    </MemoryRouter>,
  );

  expect(screen.getByText('Urna Eletrônica')).toBeTruthy();
  expect(screen.getByText('Entrar')).toBeTruthy();
  expect(screen.getByText(/Chefe da Seção/)).toBeTruthy();
});
