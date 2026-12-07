/** Utilitários de formatação e máscara (pt-BR). */

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D+/g, '');
}

/** 12345678901 -> 123.456.789-01 */
export function formatarCpf(cpf: string): string {
  const digitos = somenteDigitos(cpf).padStart(11, '0').slice(0, 11);
  return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

/** Máscara progressiva para o formulário (não completa com zeros). */
export function formatarCpfParcial(valor: string): string {
  const digitos = somenteDigitos(valor).slice(0, 11);
  if (digitos.length <= 3) {
    return digitos;
  }
  if (digitos.length <= 6) {
    return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
  }
  if (digitos.length <= 9) {
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
  }
  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
}

/** 123456789012 -> 1234 5678 9012 */
export function formatarTituloEleitor(titulo: string): string {
  const digitos = somenteDigitos(titulo).padStart(12, '0').slice(0, 12);
  return digitos.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
}

/** Máscara progressiva do título (não completa com zeros). */
export function formatarTituloParcial(valor: string): string {
  const digitos = somenteDigitos(valor).slice(0, 12);
  return digitos.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

/** "2026-12-06" -> "06/12/2026" (sem deslocamento de fuso). */
export function formatarData(dataIso: string): string {
  const [ano, mes, dia] = dataIso.slice(0, 10).split('-');
  if (!ano || !mes || !dia) {
    return dataIso;
  }
  return `${dia}/${mes}/${ano}`;
}

/** "08:00:00" -> "08:00" */
export function formatarHora(hora: string): string {
  return hora.slice(0, 5);
}

/** "2026-12-06T08:00:00" -> "06/12/2026 08:00" */
export function formatarDataHora(dataHoraIso: string | null | undefined): string {
  if (!dataHoraIso) {
    return '—';
  }
  const data = new Date(dataHoraIso);
  if (Number.isNaN(data.getTime())) {
    return dataHoraIso;
  }
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Data de hoje no formato aceito pelo input type="date" (fuso local). */
export function dataHojeIso(): string {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${hoje.getFullYear()}-${mes}-${dia}`;
}

export function formatarNumero(valor: number): string {
  return new Intl.NumberFormat('pt-BR').format(valor);
}

/** "1 voto" / "2 votos". */
export function formatarVotos(total: number): string {
  return `${formatarNumero(total)} ${total === 1 ? 'voto' : 'votos'}`;
}

export function formatarPercentual(valor: number): string {
  return `${new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valor)}%`;
}

export function turnoLabel(turno: number): string {
  return `${turno}º turno`;
}

/** Deixa a data digitada no formato do input (aceita dd/mm/aaaa e devolve aaaa-mm-dd). */
export function normalizarData(valor: string): string {
  const digitos = somenteDigitos(valor);
  if (digitos.length === 8) {
    return `${digitos.slice(4, 8)}-${digitos.slice(2, 4)}-${digitos.slice(0, 2)}`;
  }
  return valor.slice(0, 10);
}
