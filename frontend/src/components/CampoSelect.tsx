import { IonSelect, IonSelectOption } from '@ionic/react';

export interface OpcaoSelect {
  valor: string | number;
  rotulo: string;
}

interface CampoSelectProps {
  label: string;
  value: string | number | undefined;
  onChange: (valor: string) => void;
  onBlur?: () => void;
  opcoes: OpcaoSelect[];
  erro?: string;
  placeholder?: string;
  disabled?: boolean;
  interface?: 'alert' | 'action-sheet' | 'popover';
}

/** Select com label, placeholder e erro, no padrão visual dos formulários. */
const CampoSelect: React.FC<CampoSelectProps> = ({
  label,
  value,
  onChange,
  onBlur,
  opcoes,
  erro,
  placeholder = 'Selecione',
  disabled,
  interface: tipoInterface = 'popover',
}) => (
  <IonSelect
    label={label}
    labelPlacement="stacked"
    fill="outline"
    value={value}
    placeholder={placeholder}
    interface={tipoInterface}
    disabled={disabled}
    onIonChange={(evento) => onChange(String(evento.detail.value ?? ''))}
    onIonCancel={onBlur}
    errorText={erro}
    className={erro ? 'ion-invalid ion-touched' : undefined}
  >
    {opcoes.map((opcao) => (
      <IonSelectOption key={String(opcao.valor)} value={opcao.valor}>
        {opcao.rotulo}
      </IonSelectOption>
    ))}
  </IonSelect>
);

export default CampoSelect;
