import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { type AuthUser } from '../../app/store/useAuthStore';
import { patientMeta, sortByTime, useClinicStore, type Appointment } from '../../app/store/useClinicStore';
import {
  AppShell,
  AppText,
  Avatar,
  Badge,
  Card,
  Chip,
  DateChip,
  EmptyState,
  InfoRow,
  PageTitle,
  QueueCard,
  RatingPill,
  SectionHeader,
  StatTile,
} from '../../components';
import { CLINIC, DOCTORS, getDoctor } from '../../core/clinic';
import { isDoctorAvailableOn, sessionSlots } from '../../core/scheduling';
import { colors, radii, spacing } from '../../core/theme/tokens';
import {
  dayShort,
  formatDateLong,
  formatLkr,
  formatLkrCompact,
  formatTime,
  formatWeekdays,
  greeting,
  nextDays,
  todayISO,
} from '../../core/utils/format';
import { ProfileScreen, Section } from '../shared/ProfileScreen';

type Tab = 'overview' | 'appointments' | 'doctors' | 'profile';
type StatusFilter = 'all' | 'upcoming' | 'completed' | 'cancelled';

const matchesFilter = (a: Appointment, f: StatusFilter) => {
  if (f === 'all') return true;
  if (f === 'upcoming') return ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'IN_CONSULTATION'].includes(a.status);
  if (f === 'completed') return a.status === 'COMPLETED';
  return a.status === 'CANCELLED' || a.status === 'NO_SHOW';
};

export const AdminDashboardScreen: React.FC<{ user: AuthUser }> = ({ user }) => {
  const store = useClinicStore();
  const { appointments } = store;
  const adminName = user.fullName;

  const [tab, setTab] = useState<Tab>('overview');
  const today = todayISO();
  const week = useMemo(() => nextDays(7), []);
  const [date, setDate] = useState(today);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const todays = appointments.filter((a) => a.date === today);
  const revenue = todays.filter((a) => a.paymentStatus === 'PAID').reduce((s, a) => s + a.feeLkr, 0);
  const outstanding = todays
    .filter((a) => a.paymentStatus === 'UNPAID' && a.status !== 'CANCELLED' && a.status !== 'NO_SHOW')
    .reduce((s, a) => s + a.feeLkr, 0);
  const completed = todays.filter((a) => a.status === 'COMPLETED').length;
  const lost = todays.filter((a) => a.status === 'CANCELLED' || a.status === 'NO_SHOW').length;
  const active = todays.filter((a) => a.status !== 'CANCELLED');
  const onlinePaid = todays.filter((a) => a.paymentStatus === 'PAID' && a.paymentMethod === 'ONLINE').reduce((s, a) => s + a.feeLkr, 0);
  const clinicPaid = revenue - onlinePaid;
  const pending = appointments.filter((a) => a.status === 'PENDING' && a.date >= today);

  const weekCounts = week.map((d) => ({
    date: d,
    count: appointments.filter((a) => a.date === d && a.status !== 'CANCELLED').length,
  }));
  const maxWeek = Math.max(1, ...weekCounts.map((w) => w.count));

  const dayList = appointments
    .filter((a) => a.date === date && matchesFilter(a, statusFilter))
    .sort(sortByTime);

  return (
    <AppShell
      header={{
        eyebrow: `${greeting()} · Clinic admin`,
        title: adminName,
        avatarName: adminName,
        onAvatarPress: () => setTab('profile'),
        onBellPress: () => {
          setTab('appointments');
          setStatusFilter('upcoming');
        },
        hasNotifications: pending.length > 0,
      }}
      tabs={[
        { id: 'overview', label: 'Overview', icon: 'grid' },
        { id: 'appointments', label: 'Bookings', icon: 'calendar', badge: pending.length },
        { id: 'doctors', label: 'Doctors', icon: 'medical' },
        { id: 'profile', label: 'Profile', icon: 'user' },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as Tab)}
    >
      {tab === 'overview' && (
        <>
          <PageTitle title="Overview" subtitle={formatDateLong(today)} />
          <View style={styles.statsGrid}>
            <StatTile icon="wallet" label="Collected today" value={formatLkrCompact(revenue)} tone="success" hint={`${formatLkrCompact(outstanding)} outstanding`} />
            <StatTile icon="calendar" label="Appointments" value={active.length} hint={`${pending.length} awaiting approval`} />
            <StatTile icon="check" label="Completed" value={completed} tone="info" hint={`${active.length ? Math.round((completed / active.length) * 100) : 0}% of today`} />
            <StatTile icon="close" label="Cancelled / no-show" value={lost} tone="danger" />
          </View>

          <SectionHeader title="Next 7 days" subtitle="Booked appointments per day" />
          <Card>
            <View style={styles.chart}>
              {weekCounts.map((w) => (
                <View key={w.date} style={styles.chartCol}>
                  <AppText variant="caption" tone="secondary" weight="700">{w.count}</AppText>
                  <View style={styles.chartTrack}>
                    <View
                      style={[
                        styles.chartBar,
                        { height: `${Math.max(4, (w.count / maxWeek) * 100)}%` },
                        w.date === today && styles.chartBarToday,
                      ]}
                    />
                  </View>
                  <AppText variant="caption" tone={w.date === today ? 'primary' : 'muted'} weight={w.date === today ? '700' : '500'}>
                    {w.date === today ? 'Today' : dayShort(w.date)}
                  </AppText>
                </View>
              ))}
            </View>
          </Card>

          <SectionHeader title="Doctors today" />
          <Card style={styles.listCard}>
            {DOCTORS.map((d, i) => {
              const onDuty = isDoctorAvailableOn(d, today);
              const appts = todays.filter((a) => a.doctorId === d.id && a.status !== 'CANCELLED');
              const total = sessionSlots(d).length;
              const earned = appts.filter((a) => a.paymentStatus === 'PAID').reduce((s, a) => s + a.feeLkr, 0);
              return (
                <View key={d.id} style={[styles.docRow, i < DOCTORS.length - 1 && styles.divider]}>
                  <Avatar name={d.name} source={d.avatar} size={40} rounded="squircle" />
                  <View style={styles.flex1}>
                    <View style={styles.rowBetween}>
                      <AppText variant="label" numberOfLines={1} style={styles.flex1}>{d.name}</AppText>
                      <AppText variant="label" tone={onDuty ? 'default' : 'subtle'}>{onDuty ? formatLkrCompact(earned) : 'Off'}</AppText>
                    </View>
                    {onDuty ? (
                      <>
                        <View style={styles.progressTrack}>
                          <View style={[styles.progressFill, { width: `${Math.min(100, (appts.length / total) * 100)}%` }]} />
                        </View>
                        <AppText variant="caption" tone="muted">{appts.length} of {total} slots booked</AppText>
                      </>
                    ) : (
                      <AppText variant="caption" tone="muted">{d.specialty} · not scheduled today</AppText>
                    )}
                  </View>
                </View>
              );
            })}
          </Card>

          <SectionHeader title="Payments today" />
          <Card style={styles.gap}>
            <View style={styles.splitBar}>
              <View style={[styles.splitOnline, { flex: onlinePaid || 0.0001 }]} />
              <View style={[styles.splitClinic, { flex: clinicPaid || 0.0001 }]} />
            </View>
            <View style={styles.rowBetween}>
              <Legend color={colors.primary} label="Online" value={formatLkr(onlinePaid)} />
              <Legend color={colors.warning} label="At clinic" value={formatLkr(clinicPaid)} />
            </View>
          </Card>
        </>
      )}

      {tab === 'appointments' && (
        <>
          <PageTitle title="Bookings" subtitle={formatDateLong(date)} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow} style={styles.bleed}>
            {week.map((d) => (
              <DateChip key={d} iso={d} isToday={d === today} selected={d === date} onPress={() => setDate(d)} />
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow} style={styles.bleed}>
            {(['all', 'upcoming', 'completed', 'cancelled'] as StatusFilter[]).map((f) => (
              <Chip
                key={f}
                label={f === 'all' ? 'All' : f === 'upcoming' ? 'Active' : f === 'completed' ? 'Completed' : 'Cancelled / no-show'}
                count={appointments.filter((a) => a.date === date && matchesFilter(a, f)).length}
                selected={statusFilter === f}
                onPress={() => setStatusFilter(f)}
              />
            ))}
          </ScrollView>
          {dayList.length ? (
            dayList.map((a) => (
              <QueueCard
                key={a.id}
                token={a.token}
                time={a.time}
                patientName={a.patientName}
                patientMeta={patientMeta(a, a.patientPhone)}
                reason={a.reason}
                doctorName={getDoctor(a.doctorId)?.name}
                status={a.status}
                paymentStatus={a.paymentStatus}
                highlight={a.status === 'IN_CONSULTATION'}
                actions={
                  a.status === 'PENDING'
                    ? [
                        { label: 'Decline', variant: 'outline', onPress: () => store.cancel(a.id) },
                        { label: 'Approve', variant: 'primary', onPress: () => store.approve(a.id) },
                      ]
                    : undefined
                }
              />
            ))
          ) : (
            <EmptyState icon="calendar" title="No bookings" message="There are no bookings matching this filter." />
          )}
        </>
      )}

      {tab === 'doctors' && (
        <>
          <PageTitle title="Doctors" subtitle={`${DOCTORS.length} doctors at ${CLINIC.name}`} />
          {DOCTORS.map((d) => {
            const weekBookings = appointments.filter((a) => a.doctorId === d.id && week.includes(a.date) && a.status !== 'CANCELLED').length;
            return (
              <Card key={d.id} style={styles.gap}>
                <View style={styles.docHead}>
                  <Avatar name={d.name} source={d.avatar} size={56} rounded="squircle" verified />
                  <View style={styles.flex1}>
                    <AppText variant="subheading">{d.name}</AppText>
                    <AppText variant="caption" tone="primary" weight="600">{d.title}</AppText>
                    <View style={styles.inline}>
                      <RatingPill rating={d.rating} count={d.reviewCount} />
                      <Badge label={d.bookingMode === 'INSTANT' ? 'Instant' : 'Approval'} tone={d.bookingMode === 'INSTANT' ? 'success' : 'warning'} />
                    </View>
                  </View>
                </View>
                <View>
                  <InfoRow icon="calendar" label="Days" value={formatWeekdays(d.schedule.days)} />
                  <InfoRow icon="clock" label="Session" value={`${formatTime(d.schedule.start)} – ${formatTime(d.schedule.end)} · ${d.schedule.slotMinutes} min`} />
                  <InfoRow icon="wallet" label="Fee" value={formatLkr(d.feeLkr)} />
                  <InfoRow icon="pin" label="Room" value={d.room} />
                  <InfoRow icon="chart" label="Next 7 days" value={`${weekBookings} bookings`} last />
                </View>
              </Card>
            );
          })}
        </>
      )}

      {tab === 'profile' && (
        <ProfileScreen
          name={adminName}
          subtitle={`Clinic administrator · ${CLINIC.name}`}
          badge="Admin"
          detailsTitle="Account"
          details={[
            { icon: 'phone', label: 'Mobile / email', value: user.email ?? user.phone },
            { icon: 'user', label: 'Role', value: 'Clinic administrator' },
          ]}
        >
          <Section title="Clinic details">
            <Card style={styles.listCard}>
              <InfoRow icon="medical" label="Name" value={CLINIC.fullName} />
              <InfoRow icon="shield" label="Registration" value={CLINIC.registrationNo} />
              <InfoRow icon="pin" label="Address" value={`${CLINIC.address}, ${CLINIC.province}`} />
              {CLINIC.hours.map((h) => (
                <InfoRow key={h.label} icon="clock" label={h.label} value={`${formatTime(h.open)} – ${formatTime(h.close)}`} />
              ))}
              <InfoRow icon="wallet" label="Payments" value={CLINIC.payments.join(', ')} last />
            </Card>
          </Section>
        </ProfileScreen>
      )}
    </AppShell>
  );
};

const Legend: React.FC<{ color: string; label: string; value: string }> = ({ color, label, value }) => (
  <View style={styles.legend}>
    <View style={[styles.legendDot, { backgroundColor: color }]} />
    <View>
      <AppText variant="caption" tone="muted">{label}</AppText>
      <AppText variant="label">{value}</AppText>
    </View>
  </View>
);

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  gap: { gap: spacing.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 4 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  listCard: { paddingVertical: spacing.xs },
  bleed: { marginHorizontal: -spacing.lg },
  hRow: { gap: spacing.sm, paddingHorizontal: spacing.lg },

  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 150, gap: spacing.sm },
  chartCol: { flex: 1, alignItems: 'center', gap: 6, height: '100%' },
  chartTrack: { flex: 1, width: '100%', maxWidth: 28, justifyContent: 'flex-end', backgroundColor: colors.surfaceAlt, borderRadius: radii.xs },
  chartBar: { width: '100%', backgroundColor: colors.primaryBorder, borderRadius: radii.xs },
  chartBarToday: { backgroundColor: colors.primary },

  docRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: colors.divider, overflow: 'hidden', marginVertical: 6 },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: colors.primary },

  splitBar: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: colors.divider, gap: 2 },
  splitOnline: { backgroundColor: colors.primary },
  splitClinic: { backgroundColor: colors.warning },
  legend: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  legendDot: { width: 10, height: 10, borderRadius: 5 },

  docHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
