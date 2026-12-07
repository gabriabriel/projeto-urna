import { IonBadge } from '@ionic/react';

import { STATUS_ELEICAO_COR, STATUS_ELEICAO_LABEL, type StatusEleicao } from '../types/dominio';

interface StatusEleicaoBadgeProps {
  status: StatusEleicao;
}

const StatusEleicaoBadge: React.FC<StatusEleicaoBadgeProps> = ({ status }) => (
  <IonBadge color={STATUS_ELEICAO_COR[status]}>{STATUS_ELEICAO_LABEL[status]}</IonBadge>
);

export default StatusEleicaoBadge;
