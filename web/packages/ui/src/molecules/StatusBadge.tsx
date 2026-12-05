import React from 'react';
import { Badge, type BadgeTone } from '../atoms/Badge';

const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  // Verification
  VERIFIED: 'success',
  APPROVED: 'success',
  UNDER_REVIEW: 'info',
  PENDING: 'warning',
  REJECTED: 'danger',
  SUSPENDED: 'danger',
  // Appointments
  CONFIRMED: 'primary',
  CHECKED_IN: 'info',
  IN_PROGRESS: 'primary',
  COMPLETED: 'success',
  CANCELLED: 'neutral',
  EXPIRED: 'neutral',
  NO_SHOW: 'danger',
  // Payments
  PAID: 'success',
  UNPAID: 'warning',
  FAILED: 'danger',
  REFUNDED: 'neutral',
  PARTIALLY_REFUNDED: 'info',
  // Modes
  INSTANT: 'primary',
  APPROVAL_REQUIRED: 'warning',
  ACTIVE: 'success',
  INACTIVE: 'neutral',
};

export interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const normalized = status.toUpperCase();
  const tone = STATUS_TONE_MAP[normalized] ?? 'neutral';
  const label = normalized.replace(/_/g, ' ');
  return (
    <Badge tone={tone} dot className={className}>
      {label}
    </Badge>
  );
};
