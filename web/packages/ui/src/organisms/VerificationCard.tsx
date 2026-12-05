import React from 'react';
import { CheckCircle2, FileText, MapPin, XCircle } from 'lucide-react';
import { Avatar } from '../atoms/Avatar';
import { Button } from '../atoms/Button';
import { Card } from '../atoms/Card';
import { StatusBadge } from '../molecules/StatusBadge';

export interface VerificationCardProps {
  title: string;
  subtitle: string;
  registrationId: string;
  location: string;
  status: string;
  documentsCount: number;
  approveLabel?: string;
  rejectLabel?: string;
  onApprove: () => void;
  onReject: () => void;
}

export const VerificationCard: React.FC<VerificationCardProps> = ({
  title,
  subtitle,
  registrationId,
  location,
  status,
  documentsCount,
  approveLabel = 'Approve',
  rejectLabel = 'Reject',
  onApprove,
  onReject,
}) => (
  <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="flex items-start gap-3.5 min-w-0">
      <Avatar name={title} size="lg" />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-bold text-slate-900 truncate">{title}</h3>
          <StatusBadge status={status} />
        </div>
        <p className="text-xs font-medium text-slate-600 mt-0.5">{subtitle}</p>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded-md text-slate-700">{registrationId}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-cyan-700" />
            {location}
          </span>
          <span className="inline-flex items-center gap-1">
            <FileText className="h-3.5 w-3.5 text-slate-400" />
            {documentsCount} docs attached
          </span>
        </div>
      </div>
    </div>

    {status !== 'VERIFIED' && (
      <div className="flex items-center gap-2 shrink-0">
        <Button size="sm" variant="outline" leftIcon={<XCircle className="h-4 w-4 text-red-600" />} onClick={onReject}>
          {rejectLabel}
        </Button>
        <Button size="sm" variant="success" leftIcon={<CheckCircle2 className="h-4 w-4" />} onClick={onApprove}>
          {approveLabel}
        </Button>
      </div>
    )}
  </Card>
);
