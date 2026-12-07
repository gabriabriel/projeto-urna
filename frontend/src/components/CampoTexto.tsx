import { IonInput } from '@ionic/react';
import type { ComponentProps } from 'react';

export type TipoCampoTexto = 'text' | 'password' | 'number' | 'date' | 'time' | 'tel' | 'email';

interface CampoTextoProps {
  label: string;
  value: string;
  onChange: (valor: string) => void;
  onBlur?: () => void;
  erro?: string;
  tipo?: TipoCampoTexto;
  placeholder?: string;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'email';
  maxlength?: number;
  autocomplete?: ComponentProps<typeof IonInput>['autocomplete'];
  hint?: string;
  disabled?: boolean;
  readonly?: boolean;
}

/**
 * Input de texto com label, dica e mensagem de erro no padrão do Ionic.
 * É "burro" de propósito: quem conecta ao react-hook-form é a página, via Controller.
 */
const CampoTexto: React.FC<CampoTextoProps> = ({
  label,
  value,
  onChange,
  onBlur,
  erro,
  tipo = 'text',
  placeholder,
  inputMode,
  maxlength,
  autocomplete,
  hint,
  disabled,
  readonly,
}) => (
  <IonInput
    label={label}
    labelPlacement="stacked"
    fill="outline"
    value={value}
    type={tipo}
    placeholder={placeholder}
    inputMode={inputMode}
    maxlength={maxlength}
    autocomplete={autocomplete}
    helperText={hint}
    disabled={disabled}
    readonly={readonly}
    onIonInput={(evento) => onChange(evento.detail.value ?? '')}
    onIonBlur={onBlur}
    errorText={erro}
    className={erro ? 'ion-invalid ion-touched' : undefined}
  />
);

export default CampoTexto;
