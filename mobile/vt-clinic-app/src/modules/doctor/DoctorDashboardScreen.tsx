import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { type AuthUser } from '../../app/store/useAuthStore';
import { isActiveStatus, patientMeta, sortByTime, useClinicStore, type Appointment } from '../../app/store/useClinicStore';
import {
  AppShell,
  AppText,
  Avatar,
  Button,
  Card,
  DateChip,
  EmptyState,
  InfoRow,
  Notice,
  PageTitle,
  QueueCard,
  SectionHeader,
  StatTile,
  StatusBadge,
  type CardAction,
} from '../../components';
import { CLINIC, DOCTORS } from '../../core/clinic';
import { isDoctorAvailableOn, nextSessionDate, sessionSlots, type Doctor } from '../../core/scheduling';
import { colors, radii, spacing } from '../../core/theme/tokens';
import {
  formatDateLabel,
  formatDateLong,
  formatLkr,
  formatLkrCompact,
  formatTime,
  formatWeekdays,
  greeting,
  nextDays,
  nowMinutes,
  todayISO,
  toMinutes,
} from '../../core/utils/format';
import { ProfileScreen, Section } from '../shared/ProfileScreen';

type Tab = 'today' | 'schedule' | 'profile';

const resolveDoctor = (fullName: string): Doctor =>
  DOCTORS.find((d) => d.name.toLowerCase() === fullName.toLowerCase()) ?? DOCTORS[0];

export const DoctorDashboardScreen: React.FC<{ user: AuthUser }> = ({ user }) => {
  const doctor = resolveDoctor(user.fullName);
  const store = useClinicStore();
  const { appointments } = store;

  const [tab, setTab] = useState<Tab>('today');
  const today = todayISO();
  const week = useMemo(() => nextDays(7), []);
  const [scheduleDate, setScheduleDate] = useState(today);

  const mine = useMemo(() => appointments.filter((a) => a.doctorId === doctor.id), [appointments, doctor.id]);
  const todays = useMemo(
    () => mine.filter((a) => a.date === today && a.status !== 'CANCELLED').sort(sortByTime),
    [mine, today],
  );
  const pendingRequests = useMemo(() => mine.filter((a) => a.status === 'PENDING' && a.date >= today).sort(sortByTime), [mine, today]);

  const inConsultation = todays.find((a) => a.status === 'IN_CONSULTATION');
  const waiting = todays.filter((a) => a.status === 'CHECKED_IN');
  const completed = todays.filter((a) => a.status === 'COMPLETED');
  const earnings = completed.reduce((sum, a) => sum + a.feeLkr, 0);
  const worksToday = isDoctorAvailableOn(doctor, today);
  const nextSession = nextSessionDate(doctor);

  const queueActions = (a: Appointment): CardAction[] => {
    if (a.date !== today) return [];
    switch (a.status) {
      case 'CHECKED_IN':
        return inConsultation ? [] : [{ label: 'Start consultation', onPress: () => store.startConsultation(a.id), variant: 'primary' }];
      case 'IN_CONSULTATION':
        return [{ label: 'Mark completed', onPress: () => store.complete(a.id), variant: 'success' }];
      case 'CONFIRMED':
        return toMinutes(a.time) + doctor.schedule.slotMinutes < nowMinutes()
          ? [{ label: 'Mark no-show', onPress: () => store.markNoShow(a.id), variant: 'outline' }]
          : [];
      default:
        return [];
    }
  };

  const renderQueue = (a: Appointment, showDate = false) => (
    <QueueCard
      key={a.id}
      token={a.token}
      time={a.time}
      patientName={a.patientName}
      patientMeta={showDate ? patientMeta(a, formatDateLabel(a.date)) : patientMeta(a)}
      reason={a.reason}
      status={a.status}
      paymentStatus={a.paymentStatus}
      highlight={a.status === 'IN_CONSULTATION'}
      actions={queueActions(a)}
    />
  );

  const scheduleList = mine.filter((a) => a.date === scheduleDate && a.status !== 'CANCELLED').sort(sortByTime);
  const totalSlots = isDoctorAvailableOn(doctor, scheduleDate) ? sessionSlots(doctor).length : 0;
  const bookedSlots = scheduleList.filter((a) => isActiveStatus(a.status) || a.status === 'COMPLETED').length;

  return (
    <AppShell
      header={{
        eyebrow: greeting(),
        title: doctor.name,
        avatarName: doctor.name,
        avatar: doctor.avatar,
        onAvatarPress: () => setTab('profile'),
        onBellPress: () => setTab('today'),
        hasNotifications: pendingRequests.length > 0,
      }}
      tabs={[
        { id: 'today', label: 'Today', icon: 'list', badge: pendingRequests.length + waiting.length },
        { id: 'schedule', label: 'Schedule', icon: 'calendar' },
        { id: 'profile', label: 'Profile', icon: 'user' },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as Tab)}
    >
      {tab === 'today' && (
        <>
          <PageTitle
            title="Today"
            subtitle={
              worksToday
                ? `${formatDateLong(today)} · ${formatTime(doctor.schedule.start)} – ${formatTime(doctor.schedule.end)}`
                : formatDateLong(today)
            }
          />

          <View style={styles.statsGrid}>
            <StatTile icon="user" label="Patients today" value={todays.length} hint={`${sessionSlots(doctor).length} slots`} />
            <StatTile icon="clock" label="Waiting" value={waiting.length} tone="info" hint="Checked in" />
            <StatTile icon="check" label="Completed" value={completed.length} tone="success" />
            <StatTile icon="wallet" label="Earnings" value={formatLkrCompact(earnings)} tone="warning" hint="Completed visits" />
          </View>

          {!worksToday && (
            <Notice
              tone="neutral"
              icon="calendar"
              title="No session today"
              message={nextSession ? `Your next session is ${formatDateLabel(nextSession)} at ${formatTime(doctor.schedule.start)}.` : 'No sessions scheduled this week.'}
            />
          )}

          {worksToday && (
            <Card style={styles.nowCard}>
              <AppText variant="overline" tone="primary">{inConsultation ? 'Now consulting' : 'Up next'}</AppText>
              {inConsultation || waiting[0] ? (
                (() => {
                  const a = (inConsultation ?? waiting[0]) as Appointment;
                  return (
                    <>
                      <View style={styles.nowRow}>
                        <Avatar name={a.patientName} size={52} />
                        <View style={styles.flex1}>
                          <AppText variant="heading">{a.patientName}</AppText>
                          <AppText variant="caption" tone="muted">
                            {patientMeta(a, `Token #${a.token.toString().padStart(2, '0')}`, formatTime(a.time))}
                          </AppText>
                        </View>
                        <StatusBadge status={a.status} />
                      </View>
                      <View style={styles.reasonBox}>
                        <AppText variant="caption" tone="muted">Reason for visit</AppText>
                        <AppText variant="bodyStrong">{a.reason}</AppText>
                      </View>
                      {inConsultation ? (
                        <Button label="Mark consultation completed" icon="check" variant="success" onPress={() => store.complete(a.id)} />
                      ) : (
                        <Button label="Call in & start consultation" onPress={() => store.startConsultation(a.id)} />
                      )}
                    </>
                  );
                })()
              ) : (
                <AppText variant="body" tone="muted">No patients waiting. Checked-in patients will appear here.</AppText>
              )}
            </Card>
          )}

          {pendingRequests.length > 0 && (
            <>
              <SectionHeader title="Booking requests" subtitle="Approve to confirm the patient's slot" />
              {pendingRequests.map((a) => (
                <QueueCard
                  key={a.id}
                  token={a.token}
                  time={a.time}
                  patientName={a.patientName}
                  patientMeta={patientMeta(a, formatDateLabel(a.date))}
                  reason={a.reason}
                  status={a.status}
                  paymentStatus={a.paymentStatus}
                  actions={[
                    {
                      label: 'Decline',
                      variant: 'outline',
                      onPress: () =>
                        Alert.alert('Decline request?', `${a.patientName}'s booking ${a.ref} will be cancelled.`, [
                          { text: 'Keep', style: 'cancel' },
                          { text: 'Decline', style: 'destructive', onPress: () => store.cancel(a.id) },
                        ]),
                    },
                    { label: 'Approve', variant: 'primary', onPress: () => store.approve(a.id) },
                  ]}
                />
              ))}
            </>
          )}

          {worksToday && (
            <>
              <SectionHeader title="Today's queue" subtitle={`${todays.length} appointments`} />
              {todays.length ? todays.map((a) => renderQueue(a)) : (
                <EmptyState icon="calendar" title="No bookings yet" message="Patients who book for today will appear here." />
              )}
            </>
          )}
        </>
      )}

      {tab === 'schedule' && (
        <>
          <PageTitle title="Schedule" subtitle={`${CLINIC.name} · ${doctor.room}`} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateRow} style={styles.bleed}>
            {week.map((d) => (
              <DateChip
                key={d}
                iso={d}
                isToday={d === today}
                selected={d === scheduleDate}
                disabled={!isDoctorAvailableOn(doctor, d)}
                onPress={() => setScheduleDate(d)}
              />
            ))}
          </ScrollView>

          <Card style={styles.sessionCard}>
            <View style={styles.rowBetween}>
              <View>
                <AppText variant="subheading">{formatDateLong(scheduleDate)}</AppText>
                <AppText variant="caption" tone="muted">
                  {totalSlots ? `${formatTime(doctor.schedule.start)} – ${formatTime(doctor.schedule.end)} · ${doctor.schedule.slotMinutes} min slots` : 'No session'}
                </AppText>
              </View>
              <AppText variant="title" tone="primary">{bookedSlots}/{totalSlots}</AppText>
            </View>
            {totalSlots > 0 && (
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min(100, (bookedSlots / totalSlots) * 100)}%` }]} />
              </View>
            )}
          </Card>

          {scheduleList.length ? (
            scheduleList.map((a) => renderQueue(a))
          ) : (
            <EmptyState
              icon="calendar"
              title={totalSlots ? 'No bookings yet' : 'Day off'}
              message={totalSlots ? 'All slots are open for this day.' : 'You have no clinic session on this day.'}
            />
          )}
        </>
      )}

      {tab === 'profile' && (
        <ProfileScreen
          name={doctor.name}
          subtitle={doctor.title}
          badge={`${doctor.slmcNo} · Verified`}
          avatar={doctor.avatar}
          detailsTitle="Professional details"
          details={[
            { icon: 'medical', label: 'Specialty', value: doctor.specialty },
            { icon: 'shield', label: 'Qualifications', value: doctor.qualifications },
            { icon: 'star', label: 'Experience', value: `${doctor.experienceYears} years` },
            { icon: 'globe', label: 'Languages', value: doctor.languages.join(', ') },
          ]}
        >
          <Section title="Clinic session">
            <Card style={styles.listCard}>
              <InfoRow icon="calendar" label="Days" value={formatWeekdays(doctor.schedule.days)} />
              <InfoRow icon="clock" label="Hours" value={`${formatTime(doctor.schedule.start)} – ${formatTime(doctor.schedule.end)}`} />
              <InfoRow icon="list" label="Slot length" value={`${doctor.schedule.slotMinutes} min · ${sessionSlots(doctor).length} per day`} />
              <InfoRow icon="pin" label="Room" value={doctor.room} />
              <InfoRow icon="wallet" label="Consultation fee" value={formatLkr(doctor.feeLkr)} />
              <InfoRow icon="check" label="Booking mode" value={doctor.bookingMode === 'INSTANT' ? 'Instant' : 'Approval required'} last />
            </Card>
          </Section>
        </ProfileScreen>
      )}
    </AppShell>
  );
};

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  nowCard: { gap: spacing.md, borderColor: colors.primaryBorder },
  nowRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  reasonBox: { backgroundColor: colors.surfaceAlt, borderRadius: radii.md, padding: spacing.md, gap: 2 },
  bleed: { marginHorizontal: -spacing.lg },
  dateRow: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  sessionCard: { gap: spacing.md },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: colors.divider, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
  listCard: { paddingVertical: spacing.xs },
});
