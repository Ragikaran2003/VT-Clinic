import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { type AuthUser } from '../../../app/store/useAuthStore';
import { bookedTimesFor, useClinicStore, type Appointment, type PaymentMethod } from '../../../app/store/useClinicStore';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  DateChip,
  Divider,
  FormField,
  FullScreenSheet,
  Icon,
  IconBox,
  InfoRow,
  MetaItem,
  Notice,
  RatingPill,
  SectionHeader,
  StatusBadge,
  TextInput,
  TimeSlot,
} from '../../../components';
import { CLINIC } from '../../../core/clinic';
import { isDoctorAvailableOn, slotsForDate, type Doctor } from '../../../core/scheduling';
import { colors, radii, spacing } from '../../../core/theme/tokens';
import {
  formatDateLong,
  formatLkr,
  formatTime,
  formatWeekdays,
  nextDays,
  todayISO,
} from '../../../core/utils/format';

type Step = 'select' | 'review' | 'done';

export const BookingSheet: React.FC<{
  doctor: Doctor | null;
  patient: AuthUser;
  onClose: () => void;
  onViewPass: (appointmentId: string) => void;
}> = ({ doctor, patient, onClose, onViewPass }) => {
  const appointments = useClinicStore((s) => s.appointments);
  const book = useClinicStore((s) => s.book);

  const days = useMemo(() => nextDays(CLINIC.bookingPolicy.maxAdvanceDays), []);
  const [step, setStep] = useState<Step>('select');
  const [date, setDate] = useState<string>(todayISO());
  const [time, setTime] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('PAY_AT_CLINIC');
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState<Appointment | null>(null);

  // Reset whenever a new doctor is opened; preselect the first day with free slots.
  useEffect(() => {
    if (!doctor) return;
    const firstOpen =
      days.find((d) => slotsForDate(doctor, d, bookedTimesFor(appointments, doctor.id, d)).some((s) => s.available)) ??
      days[0];
    setStep('select');
    setDate(firstOpen);
    setTime(null);
    setReason('');
    setPayment('PAY_AT_CLINIC');
    setError(null);
    setBooked(null);
  }, [doctor?.id]);

  if (!doctor) return null;

  const slots = slotsForDate(doctor, date, bookedTimesFor(appointments, doctor.id, date));
  const freeCount = slots.filter((s) => s.available).length;

  const confirm = () => {
    if (!time) return;
    const res = book({
      patientId: patient.id,
      patientName: patient.fullName,
      patientPhone: patient.phone,
      patientAge: patient.age,
      patientGender: patient.gender,
      doctorId: doctor.id,
      date,
      time,
      reason,
      paymentMethod: payment,
    });
    if (!res.ok) {
      setError(res.error);
      setStep('select');
      setTime(null);
      return;
    }
    setBooked(res.appointment);
    setStep('done');
  };

  const title = step === 'select' ? 'Doctor profile' : step === 'review' ? 'Review booking' : 'Booking placed';

  const footer =
    step === 'select' ? (
      <View style={styles.footerRow}>
        <View style={styles.flex1}>
          <AppText variant="caption" tone="muted">{time ? `${formatTime(time)} · ${formatDateLong(date).split(',')[0]}` : 'Consultation fee'}</AppText>
          <AppText variant="heading">{formatLkr(doctor.feeLkr)}</AppText>
        </View>
        <Button
          label={time ? 'Continue' : 'Select a time'}
          iconRight={time ? 'chevronRight' : undefined}
          onPress={() => {
            setError(null);
            setStep('review');
          }}
          disabled={!time}
          style={styles.footerBtn}
        />
      </View>
    ) : step === 'review' ? (
      <View style={styles.footerRow}>
        <Button label="Back" variant="outline" onPress={() => setStep('select')} style={styles.backBtn} />
        <Button
          label={payment === 'ONLINE' ? `Pay ${formatLkr(doctor.feeLkr)}` : 'Confirm booking'}
          onPress={confirm}
          style={styles.flex1}
        />
      </View>
    ) : (
      <View style={styles.footerRow}>
        <Button label="Done" variant="outline" onPress={onClose} style={styles.backBtn} />
        <Button label="View appointment pass" icon="qr" onPress={() => booked && onViewPass(booked.id)} style={styles.flex1} />
      </View>
    );

  return (
    <FullScreenSheet visible={doctor !== null} title={title} onClose={step === 'review' ? () => setStep('select') : onClose} footer={footer}>
      {step === 'select' && (
        <>
          <View style={styles.profileHead}>
            <Avatar name={doctor.name} source={doctor.avatar} size={84} rounded="squircle" verified />
            <View style={styles.flex1}>
              <AppText variant="title">{doctor.name}</AppText>
              <AppText variant="label" tone="primary">{doctor.title}</AppText>
              <AppText variant="caption" tone="muted">{doctor.qualifications}</AppText>
              <View style={styles.badgeRow}>
                <StatusBadge status={doctor.bookingMode} />
                <Badge label={doctor.slmcNo} tone="neutral" />
              </View>
            </View>
          </View>

          <View style={styles.statsRow}>
            <Stat value={`${doctor.experienceYears}+`} label="Years exp." />
            <View style={styles.statSep} />
            <Stat value={`${(doctor.patientsTreated / 1000).toFixed(1)}K`} label="Patients" />
            <View style={styles.statSep} />
            <View style={styles.stat}>
              <View style={styles.statRating}>
                <Icon name="star" size={16} color={colors.star} />
                <AppText variant="heading">{doctor.rating.toFixed(1)}</AppText>
              </View>
              <AppText variant="caption" tone="muted">{doctor.reviewCount} reviews</AppText>
            </View>
          </View>

          <View style={styles.block}>
            <AppText variant="subheading">About</AppText>
            <AppText variant="body" tone="secondary">{doctor.bio}</AppText>
            <View style={styles.metaWrap}>
              <MetaItem icon="globe" text={doctor.languages.join(', ')} />
              <MetaItem icon="pin" text={doctor.room} />
              <MetaItem icon="calendar" text={`${formatWeekdays(doctor.schedule.days)} · ${formatTime(doctor.schedule.start)} – ${formatTime(doctor.schedule.end)}`} />
            </View>
          </View>

          {error && <Notice tone="danger" icon="info" title="Slot unavailable" message={error} />}

          <View style={styles.block}>
            <SectionHeader title="Select date" subtitle={formatDateLong(date)} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateRow}>
              {days.map((d) => (
                <DateChip
                  key={d}
                  iso={d}
                  isToday={d === todayISO()}
                  selected={d === date}
                  disabled={!isDoctorAvailableOn(doctor, d)}
                  onPress={() => {
                    setDate(d);
                    setTime(null);
                  }}
                />
              ))}
            </ScrollView>
          </View>

          <View style={styles.block}>
            <SectionHeader
              title="Available time"
              subtitle={slots.length ? `${freeCount} of ${slots.length} slots free · ${doctor.schedule.slotMinutes} min each` : undefined}
            />
            {slots.length === 0 ? (
              <Notice tone="neutral" icon="calendar" message="The doctor is not available on this day. Please pick another date." />
            ) : freeCount === 0 ? (
              <Notice tone="warning" icon="clock" message="All slots for this day are booked or have passed. Please choose another date." />
            ) : (
              <View style={styles.slotGrid}>
                {slots.map((s) => (
                  <TimeSlot key={s.time} time={s.time} selected={time === s.time} disabled={!s.available} onPress={() => setTime(s.time)} />
                ))}
              </View>
            )}
          </View>

          {doctor.reviews.length > 0 && (
            <View style={styles.block}>
              <SectionHeader title="Patient reviews" subtitle={`${doctor.reviewCount} verified reviews`} />
              {doctor.reviews.map((r) => (
                <Card key={r.id} variant="outlined" style={styles.review}>
                  <View style={styles.rowBetween}>
                    <AppText variant="label">{r.author}</AppText>
                    <RatingPill rating={r.rating} />
                  </View>
                  <AppText variant="body" tone="secondary">{r.comment}</AppText>
                  <AppText variant="caption" tone="subtle">{r.date}</AppText>
                </Card>
              ))}
            </View>
          )}
        </>
      )}

      {step === 'review' && time && (
        <>
          <Card style={styles.summaryCard}>
            <View style={styles.summaryHead}>
              <Avatar name={doctor.name} source={doctor.avatar} size={52} rounded="squircle" />
              <View style={styles.flex1}>
                <AppText variant="subheading">{doctor.name}</AppText>
                <AppText variant="caption" tone="muted">{doctor.title}</AppText>
              </View>
            </View>
            <Divider />
            <InfoRow icon="calendar" label="Date" value={formatDateLong(date)} />
            <InfoRow icon="clock" label="Time" value={formatTime(time)} />
            <InfoRow icon="pin" label="Location" value={`${CLINIC.name}, ${doctor.room}`} />
            <InfoRow icon="user" label="Patient" value={patient.fullName} last />
          </Card>

          <FormField label="Reason for visit" optional hint="Helps the doctor prepare for your consultation.">
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="e.g. Chest pain for 2 days, follow-up visit…"
              multiline
              maxLength={200}
            />
          </FormField>

          <View style={styles.block}>
            <AppText variant="label" tone="secondary">Payment method</AppText>
            <PaymentOption
              selected={payment === 'PAY_AT_CLINIC'}
              title="Pay at clinic"
              subtitle="Cash or card at the reception desk"
              icon="wallet"
              onPress={() => setPayment('PAY_AT_CLINIC')}
            />
            <PaymentOption
              selected={payment === 'ONLINE'}
              title="Pay online"
              subtitle="Visa, Mastercard, Amex · secure LKR payment"
              icon="shield"
              onPress={() => setPayment('ONLINE')}
            />
          </View>

          <Card style={styles.summaryCard}>
            <InfoRow label="Consultation fee" value={formatLkr(doctor.feeLkr)} />
            <InfoRow label="Booking fee" value="Free" />
            <View style={styles.totalRow}>
              <AppText variant="subheading">Total</AppText>
              <AppText variant="title" tone="primary">{formatLkr(doctor.feeLkr)}</AppText>
            </View>
          </Card>

          {doctor.bookingMode === 'APPROVAL_REQUIRED' && (
            <Notice
              tone="warning"
              icon="clock"
              title="Doctor approval needed"
              message="Your request will be confirmed after the doctor approves it. You'll see the update under Appointments."
            />
          )}
          <Notice
            tone="info"
            message={`Free cancellation up to ${CLINIC.bookingPolicy.cancelBeforeHours} hours before your appointment. Please arrive ${CLINIC.bookingPolicy.arriveBeforeMinutes} minutes early.`}
          />
        </>
      )}

      {step === 'done' && booked && (
        <View style={styles.done}>
          <View style={styles.doneIcon}>
            <Icon name="check" size={40} color={colors.white} />
          </View>
          <AppText variant="display" align="center">
            {booked.status === 'PENDING' ? 'Request sent' : 'Appointment confirmed'}
          </AppText>
          <AppText variant="body" tone="muted" align="center">
            {booked.status === 'PENDING'
              ? `${doctor.name} will review your request. We'll notify you once it's approved.`
              : `Your visit with ${doctor.name} is booked. Show your pass at reception to check in.`}
          </AppText>
          <Card style={[styles.summaryCard, styles.doneCard]}>
            <InfoRow label="Booking ID" value={booked.ref} />
            <InfoRow label="Token number" value={`#${booked.token.toString().padStart(2, '0')}`} />
            <InfoRow label="Date & time" value={`${formatDateLong(booked.date).split(',').slice(0, 2).join(',')} · ${formatTime(booked.time)}`} />
            <InfoRow label="Payment" value={booked.paymentStatus === 'PAID' ? `Paid · ${formatLkr(booked.feeLkr)}` : `Pay at clinic · ${formatLkr(booked.feeLkr)}`} last />
          </Card>
        </View>
      )}
    </FullScreenSheet>
  );
};

const Stat: React.FC<{ value: string; label: string }> = ({ value, label }) => (
  <View style={styles.stat}>
    <AppText variant="heading">{value}</AppText>
    <AppText variant="caption" tone="muted">{label}</AppText>
  </View>
);

const PaymentOption: React.FC<{
  selected: boolean;
  title: string;
  subtitle: string;
  icon: 'wallet' | 'shield';
  onPress: () => void;
}> = ({ selected, title, subtitle, icon, onPress }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="radio"
    accessibilityState={{ checked: selected }}
    style={[styles.payOption, selected && styles.payOptionActive]}
  >
    <IconBox icon={icon} tone={selected ? 'primary' : 'neutral'} size={40} />
    <View style={styles.flex1}>
      <AppText variant="bodyStrong">{title}</AppText>
      <AppText variant="caption" tone="muted">{subtitle}</AppText>
    </View>
    <View style={[styles.radio, selected && styles.radioActive]}>{selected && <View style={styles.radioDot} />}</View>
  </Pressable>
);

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  block: { gap: spacing.md },
  footerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  footerBtn: { minWidth: 160 },
  backBtn: { minWidth: 96 },

  profileHead: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center', paddingTop: spacing.sm },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statRating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statSep: { width: 1, backgroundColor: colors.divider },
  metaWrap: { gap: 8 },

  dateRow: { gap: spacing.sm, paddingRight: spacing.lg },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'flex-start' },
  review: { gap: 6, padding: spacing.md },

  summaryCard: { paddingVertical: spacing.sm, gap: 0 },
  summaryHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.md },

  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  payOptionActive: { borderColor: colors.primary, backgroundColor: '#F6FBFB' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.subtle, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },

  done: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxl },
  doneIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 8,
    borderColor: colors.successSoft,
  },
  doneCard: { alignSelf: 'stretch', marginTop: spacing.md },
});

