import { Badge } from '@/components/ui/Badge';
import type { OfferStatus } from '@/types';

const STATUS_VARIANTS: Record<OfferStatus, 'success' | 'warning' | 'danger' | 'info' | 'neutral'> = {
  pending: 'warning',
  countered: 'info',
  accepted: 'success',
  declined: 'danger',
  expired: 'neutral',
};

export const OfferStatusBadge = ({ status }: { status: OfferStatus }) => (
  <Badge text={status} variant={STATUS_VARIANTS[status]} />
);
