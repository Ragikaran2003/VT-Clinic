import React, { useState } from 'react';
import { CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';
import { Card } from '../atoms/Card';
import { FormField } from '../molecules/FormField';
import { Modal } from './Modal';

export interface MiniBarChartProps {
  title: string;
  subtitle?: string;
  data: { label: string; value: number; displayValue?: string }[];
}

export const MiniBarChart: React.FC<MiniBarChartProps> = ({ title, subtitle, data }) => {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
        {data.map((item) => {
          const pct = Math.max(8, Math.round((item.value / max) * 100));
          return (
            <div key={item.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-[10px] font-bold text-slate-600">{item.displayValue ?? item.value}</span>
              <div className="w-full max-w-9 rounded-t-lg bg-cyan-600/90 hover:bg-cyan-700 transition-all" style={{ height: `${pct}%` }} />
              <span className="text-[11px] font-medium text-slate-500">{item.label}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export interface QrCheckInModalProps {
  open: boolean;
  onClose: () => void;
  onVerify: (bookingRefOrToken: string) => void;
}

export const QrCheckInModal: React.FC<QrCheckInModalProps> = ({ open, onClose, onVerify }) => {
  const [code, setCode] = useState('');
  const [verifiedMsg, setVerifiedMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    onVerify(code.trim());
    setVerifiedMsg(`Verified ${code.trim()} — patient checked in.`);
    setCode('');
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        setVerifiedMsg(null);
        onClose();
      }}
      title="Appointment QR & Booking Verification"
      subtitle="Scan patient QR pass or enter Booking Reference (e.g. VT-2026-0001)"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl bg-cyan-50 border border-cyan-200 p-3.5 text-xs text-cyan-900">
          <ShieldCheck className="h-5 w-5 text-cyan-700 shrink-0" />
          <span>QR tokens are HMAC-signed and opaque — zero medical data is exposed in the QR payload.</span>
        </div>

        <FormField label="Booking ID or Scanned QR Token" required>
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="VT-2026-0001 or VTQR.VT-2026-0001..."
            leftIcon={<QrCode className="h-4 w-4" />}
          />
        </FormField>

        {verifiedMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{verifiedMsg}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button type="submit" variant="primary" leftIcon={<QrCode className="h-4 w-4" />}>
            Verify & Check-In
          </Button>
        </div>
      </form>
    </Modal>
  );
};
