import React, { useMemo, useState } from 'react';
import {
  Building2,
  CalendarCheck2,
  CreditCard,
  LayoutDashboard,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import {
  Badge,
  Card,
  DashboardLayout,
  DataTable,
  formatColomboDateTime,
  formatLKR,
  InfoRow,
  MiniBarChart,
  SearchBar,
  StatCard,
  StatusBadge,
  t,
  Tabs,
  VerificationCard,
  type DataTableColumn,
  type NavItem,
  type VtLocale,
} from '@vt-clinic/ui';
import {
  INITIAL_VERIFICATIONS,
  PLATFORM_APPOINTMENTS,
  WEEKLY_BOOKINGS_DATA,
  type PlatformAppointment,
  type VerificationQueueItem,
} from './data/mockAdminData';

export const App: React.FC = () => {
  const [locale, setLocale] = useState<VtLocale>('en-LK');
  const [activeNav, setActiveNav] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [verificationTab, setVerificationTab] = useState('ALL');
  const [verifications, setVerifications] = useState<VerificationQueueItem[]>(INITIAL_VERIFICATIONS);

  const pendingCount = verifications.filter((v) => v.status === 'PENDING' || v.status === 'UNDER_REVIEW').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: t(locale, 'dashboard'), icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'verifications',
      label: t(locale, 'verifications'),
      icon: <ShieldCheck className="h-4 w-4" />,
      badge: pendingCount,
    },
    { id: 'appointments', label: t(locale, 'appointments'), icon: <CalendarCheck2 className="h-4 w-4" /> },
    { id: 'payments', label: t(locale, 'payments'), icon: <CreditCard className="h-4 w-4" /> },
  ];

  const handleVerifyAction = (id: string, nextStatus: 'VERIFIED' | 'REJECTED') => {
    setVerifications((prev) => prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)));
  };

  const filteredVerifications = useMemo(
    () =>
      verifications.filter((item) => {
        if (verificationTab !== 'ALL' && item.entityType !== verificationTab) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.registrationId.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q)
        );
      }),
    [verifications, verificationTab, search],
  );

  const filteredAppointments = useMemo(() => {
    if (!search.trim()) return PLATFORM_APPOINTMENTS;
    const q = search.toLowerCase();
    return PLATFORM_APPOINTMENTS.filter(
      (a) =>
        a.bookingRef.toLowerCase().includes(q) ||
        a.patientName.toLowerCase().includes(q) ||
        a.doctorName.toLowerCase().includes(q) ||
        a.clinicName.toLowerCase().includes(q),
    );
  }, [search]);

  const appointmentColumns: DataTableColumn<PlatformAppointment>[] = [
    {
      key: 'ref',
      header: 'Booking Ref',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-bold text-cyan-800">{row.bookingRef}</p>
          <p className="text-[11px] text-slate-500">{formatColomboDateTime(row.dateTime)}</p>
        </div>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => <span className="font-semibold text-slate-900">{row.patientName}</span>,
    },
    {
      key: 'doctor',
      header: 'Doctor & Clinic',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.doctorName}</p>
          <p className="text-xs text-slate-500">
            {row.clinicName} • {row.district}
          </p>
        </div>
      ),
    },
    {
      key: 'fee',
      header: 'Fee (LKR)',
      align: 'right',
      render: (row) => (
        <div>
          <p className="font-bold text-slate-900">{formatLKR(row.fee)}</p>
          <p className="text-[11px] text-slate-500">{row.paymentMethod.replace(/_/g, ' ')}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Appointment',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (row) => <StatusBadge status={row.paymentStatus} />,
    },
  ];

  return (
    <DashboardLayout
      portalLabel="ADMIN"
      brandSubtitle={t(locale, 'brandSubtitle')}
      navItems={navItems}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
      pageTitle={navItems.find((n) => n.id === activeNav)?.label ?? 'Dashboard'}
      pageSubtitle="All times displayed in Asia/Colombo (UTC+05:30) • Currency: LKR"
      locale={locale}
      onLocaleChange={setLocale}
      userName="Nimal Perera"
      userRole="Platform Admin"
      unreadCount={pendingCount}
    >
      {activeNav === 'dashboard' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Verified Doctors"
              value="328"
              icon={<Stethoscope className="h-5 w-5" />}
              trend={{ value: '+14 this week', positive: true }}
              subtitle="Across 9 provinces"
              accent="cyan"
            />
            <StatCard
              label="Verified Clinics"
              value="94"
              icon={<Building2 className="h-5 w-5" />}
              trend={{ value: '+6 this month', positive: true }}
              subtitle="162 active branches"
              accent="emerald"
            />
            <StatCard
              label="Pending Verifications"
              value={pendingCount}
              icon={<ShieldCheck className="h-5 w-5" />}
              subtitle="SLMC & PHSRC review queue"
              accent="amber"
            />
            <StatCard
              label="Monthly GMV"
              value={formatLKR(4825000)}
              icon={<Users className="h-5 w-5" />}
              trend={{ value: '+18.4%', positive: true }}
              subtitle="Online + Pay at Clinic"
              accent="cyan"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <MiniBarChart
                title="Weekly Confirmed Appointments"
                subtitle="Sri Lanka marketplace volume (Instant + Approval-based)"
                data={WEEKLY_BOOKINGS_DATA}
              />
            </div>
            <Card>
              <h3 className="text-sm font-bold text-slate-900 mb-3">Platform Health & SLAs</h3>
              <InfoRow label="API Gateway p95" value={<Badge tone="success">142 ms</Badge>} />
              <InfoRow label="Double-Booking Guard" value={<Badge tone="primary">PostgreSQL TX</Badge>} />
              <InfoRow label="Payment Adapter" value="PayHere (LKR)" />
              <InfoRow label="Active Locales" value="en-LK • ta-LK • si-LK" />
              <InfoRow label="Event Bus" value="RabbitMQ + Outbox" />
            </Card>
          </div>
        </>
      )}

      {activeNav === 'verifications' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Tabs
              activeId={verificationTab}
              onChange={setVerificationTab}
              items={[
                { id: 'ALL', label: 'All Applications', count: verifications.length },
                { id: 'DOCTOR', label: 'Doctors (SLMC)', count: verifications.filter((v) => v.entityType === 'DOCTOR').length },
                { id: 'CLINIC', label: 'Clinics (PHSRC)', count: verifications.filter((v) => v.entityType === 'CLINIC').length },
              ]}
            />
            <div className="w-full sm:w-72">
              <SearchBar value={search} onChange={setSearch} placeholder={t(locale, 'searchPlaceholder')} />
            </div>
          </div>

          <div className="space-y-3">
            {filteredVerifications.map((item) => (
              <VerificationCard
                key={item.id}
                title={item.name}
                subtitle={item.subtitle}
                registrationId={item.registrationId}
                location={item.location}
                status={item.status}
                documentsCount={item.documentsCount}
                approveLabel={t(locale, 'approve')}
                rejectLabel={t(locale, 'reject')}
                onApprove={() => handleVerifyAction(item.id, 'VERIFIED')}
                onReject={() => handleVerifyAction(item.id, 'REJECTED')}
              />
            ))}
          </div>
        </div>
      )}

      {(activeNav === 'appointments' || activeNav === 'payments') && (
        <DataTable
          columns={appointmentColumns}
          data={filteredAppointments}
          rowKey={(r) => r.id}
          toolbar={
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {activeNav === 'payments' ? 'Marketplace Transactions & Reconciliation' : 'Live Platform Appointments'}
                </h2>
                <p className="text-xs text-slate-500">Real-time view across all verified Sri Lankan clinics</p>
              </div>
              <div className="w-full sm:w-80">
                <SearchBar value={search} onChange={setSearch} placeholder={t(locale, 'searchPlaceholder')} />
              </div>
            </div>
          }
        />
      )}
    </DashboardLayout>
  );
};
