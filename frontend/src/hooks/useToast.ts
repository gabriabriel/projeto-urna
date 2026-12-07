import { useCallback, useState } from 'react';

export type CorToast = 'success' | 'danger' | 'warning' | 'primary' | 'medium';

export interface MensagemToast {
  texto: string;
  cor: CorToast;
}

export interface UseToastRetorno {
  toast: MensagemToast | null;
  mostrar: (texto: string, cor?: CorToast) => void;
  fechar: () => void;
}

/** Estado simples de toast usado pelas telas para dar retorno de sucesso/erro. */
export function useToast(): UseToastRetorno {
  const [toast, setToast] = useState<MensagemToast | null>(null);

  const mostrar = useCallback((texto: string, cor: CorToast = 'success') => {
    setToast({ texto, cor });
  }, []);

  const fechar = useCallback(() => setToast(null), []);

  return { toast, mostrar, fechar };
}
