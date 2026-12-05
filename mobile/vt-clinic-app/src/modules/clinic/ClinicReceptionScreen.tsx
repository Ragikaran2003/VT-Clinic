import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { type AuthUser } from '../../app/store/useAuthStore';
import { findBooking, patientMeta, sortByTime, useClinicStore, type Appointment } from '../../app/store/useClinicStore';
import {
  AppShell,
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  FormField,
  InfoRow,
  Notice,
  PageTitle,
  QueueCard,
  SectionHeader,
  SegmentedControl,
  StatTile,
  StatusBadge,
  TextInput,
  type CardAction,
} from '../../components';
import { CLINIC, DOCTORS, getDoctor, todaysHours } from '../../core/clinic';
import { isDoctorAvailableOn, nextSessionDate, sessionSlots, type Doctor } from '../../core/scheduling';
import { colors, radii, spacing } from '../../core/theme/tokens';
import { formatDateLabel, formatDateLong, formatLkr, formatLkrCompact, formatTime, greeting, todayISO } from '../../core/utils/format';
import { ProfileScreen } from '../shared/ProfileScreen';

type Tab = 'queue' | 'checkin' | 'doctors' | 'profile';
type QueueFilter = 'arriving' | 'inclinic' | 'done';

const FILTERS: Record<QueueFilter, Appointment['status'][]> = {
  arriving: ['PENDING', 'CONFIRMED'],
  inclinic: ['CHECKED_IN', 'IN_CONSULTATION'],
  done: ['COMPLETED', 'NO_SHOW', 'CANCELLED'],
};

export const ClinicReceptionScreen: React.FC<{ user: AuthUser }> = ({ user }) => {
  const store = useClinicStore();
  const { appointments } = store;
  const staffName = user.fullName;

  const [tab, setTab] = useState<Tab>('queue');
  const [doctorFilter, setDoctorFilter] = useState('all');
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('arriving');
  const [lookup, setLookup] = useState('');
  const [searched, setSearched] = useState<string | null>(null);

  const today = todayISO();
  const todays = useMemo(() => appointments.filter((a) => a.date === today).sort(sortByTime), [appointments, today]);
  const doctorsToday = DOCTORS.filter((d) => isDoctorAvailableOn(d, today));

  const inClinic = todays.filter((a) => FILTERS.inclinic.includes(a.status));
  const awaitingPayment = todays.filter((a) => a.paymentStatus === 'UNPAID' && (a.status === 'CHECKED_IN' || a.status === 'IN_CONSULTATION' || a.status === 'COMPLETED'));
  const collected = todays.filter((a) => a.paymentStatus === 'PAID').reduce((s, a) => s + a.feeLkr, 0);
  const activeToday = todays.filter((a) => a.status !== 'CANCELLED');

  const list = todays.filter(
    (a) => FILTERS[queueFilter].includes(a.status) && (doctorFilter === 'all' || a.doctorId === doctorFilter),
  );
  const countFor = (f: QueueFilter) =>
    todays.filter((a) => FILTERS[f].includes(a.status) && (doctorFilter === 'all' || a.doctorId === doctorFilter)).length;

  const actionsFor = (a: Appointment): CardAction[] => {
    const out: CardAction[] = [];
    if (a.date !== today) return out;
    const unpaid = a.paymentStatus === 'UNPAID';
    if (a.status === 'CONFIRMED') {
      if (unpaid) out.push({ label: `Collect ${formatLkr(a.feeLkr)}`, onPress: () => store.collectPayment(a.id), variant: 'outline' });
      out.push({ label: 'Check in', onPress: () => store.checkIn(a.id), variant: 'primary' });
    } else if ((a.status === 'CHECKED_IN' || a.status === 'IN_CONSULTATION' || a.status === 'COMPLETED') && unpaid) {
      out.push({ label: `Collect ${formatLkr(a.feeLkr)}`, onPress: () => store.collectPayment(a.id), variant: 'success' });
    }
    return out;
  };

  const renderQueue = (a: Appointment) => (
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
      actions={actionsFor(a)}
    />
  );

  const found = searched ? findBooking(appointments, searched) : undefined;
  const hours = todaysHours();

  return (
    <AppShell
      header={{
        eyebrow: `${greeting()} · Front desk`,
        title: staffName,
        avatarName: staffName,
        onAvatarPress: () => setTab('profile'),
        onBellPress: () => {
          setTab('queue');
          setQueueFilter('inclinic');
        },
        hasNotifications: awaitingPayment.length > 0,
      }}
      tabs={[
        { id: 'queue', label: 'Queue', icon: 'list', badge: inClinic.length },
        { id: 'checkin', label: 'Check-in', icon: 'qr' },
        { id: 'doctors', label: 'Doctors', icon: 'medical' },
        { id: 'profile', label: 'Profile', icon: 'user' },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as Tab)}
    >
      {tab === 'queue' && (
        <>
          <PageTitle
            title="Today's queue"
            subtitle={hours ? `${formatDateLong(today)} · Open ${formatTime(hours.open)} – ${formatTime(hours.close)}` : formatDateLong(today)}
          />
          <View style={styles.statsGrid}>
            <StatTile icon="calendar" label="Appointments" value={activeToday.length} hint={`${doctorsToday.length} doctors on duty`} />
            <StatTile icon="user" label="In clinic" value={inClinic.length} tone="info" hint="Checked in / consulting" />
            <StatTile icon="wallet" label="Awaiting payment" value={awaitingPayment.length} tone="warning" />
            <StatTile icon="chart" label="Collected" value={formatLkrCompact(collected)} tone="success" hint="Cash + online" />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow} style={styles.bleed}>
            <Chip label="All doctors" selected={doctorFilter === 'all'} onPress={() => setDoctorFilter('all')} />
            {doctorsToday.map((d) => (
              <Chip
                key={d.id}
                label={d.name.split(' ').slice(0, 2).join(' ')}
                selected={doctorFilter === d.id}
                onPress={() => setDoctorFilter(d.id)}
              />
            ))}
          </ScrollView>

          <SegmentedControl
            options={[
              { id: 'arriving', label: 'Arriving', count: countFor('arriving') },
              { id: 'inclinic', label: 'In clinic', count: countFor('inclinic') },
              { id: 'done', label: 'Done', count: countFor('done') },
            ]}
            value={queueFilter}
            onChange={(id) => setQueueFilter(id as QueueFilter)}
          />

          {list.length ? (
            list.map(renderQueue)
          ) : (
            <EmptyState
              icon="list"
              title="Nothing here"
              message={queueFilter === 'arriving' ? 'All booked patients have arrived.' : queueFilter === 'inclinic' ? 'No patients are in the clinic right now.' : 'Completed visits will show here.'}
            />
          )}
        </>
      )}

      {tab === 'checkin' && (
        <>
          <PageTitle title="Patient check-in" subtitle="Scan the QR pass or enter the booking ID / mobile number" />
          <Card style={styles.gap}>
            <FormField label="Booking ID or mobile number" hint="Example: VT-1041 or +94771234501">
              <TextInput
                value={lookup}
                onChangeText={(t) => {
                  setLookup(t);
                  setSearched(null);
                }}
                placeholder="VT-1041"
                leftIcon="qr"
                autoCapitalize="characters"
                autoCorrect={false}
                returnKeyType="search"
                onSubmitEditing={() => setSearched(lookup)}
              />
            </FormField>
            <Button label="Find booking" icon="search" onPress={() => setSearched(lookup)} disabled={!lookup.trim()} />
          </Card>

          {searched !== null && !found && (
            <Notice tone="danger" icon="info" title="No booking found" message={`We couldn't find a booking for "${searched}". Check the ID or search by mobile number.`} />
          )}

          {found && (() => {
            const doc = getDoctor(found.doctorId);
            const notToday = found.date !== today;
            return (
              <Card style={styles.gap}>
                <View style={styles.rowBetween}>
                  <AppText variant="overline" tone="muted">{found.ref}</AppText>
                  <StatusBadge status={found.status} />
                </View>
                <View style={styles.foundHead}>
                  <Avatar name={found.patientName} size={52} />
                  <View style={styles.flex1}>
                    <AppText variant="heading">{found.patientName}</AppText>
                    <AppText variant="caption" tone="muted">{patientMeta(found, found.patientPhone)}</AppText>
                  </View>
                  <View style={styles.tokenBox}>
                    <AppText variant="caption" tone="muted">Token</AppText>
                    <AppText variant="title" tone="primary">{found.token.toString().padStart(2, '0')}</AppText>
                  </View>
                </View>
                <View>
                  <InfoRow icon="medical" label="Doctor" value={doc?.name ?? '-'} />
                  <InfoRow icon="calendar" label="Date & time" value={`${formatDateLabel(found.date)} · ${formatTime(found.time)}`} />
                  <InfoRow icon="pin" label="Room" value={doc?.room ?? '-'} />
                  <InfoRow icon="info" label="Reason" value={found.reason} />
                  <InfoRow icon="wallet" label="Payment" value={`${formatLkr(found.feeLkr)} · ${found.paymentStatus === 'PAID' ? 'Paid' : found.paymentStatus === 'REFUNDED' ? 'Refunded' : 'Unpaid'}`} last />
                </View>

                {notToday && <Notice tone="warning" icon="calendar" message={`This booking is for ${formatDateLong(found.date)}, not today.`} />}
                {found.status === 'PENDING' && <Notice tone="warning" icon="clock" message="Waiting for doctor approval. The patient can't be checked in yet." />}
                {(found.status === 'CANCELLED' || found.status === 'NO_SHOW') && <Notice tone="danger" icon="info" message="This booking is closed and cannot be checked in." />}
                {(found.status === 'CHECKED_IN' || found.status === 'IN_CONSULTATION') && (
                  <Notice tone="success" icon="check" message={`${found.patientName} is already checked in.`} />
                )}

                <View style={styles.actionRow}>
                  {found.paymentStatus === 'UNPAID' && !notToday && found.status !== 'CANCELLED' && found.status !== 'NO_SHOW' && found.status !== 'PENDING' && (
                    <Button label={`Collect ${formatLkr(found.feeLkr)}`} variant="outline" onPress={() => store.collectPayment(found.id)} style={styles.flex1} />
                  )}
                  {found.status === 'CONFIRMED' && !notToday && (
                    <Button label="Check in" icon="check" onPress={() => store.checkIn(found.id)} style={styles.flex1} />
                  )}
                </View>
              </Card>
            );
          })()}

          <SectionHeader title="Expected next" subtitle="Tap a booking to load it" />
          {todays.filter((a) => a.status === 'CONFIRMED').slice(0, 4).map((a) => (
            <Card
              key={a.id}
              onPress={() => {
                setLookup(a.ref);
                setSearched(a.ref);
              }}
              style={styles.expected}
            >
              <View style={styles.expectedToken}>
                <AppText variant="label" tone="primary">{a.token.toString().padStart(2, '0')}</AppText>
              </View>
              <View style={styles.flex1}>
                <AppText variant="bodyStrong">{a.patientName}</AppText>
                <AppText variant="caption" tone="muted">{getDoctor(a.doctorId)?.name} · {formatTime(a.time)}</AppText>
              </View>
              <Badge label={a.ref} tone="neutral" />
            </Card>
          ))}
          {todays.filter((a) => a.status === 'CONFIRMED').length === 0 && (
            <AppText variant="body" tone="muted">No more patients expected today.</AppText>
          )}
        </>
      )}

      {tab === 'doctors' && (
        <>
          <PageTitle title="Doctors" subtitle={`${doctorsToday.length} of ${DOCTORS.length} on duty today`} />
          {DOCTORS.map((d) => {
            const onDuty = isDoctorAvailableOn(d, today);
            const appts = todays.filter((a) => a.doctorId === d.id && a.status !== 'CANCELLED');
            const total = sessionSlots(d).length;
            const consulting = appts.find((a) => a.status === 'IN_CONSULTATION');
            const waitingCount = appts.filter((a) => a.status === 'CHECKED_IN').length;
            return (
              <Card key={d.id} style={styles.gap}>
                <View style={styles.foundHead}>
                  <Avatar name={d.name} source={d.avatar} size={52} rounded="squircle" />
                  <View style={styles.flex1}>
                    <AppText variant="subheading">{d.name}</AppText>
                    <AppText variant="caption" tone="muted">{d.title} · {d.room.split(' · ')[0]}</AppText>
                  </View>
                  <Badge label={onDuty ? 'On duty' : 'Off today'} tone={onDuty ? 'success' : 'neutral'} dot />
                </View>
                {onDuty ? (
                  <>
                    <View style={styles.docStats}>
                      <DocStat label="Session" value={`${formatTime(d.schedule.start)} – ${formatTime(d.schedule.end)}`} />
                      <DocStat label="Booked" value={`${appts.length}/${total}`} />
                      <DocStat label="Waiting" value={`${waitingCount}`} />
                    </View>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressFill, { width: `${Math.min(100, (appts.length / total) * 100)}%` }]} />
                    </View>
                    <AppText variant="caption" tone="secondary">
                      {consulting ? `Now with token #${consulting.token.toString().padStart(2, '0')} · ${consulting.patientName}` : 'No patient in consultation'}
                    </AppText>
                  </>
                ) : (
                  <AppText variant="caption" tone="muted">Next session: {nextSessionLabel(d)}</AppText>
                )}
              </Card>
            );
          })}
        </>
      )}

      {tab === 'profile' && (
        <ProfileScreen
          name={staffName}
          subtitle={`Receptionist · ${CLINIC.name}`}
          badge="Front desk"
          detailsTitle="Account"
          details={[
            { icon: 'phone', label: 'Mobile', value: user.phone },
            { icon: 'user', label: 'Role', value: 'Receptionist' },
            { icon: 'clock', label: 'Shift', value: hours ? `${formatTime(hours.open)} – ${formatTime(hours.close)}` : 'Off today' },
          ]}
        />
      )}
    </AppShell>
  );
};

const nextSessionLabel = (d: Doctor): string => {
  const iso = nextSessionDate(d);
  return iso ? `${formatDateLabel(iso)} · ${formatTime(d.schedule.start)}` : 'Not scheduled this week';
};

const DocStat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.docStat}>
    <AppText variant="caption" tone="muted">{label}</AppText>
    <AppText variant="label">{value}</AppText>
  </View>
);

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  gap: { gap: spacing.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actionRow: { flexDirection: 'row', gap: spacing.sm },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  bleed: { marginHorizontal: -spacing.lg },
  hRow: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  foundHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  tokenBox: { alignItems: 'center', backgroundColor: colors.primarySoft, borderRadius: radii.md, paddingHorizontal: 12, paddingVertical: 4 },
  expected: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  expectedToken: { width: 38, height: 38, borderRadius: radii.sm, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  docStats: { flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: radii.md, padding: spacing.md, gap: spacing.md },
  docStat: { flex: 1, gap: 2 },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: colors.divider, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: colors.primary },
});
