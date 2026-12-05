import React, { useMemo, useState } from 'react';
import {
  Banknote,
  CalendarClock,
  CheckCircle2,
  LayoutDashboard,
  QrCode,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  DashboardLayout,
  DataTable,
  formatColomboDateTime,
  formatLKR,
  MiniBarChart,
  QrCheckInModal,
  SearchBar,
  StatCard,
  StatusBadge,
  t,
  Tabs,
  type DataTableColumn,
  type NavItem,
  type VtLocale,
} from '@vt-clinic/ui';

interface ClinicAppointment {
  id: string;
  bookingRef: string;
  patientName: string;
  phone: string;
  doctorName: string;
  slotTime: string;
  fee: number;
  bookingMode: 'INSTANT' | 'APPROVAL_REQUIRED';
  status: string;
  paymentMethod: 'ONLINE' | 'PAY_AT_CLINIC';
  paymentStatus: string;
}

interface ClinicDoctorRow {
  id: string;
  name: string;
  specialization: string;
  branch: string;
  fee: number;
  bookingMode: 'INSTANT' | 'APPROVAL_REQUIRED';
  nextSlot: string;
}

const INITIAL_QUEUE: ClinicAppointment[] = [
  {
    id: '1',
    bookingRef: 'VT-2026-0001',
    patientName: 'Kasun Bandara',
    phone: '+94 77 123 4567',
    doctorName: 'Dr. Aravindan Sivakumar',
    slotTime: '2026-12-06T04:00:00Z',
    fee: 3500,
    bookingMode: 'INSTANT',
    status: 'CONFIRMED',
    paymentMethod: 'PAY_AT_CLINIC',
    paymentStatus: 'UNPAID',
  },
  {
    id: '2',
    bookingRef: 'VT-2026-0009',
    patientName: 'Anusha Tharmalingam',
    phone: '+94 71 456 7890',
    doctorName: 'Dr. Aravindan Sivakumar',
    slotTime: '2026-12-06T04:30:00Z',
    fee: 3500,
    bookingMode: 'APPROVAL_REQUIRED',
    status: 'PENDING',
    paymentMethod: 'PAY_AT_CLINIC',
    paymentStatus: 'UNPAID',
  },
  {
    id: '3',
    bookingRef: 'VT-2026-0012',
    patientName: 'Suresh Kumar',
    phone: '+94 76 889 1122',
    doctorName: 'Dr. Meera Subramaniam',
    slotTime: '2026-12-06T05:00:00Z',
    fee: 2800,
    bookingMode: 'INSTANT',
    status: 'CHECKED_IN',
    paymentMethod: 'ONLINE',
    paymentStatus: 'PAID',
  },
];

const CLINIC_DOCTORS: ClinicDoctorRow[] = [
  {
    id: 'd1',
    name: 'Dr. Aravindan Sivakumar',
    specialization: 'Cardiology',
    branch: 'Jaffna Main Branch',
    fee: 3500,
    bookingMode: 'INSTANT',
    nextSlot: 'Today 09:30 AM',
  },
  {
    id: 'd2',
    name: 'Dr. Meera Subramaniam',
    specialization: 'Pediatrics',
    branch: 'Jaffna Main Branch',
    fee: 2800,
    bookingMode: 'APPROVAL_REQUIRED',
    nextSlot: 'Today 10:30 AM',
  },
];

export const App: React.FC = () => {
  const [locale, setLocale] = useState<VtLocale>('en-LK');
  const [activeNav, setActiveNav] = useState('appointments');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [qrOpen, setQrOpen] = useState(false);
  const [appointments, setAppointments] = useState<ClinicAppointment[]>(INITIAL_QUEUE);

  const navItems: NavItem[] = [
    { id: 'dashboard', label: t(locale, 'dashboard'), icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'appointments',
      label: t(locale, 'appointments'),
      icon: <CalendarClock className="h-4 w-4" />,
      badge: appointments.filter((a) => a.status === 'PENDING').length,
    },
    { id: 'doctors', label: t(locale, 'doctors'), icon: <Stethoscope className="h-4 w-4" /> },
  ];

  const updateAppointment = (id: string, patch: Partial<ClinicAppointment>) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const handleQrVerify = (refOrToken: string) => {
    setAppointments((prev) =>
      prev.map((a) =>
        refOrToken.includes(a.bookingRef) ? { ...a, status: 'CHECKED_IN' } : a,
      ),
    );
  };

  const filtered = useMemo(
    () =>
      appointments.filter((a) => {
        if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          a.bookingRef.toLowerCase().includes(q) ||
          a.patientName.toLowerCase().includes(q) ||
          a.doctorName.toLowerCase().includes(q)
        );
      }),
    [appointments, statusFilter, search],
  );

  const columns: DataTableColumn<ClinicAppointment>[] = [
    {
      key: 'ref',
      header: 'Booking & Slot',
      render: (r) => (
        <div>
          <p className="font-mono text-xs font-bold text-cyan-800">{r.bookingRef}</p>
          <p className="text-[11px] text-slate-500">{formatColomboDateTime(r.slotTime)}</p>
        </div>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.patientName} size="sm" />
          <div>
            <p className="font-semibold text-slate-900">{r.patientName}</p>
            <p className="text-xs text-slate-500">{r.phone}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'doctor',
      header: 'Doctor',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-800">{r.doctorName}</p>
          <StatusBadge status={r.bookingMode} className="mt-1" />
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (r) => (
        <div className="space-y-1">
          <p className="text-xs font-bold text-slate-900">{formatLKR(r.fee)}</p>
          <StatusBadge status={r.paymentStatus} />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Reception Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1.5">
          {r.status === 'PENDING' && (
            <Button size="sm" variant="success" onClick={() => updateAppointment(r.id, { status: 'CONFIRMED' })}>
              {t(locale, 'approve')}
            </Button>
          )}
          {r.status === 'CONFIRMED' && (
            <Button
              size="sm"
              variant="primary"
              leftIcon={<UserCheck className="h-3.5 w-3.5" />}
              onClick={() => updateAppointment(r.id, { status: 'CHECKED_IN' })}
            >
              Check-In
            </Button>
          )}
          {r.paymentMethod === 'PAY_AT_CLINIC' && r.paymentStatus !== 'PAID' && (
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Banknote className="h-3.5 w-3.5" />}
              onClick={() => updateAppointment(r.id, { paymentStatus: 'PAID' })}
            >
              {t(locale, 'collectPayment')}
            </Button>
          )}
          {r.status === 'CHECKED_IN' && (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
              onClick={() => updateAppointment(r.id, { status: 'COMPLETED' })}
            >
              Complete
            </Button>
          )}
        </div>
      ),
    },
  ];

  const doctorColumns: DataTableColumn<ClinicDoctorRow>[] = [
    {
      key: 'name',
      header: 'Doctor',
      render: (d) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={d.name} size="sm" />
          <div>
            <p className="font-semibold text-slate-900">{d.name}</p>
            <p className="text-xs text-slate-500">{d.specialization}</p>
          </div>
        </div>
      ),
    },
    { key: 'branch', header: 'Branch', render: (d) => d.branch },
    { key: 'fee', header: 'Consultation Fee', render: (d) => <span className="font-bold">{formatLKR(d.fee)}</span> },
    { key: 'mode', header: 'Booking Mode', render: (d) => <StatusBadge status={d.bookingMode} /> },
    { key: 'slot', header: 'Next Slot', render: (d) => <Badge tone="primary">{d.nextSlot}</Badge> },
  ];

  const paidTotal = appointments
    .filter((a) => a.paymentStatus === 'PAID')
    .reduce((sum, a) => sum + a.fee, 0);

  return (
    <>
      <DashboardLayout
        portalLabel="CLINIC"
        brandSubtitle="Northern Care Specialist Clinic • Jaffna"
        navItems={navItems}
        activeNavId={activeNav}
        onSelectNav={setActiveNav}
        pageTitle={navItems.find((n) => n.id === activeNav)?.label ?? 'Clinic Desk'}
        pageSubtitle="Jaffna Main Branch • PHSRC-JF-1042"
        locale={locale}
        onLocaleChange={setLocale}
        userName="Dr. Kavitha Selvarajah"
        userRole="Clinic Admin / Reception"
        unreadCount={2}
        topbarActions={
          <Button size="sm" variant="primary" leftIcon={<QrCode className="h-4 w-4" />} onClick={() => setQrOpen(true)}>
            {t(locale, 'checkIn')}
          </Button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Today's Appointments"
            value={appointments.length}
            icon={<CalendarClock className="h-5 w-5" />}
            subtitle="Jaffna Main Branch"
            accent="cyan"
          />
          <StatCard
            label="Checked-In Patients"
            value={appointments.filter((a) => a.status === 'CHECKED_IN' || a.status === 'COMPLETED').length}
            icon={<UserCheck className="h-5 w-5" />}
            accent="emerald"
          />
          <StatCard
            label="Awaiting Approval"
            value={appointments.filter((a) => a.status === 'PENDING').length}
            icon={<Stethoscope className="h-5 w-5" />}
            accent="amber"
          />
          <StatCard
            label="Collected Today"
            value={formatLKR(paidTotal)}
            icon={<Banknote className="h-5 w-5" />}
            subtitle="Online + Cash at Reception"
            accent="emerald"
          />
        </div>

        {activeNav === 'dashboard' && (
          <MiniBarChart
            title="Weekly Clinic Patient Flow"
            subtitle="Completed & checked-in consultations"
            data={[
              { label: 'Mon', value: 28 },
              { label: 'Tue', value: 34 },
              { label: 'Wed', value: 31 },
              { label: 'Thu', value: 42 },
              { label: 'Fri', value: 39 },
              { label: 'Sat', value: 52 },
              { label: 'Sun', value: 24 },
            ]}
          />
        )}

        {activeNav === 'appointments' && (
          <DataTable
            columns={columns}
            data={filtered}
            rowKey={(r) => r.id}
            toolbar={
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <Tabs
                  activeId={statusFilter}
                  onChange={setStatusFilter}
                  items={[
                    { id: 'ALL', label: 'All', count: appointments.length },
                    { id: 'PENDING', label: 'Pending', count: appointments.filter((a) => a.status === 'PENDING').length },
                    { id: 'CONFIRMED', label: 'Confirmed', count: appointments.filter((a) => a.status === 'CONFIRMED').length },
                    { id: 'CHECKED_IN', label: 'Checked In', count: appointments.filter((a) => a.status === 'CHECKED_IN').length },
                  ]}
                />
                <div className="w-full md:w-72">
                  <SearchBar value={search} onChange={setSearch} placeholder={t(locale, 'searchPlaceholder')} />
                </div>
              </div>
            }
          />
        )}

        {activeNav === 'doctors' && (
          <DataTable columns={doctorColumns} data={CLINIC_DOCTORS} rowKey={(d) => d.id} />
        )}
      </DashboardLayout>

      <QrCheckInModal open={qrOpen} onClose={() => setQrOpen(false)} onVerify={handleQrVerify} />
    </>
  );
};
