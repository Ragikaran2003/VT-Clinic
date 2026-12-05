import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useAuthStore, type AuthUser } from '../../app/store/useAuthStore';
import { bookedTimesFor, isActiveStatus, sortByTime, useClinicStore, type Appointment } from '../../app/store/useClinicStore';
import {
  AppShell,
  AppText,
  AppointmentCard,
  Card,
  Chip,
  ClinicHeroCard,
  DoctorCard,
  DoctorMiniCard,
  EmptyState,
  FullScreenSheet,
  InfoRow,
  PageTitle,
  QrPassCard,
  QuickAction,
  SearchBar,
  SectionHeader,
  SegmentedControl,
  localeLabel,
  type CardAction,
} from '../../components';
import { CLINIC, DOCTORS, SPECIALTIES, clinicOpenStatus, getDoctor } from '../../core/clinic';
import { isDoctorAvailableOn, nextAvailableSlot, type Doctor } from '../../core/scheduling';
import { spacing } from '../../core/theme/tokens';
import { formatDateLabel, formatTime, greeting, nowMinutes, todayISO, toMinutes } from '../../core/utils/format';
import { callClinic, openDirections } from '../shared/clinicActions';
import { ProfileScreen } from '../shared/ProfileScreen';
import { BookingSheet } from './components/BookingSheet';

type Tab = 'home' | 'doctors' | 'appointments' | 'profile';

/** Active and not yet over (today's visits stay until an hour after the slot or while in the clinic). */
const isUpcoming = (a: Appointment) => {
  if (!isActiveStatus(a.status)) return false;
  const today = todayISO();
  if (a.date !== today) return a.date > today;
  return a.status === 'CHECKED_IN' || a.status === 'IN_CONSULTATION' || toMinutes(a.time) + 60 > nowMinutes();
};

export const PatientHomeScreen: React.FC<{ user: AuthUser }> = ({ user }) => {
  const locale = useAuthStore((s) => s.locale);
  const appointments = useClinicStore((s) => s.appointments);
  const cancel = useClinicStore((s) => s.cancel);

  const [tab, setTab] = useState<Tab>('home');
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('All');
  const [apptFilter, setApptFilter] = useState<'upcoming' | 'past'>('upcoming');
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [passId, setPassId] = useState<string | null>(null);

  const today = todayISO();
  const mine = useMemo(
    () => appointments.filter((a) => a.patientId === user.id || a.patientPhone === user.phone),
    [appointments, user.id, user.phone],
  );
  const upcoming = useMemo(() => mine.filter(isUpcoming).sort(sortByTime), [mine]);
  const past = useMemo(() => mine.filter((a) => !isUpcoming(a)).sort(sortByTime).reverse(), [mine]);

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOCTORS.filter(
      (d) =>
        (specialty === 'All' || d.specialty === specialty) &&
        (!q || [d.name, d.specialty, d.title, ...d.languages].some((f) => f.toLowerCase().includes(q))),
    );
  }, [query, specialty]);

  const nextLabel = (doctor: Doctor) => {
    const slot = nextAvailableSlot(doctor, (iso) => bookedTimesFor(appointments, doctor.id, iso));
    return slot ? `${formatDateLabel(slot.date)}, ${formatTime(slot.time)}` : null;
  };

  const confirmCancel = (a: Appointment) =>
    Alert.alert(
      'Cancel appointment?',
      `${a.ref} on ${formatDateLabel(a.date)} at ${formatTime(a.time)} will be cancelled.${a.paymentStatus === 'PAID' ? ' Your payment will be refunded.' : ''}`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel appointment',
          style: 'destructive',
          onPress: () => {
            cancel(a.id);
            setPassId(null);
          },
        },
      ],
    );

  const renderAppointment = (a: Appointment) => {
    const doc = getDoctor(a.doctorId);
    if (!doc) return null;
    const active = isUpcoming(a);
    const actions: CardAction[] = [];
    if (active && (a.status === 'PENDING' || a.status === 'CONFIRMED')) {
      actions.push({ label: 'Cancel', onPress: () => confirmCancel(a), variant: 'outline' });
    }
    if (active) actions.push({ label: 'View pass', onPress: () => setPassId(a.id), variant: 'primary' });
    return (
      <AppointmentCard
        key={a.id}
        date={a.date}
        time={a.time}
        token={a.token}
        doctorName={doc.name}
        doctorTitle={doc.title}
        doctorAvatar={doc.avatar}
        room={doc.room}
        status={a.status}
        paymentStatus={a.paymentStatus}
        feeLkr={a.feeLkr}
        muted={!active}
        actions={actions}
        onPress={active ? () => setPassId(a.id) : undefined}
      />
    );
  };

  const openStatus = clinicOpenStatus();
  const pass = passId ? appointments.find((a) => a.id === passId) : undefined;
  const passDoctor = pass ? getDoctor(pass.doctorId) : undefined;

  return (
    <>
      <AppShell
        header={{
          eyebrow: greeting(),
          title: user.fullName.split(' ')[0],
          avatarName: user.fullName,
          onAvatarPress: () => setTab('profile'),
          onBellPress: () => setTab('appointments'),
          hasNotifications: upcoming.some((a) => a.date === today || a.status === 'PENDING'),
        }}
        tabs={[
          { id: 'home', label: 'Home', icon: 'home' },
          { id: 'doctors', label: 'Doctors', icon: 'medical' },
          { id: 'appointments', label: 'Visits', icon: 'calendar', badge: upcoming.length },
          { id: 'profile', label: 'Profile', icon: 'user' },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as Tab)}
      >
        {tab === 'home' && (
          <>
            <ClinicHeroCard
              image={CLINIC.image}
              name={CLINIC.fullName}
              subtitle={CLINIC.tagline}
              address={CLINIC.address}
              rating={CLINIC.rating}
              reviewCount={CLINIC.reviewCount}
              isOpen={openStatus.isOpen}
              openLabel={openStatus.label}
            />

            <View style={styles.quickRow}>
              <QuickAction icon="calendar" label="Book visit" onPress={() => setTab('doctors')} />
              <QuickAction
                icon="qr"
                label="My pass"
                tone="info"
                onPress={() => (upcoming[0] ? setPassId(upcoming[0].id) : setTab('appointments'))}
              />
              <QuickAction icon="phone" label="Call" tone="success" onPress={callClinic} />
              <QuickAction icon="pin" label="Directions" tone="warning" onPress={openDirections} />
            </View>

            <SectionHeader
              title="Next visit"
              actionLabel={upcoming.length > 1 ? `All (${upcoming.length})` : undefined}
              onAction={() => setTab('appointments')}
            />
            {upcoming[0] ? (
              renderAppointment(upcoming[0])
            ) : (
              <Card>
                <EmptyState
                  icon="calendar"
                  title="No upcoming visits"
                  message="Book a consultation with one of our doctors."
                  actionLabel="Book now"
                  onAction={() => setTab('doctors')}
                />
              </Card>
            )}

            <SectionHeader title="Our doctors" actionLabel="See all" onAction={() => setTab('doctors')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow} style={styles.bleed}>
              {DOCTORS.map((d) => (
                <DoctorMiniCard
                  key={d.id}
                  name={d.name}
                  specialty={d.specialty}
                  rating={d.rating}
                  avatar={d.avatar}
                  availableToday={isDoctorAvailableOn(d, today)}
                  onPress={() => setBookingDoctor(d)}
                />
              ))}
            </ScrollView>

            <SectionHeader title="Opening hours" />
            <Card style={styles.listCard}>
              {CLINIC.hours.map((h, i) => (
                <InfoRow
                  key={h.label}
                  icon="clock"
                  label={h.label}
                  value={`${formatTime(h.open)} – ${formatTime(h.close)}`}
                  last={i === CLINIC.hours.length - 1}
                />
              ))}
            </Card>
          </>
        )}

        {tab === 'doctors' && (
          <>
            <PageTitle title="Doctors" subtitle={`Book a consultation at ${CLINIC.name}`} />
            <SearchBar value={query} onChangeText={setQuery} placeholder="Search name, specialty or language" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRowTight} style={styles.bleed}>
              {SPECIALTIES.map((s) => (
                <Chip key={s} label={s} selected={s === specialty} onPress={() => setSpecialty(s)} />
              ))}
            </ScrollView>
            {filteredDoctors.length === 0 ? (
              <EmptyState
                icon="search"
                title="No doctors found"
                message="Try a different name or clear the filter."
                actionLabel="Clear filters"
                onAction={() => {
                  setQuery('');
                  setSpecialty('All');
                }}
              />
            ) : (
              filteredDoctors.map((d) => (
                <DoctorCard
                  key={d.id}
                  doctor={{ ...d, nextAvailable: nextLabel(d) }}
                  onPress={() => setBookingDoctor(d)}
                  onBook={() => setBookingDoctor(d)}
                />
              ))
            )}
          </>
        )}

        {tab === 'appointments' && (
          <>
            <PageTitle title="My visits" subtitle="Sri Lanka time (UTC+05:30)" />
            <SegmentedControl
              options={[
                { id: 'upcoming', label: 'Upcoming', count: upcoming.length },
                { id: 'past', label: 'History', count: past.length },
              ]}
              value={apptFilter}
              onChange={(id) => setApptFilter(id as 'upcoming' | 'past')}
            />
            {apptFilter === 'upcoming' &&
              (upcoming.length ? (
                upcoming.map(renderAppointment)
              ) : (
                <EmptyState
                  icon="calendar"
                  title="No upcoming visits"
                  message="Booked visits appear here with your QR pass."
                  actionLabel="Find a doctor"
                  onAction={() => setTab('doctors')}
                />
              ))}
            {apptFilter === 'past' &&
              (past.length ? (
                past.map(renderAppointment)
              ) : (
                <EmptyState icon="clock" title="No past visits" message="Completed and cancelled visits are listed here." />
              ))}
          </>
        )}

        {tab === 'profile' && (
          <ProfileScreen
            name={user.fullName}
            subtitle={user.phone}
            badge="Patient"
            detailsTitle="Personal details"
            details={[
              { icon: 'phone', label: 'Mobile', value: user.phone },
              ...(user.age !== undefined && user.gender
                ? [{ icon: 'user' as const, label: 'Age / Gender', value: `${user.age} · ${user.gender}` }]
                : []),
              { icon: 'globe', label: 'Language', value: localeLabel(locale) },
              { icon: 'calendar', label: 'Completed visits', value: `${mine.filter((a) => a.status === 'COMPLETED').length}` },
            ]}
          />
        )}
      </AppShell>

      <BookingSheet
        doctor={bookingDoctor}
        patient={user}
        onClose={() => setBookingDoctor(null)}
        onViewPass={(id) => {
          setBookingDoctor(null);
          setTab('appointments');
          setApptFilter('upcoming');
          setPassId(id);
        }}
      />

      <FullScreenSheet visible={Boolean(pass && passDoctor)} title="Appointment pass" onClose={() => setPassId(null)}>
        {pass && passDoctor && (
          <>
            <QrPassCard
              bookingRef={pass.ref}
              token={pass.token}
              patientName={pass.patientName}
              doctorName={passDoctor.name}
              doctorTitle={passDoctor.title}
              clinicName={CLINIC.name}
              room={passDoctor.room}
              date={pass.date}
              time={pass.time}
              feeLkr={pass.feeLkr}
              paymentStatus={pass.paymentStatus}
              status={pass.status}
              arriveNote={`Please arrive ${CLINIC.bookingPolicy.arriveBeforeMinutes} minutes early. The QR code holds only your booking ID — no medical data.`}
            />
            {(pass.status === 'PENDING' || pass.status === 'CONFIRMED') && (
              <View style={styles.quickRow}>
                <QuickAction icon="pin" label="Directions" onPress={openDirections} />
                <QuickAction icon="phone" label="Call clinic" tone="success" onPress={callClinic} />
                <QuickAction icon="close" label="Cancel visit" tone="danger" onPress={() => confirmCancel(pass)} />
              </View>
            )}
            <AppText variant="caption" tone="subtle" align="center">{CLINIC.address}</AppText>
          </>
        )}
      </FullScreenSheet>
    </>
  );
};

const styles = StyleSheet.create({
  quickRow: { flexDirection: 'row', gap: spacing.sm },
  bleed: { marginHorizontal: -spacing.lg },
  hRow: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  hRowTight: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  listCard: { paddingVertical: spacing.xs },
});
