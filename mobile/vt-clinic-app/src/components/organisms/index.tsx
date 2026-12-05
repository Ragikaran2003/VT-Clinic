import React, { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { colors, radii, shadows, spacing } from '../../core/theme/tokens';
import { dayNumber, formatDateLabel, formatLkr, formatTime, monthShort } from '../../core/utils/format';
import { AppText, Avatar, Badge, Button, Card, Divider, Icon, IconButton, type ButtonVariant } from '../atoms';
import { MetaItem, RatingPill, StatusBadge } from '../molecules';

/* ---------------- App header ---------------- */

export const AppHeader: React.FC<{
  eyebrow: string;
  title: string;
  avatarName: string;
  avatar?: ImageSourcePropType;
  onAvatarPress?: () => void;
  onBellPress?: () => void;
  hasNotifications?: boolean;
}> = ({ eyebrow, title, avatarName, avatar, onAvatarPress, onBellPress, hasNotifications }) => (
  <View style={styles.header}>
    <Pressable onPress={onAvatarPress} disabled={!onAvatarPress} hitSlop={6}>
      <Avatar name={avatarName} source={avatar} size={44} />
    </Pressable>
    <View style={styles.flex1}>
      <AppText variant="caption" tone="muted">{eyebrow}</AppText>
      <AppText variant="heading" numberOfLines={1}>{title}</AppText>
    </View>
    {onBellPress && (
      <IconButton icon="bell" onPress={onBellPress} badge={hasNotifications} accessibilityLabel="Notifications" />
    )}
  </View>
);

/* ---------------- Clinic ---------------- */

export const ClinicHeroCard: React.FC<{
  image: ImageSourcePropType;
  name: string;
  subtitle: string;
  address: string;
  rating: number;
  reviewCount: number;
  isOpen: boolean;
  openLabel: string;
  onPress?: () => void;
}> = ({ image, name, subtitle, address, rating, reviewCount, isOpen, openLabel, onPress }) => (
  <Card padded={false} onPress={onPress} style={styles.heroCard}>
    <Image source={image} style={styles.heroImage} />
    <View style={styles.heroStatus}>
      <View style={[styles.liveDot, { backgroundColor: isOpen ? '#22C55E' : colors.subtle }]} />
      <Text style={styles.heroStatusText}>{openLabel}</Text>
    </View>
    <View style={styles.heroBody}>
      <View style={styles.rowBetween}>
        <View style={styles.flex1}>
          <AppText variant="title">{name}</AppText>
          <AppText variant="caption" tone="muted">{subtitle}</AppText>
        </View>
        <RatingPill rating={rating} count={reviewCount} />
      </View>
      <MetaItem icon="pin" text={address} />
    </View>
  </Card>
);

/* ---------------- Doctors ---------------- */

interface DoctorCardData {
  name: string;
  title: string;
  specialty: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  feeLkr: number;
  avatar?: ImageSourcePropType;
  nextAvailable: string | null;
  bookingMode: 'INSTANT' | 'APPROVAL_REQUIRED';
}

export const DoctorCard: React.FC<{ doctor: DoctorCardData; onPress: () => void; onBook: () => void }> = ({
  doctor,
  onPress,
  onBook,
}) => (
  <Card onPress={onPress} style={styles.docCard}>
    <View style={styles.docTop}>
      <Avatar name={doctor.name} source={doctor.avatar} size={64} rounded="squircle" verified />
      <View style={styles.docInfo}>
        <AppText variant="subheading" numberOfLines={1}>{doctor.name}</AppText>
        <AppText variant="caption" tone="primary" weight="600">{doctor.title}</AppText>
        <View style={styles.docMetaRow}>
          <RatingPill rating={doctor.rating} count={doctor.reviewCount} />
          <View style={styles.dotSep} />
          <AppText variant="caption" tone="muted">{doctor.experienceYears} yrs exp.</AppText>
        </View>
      </View>
    </View>
    <Divider />
    <View style={styles.docFooter}>
      <View style={styles.flex1}>
        <AppText variant="caption" tone="muted">Next available</AppText>
        <AppText variant="label" tone={doctor.nextAvailable ? 'success' : 'muted'}>
          {doctor.nextAvailable ?? 'Fully booked this week'}
        </AppText>
      </View>
      <View style={styles.feeBlock}>
        <AppText variant="caption" tone="muted">Fee</AppText>
        <AppText variant="label">{formatLkr(doctor.feeLkr)}</AppText>
      </View>
      <Button label="Book" size="sm" onPress={onBook} disabled={!doctor.nextAvailable} />
    </View>
  </Card>
);

export const DoctorMiniCard: React.FC<{
  name: string;
  specialty: string;
  rating: number;
  avatar?: ImageSourcePropType;
  availableToday: boolean;
  onPress: () => void;
}> = ({ name, specialty, rating, avatar, availableToday, onPress }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.mini, shadows.card, pressed && { opacity: 0.85 }]}>
    <Avatar name={name} source={avatar} size={56} rounded="squircle" />
    <AppText variant="label" numberOfLines={1} style={styles.miniName}>{name}</AppText>
    <AppText variant="caption" tone="muted" numberOfLines={1}>{specialty}</AppText>
    <View style={styles.miniFooter}>
      <RatingPill rating={rating} />
      <Badge label={availableToday ? 'Today' : 'Off today'} tone={availableToday ? 'success' : 'neutral'} />
    </View>
  </Pressable>
);

/* ---------------- Appointments ---------------- */

export interface CardAction {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
}

const DateBlock: React.FC<{ iso: string; muted?: boolean }> = ({ iso, muted }) => (
  <View style={[styles.dateBlock, muted && styles.dateBlockMuted]}>
    <Text style={[styles.dateBlockMonth, muted && { color: colors.muted }]}>{monthShort(iso).toUpperCase()}</Text>
    <Text style={[styles.dateBlockDay, muted && { color: colors.inkSecondary }]}>{dayNumber(iso)}</Text>
  </View>
);

export const AppointmentCard: React.FC<{
  date: string;
  time: string;
  token: number;
  doctorName: string;
  doctorTitle: string;
  doctorAvatar?: ImageSourcePropType;
  room: string;
  status: string;
  paymentStatus: string;
  feeLkr: number;
  muted?: boolean;
  actions?: CardAction[];
  onPress?: () => void;
}> = ({
  date,
  time,
  token,
  doctorName,
  doctorTitle,
  doctorAvatar,
  room,
  status,
  paymentStatus,
  feeLkr,
  muted,
  actions,
  onPress,
}) => (
  <Card onPress={onPress} style={styles.aptCard}>
    <StatusBadge status={status} />
    <View style={styles.aptMain}>
      <DateBlock iso={date} muted={muted} />
      <View style={styles.flex1}>
        <AppText variant="subheading" numberOfLines={1}>{doctorName}</AppText>
        <AppText variant="caption" tone="muted" numberOfLines={1}>{doctorTitle}</AppText>
        <View style={styles.aptMeta}>
          <MetaItem icon="clock" text={`${formatDateLabel(date)} · ${formatTime(time)}`} tone={muted ? 'muted' : 'primary'} />
        </View>
      </View>
      <Avatar name={doctorName} source={doctorAvatar} size={42} />
    </View>
    <View style={styles.aptInfoStrip}>
      <View style={styles.aptInfoCell}>
        <AppText variant="caption" tone="muted">Token</AppText>
        <AppText variant="label">#{token.toString().padStart(2, '0')}</AppText>
      </View>
      <View style={styles.aptInfoSep} />
      <View style={[styles.aptInfoCell, styles.flex1]}>
        <AppText variant="caption" tone="muted">Room</AppText>
        <AppText variant="label" numberOfLines={1}>{room.split(' · ')[0]}</AppText>
      </View>
      <View style={styles.aptInfoSep} />
      <View style={styles.aptInfoCell}>
        <AppText variant="caption" tone="muted">{paymentStatus === 'PAID' ? 'Paid' : paymentStatus === 'REFUNDED' ? 'Refunded' : 'Pay at clinic'}</AppText>
        <AppText variant="label">{formatLkr(feeLkr)}</AppText>
      </View>
    </View>
    {actions && actions.length > 0 && (
      <View style={styles.actionRow}>
        {actions.map((a) => (
          <Button key={a.label} label={a.label} onPress={a.onPress} variant={a.variant ?? 'soft'} size="sm" style={styles.flex1} />
        ))}
      </View>
    )}
  </Card>
);

/** Staff-facing appointment row used by reception, doctor and admin. */
export const QueueCard: React.FC<{
  token: number;
  time: string;
  patientName: string;
  patientMeta: string;
  reason: string;
  doctorName?: string;
  status: string;
  paymentStatus: string;
  highlight?: boolean;
  actions?: CardAction[];
}> = ({ token, time, patientName, patientMeta, reason, doctorName, status, paymentStatus, highlight, actions }) => {
  const done = status === 'COMPLETED' || status === 'CANCELLED' || status === 'NO_SHOW';
  return (
    <Card style={[styles.queueCard, highlight ? styles.queueHighlight : {}]}>
      <View style={styles.queueTop}>
        <View style={[styles.token, done && styles.tokenDone, highlight && styles.tokenActive]}>
          <Text style={[styles.tokenLabel, highlight && styles.onPrimary]}>TOKEN</Text>
          <Text style={[styles.tokenNum, done && { color: colors.muted }, highlight && styles.onPrimary]}>
            {token.toString().padStart(2, '0')}
          </Text>
        </View>
        <View style={styles.flex1}>
          <View style={styles.rowBetween}>
            <AppText variant="subheading" numberOfLines={1} style={styles.flex1}>{patientName}</AppText>
            <AppText variant="label" tone={done ? 'muted' : 'primary'}>{formatTime(time)}</AppText>
          </View>
          <AppText variant="caption" tone="muted" numberOfLines={1}>{patientMeta}</AppText>
          <AppText variant="caption" tone="secondary" numberOfLines={1}>{reason}</AppText>
          {doctorName && <MetaItem icon="medical" text={doctorName} />}
        </View>
      </View>
      <View style={styles.queueBadges}>
        <StatusBadge status={status} />
        <StatusBadge status={paymentStatus} />
      </View>
      {actions && actions.length > 0 && (
        <View style={styles.actionRow}>
          {actions.map((a) => (
            <Button key={a.label} label={a.label} onPress={a.onPress} variant={a.variant ?? 'soft'} size="sm" style={styles.flex1} />
          ))}
        </View>
      )}
    </Card>
  );
};

/* ---------------- QR pass ---------------- */

const QR_SIZE = 21;

const buildQrMatrix = (seed: string): boolean[][] => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };
  const inFinder = (r: number, c: number) => {
    const zones = [
      [0, 0],
      [0, QR_SIZE - 7],
      [QR_SIZE - 7, 0],
    ];
    for (const [zr, zc] of zones) {
      if (r >= zr - 1 && r <= zr + 7 && c >= zc - 1 && c <= zc + 7) {
        const rr = r - zr;
        const cc = c - zc;
        if (rr < 0 || rr > 6 || cc < 0 || cc > 6) return { zone: true, dark: false };
        const ring = rr === 0 || rr === 6 || cc === 0 || cc === 6;
        const core = rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4;
        return { zone: true, dark: ring || core };
      }
    }
    return { zone: false, dark: false };
  };
  return Array.from({ length: QR_SIZE }, (_, r) =>
    Array.from({ length: QR_SIZE }, (_, c) => {
      const f = inFinder(r, c);
      if (f.zone) return f.dark;
      if (r === 6 || c === 6) return (r + c) % 2 === 0;
      return rand() > 0.52;
    }),
  );
};

export const QrPassCard: React.FC<{
  bookingRef: string;
  token: number;
  patientName: string;
  doctorName: string;
  doctorTitle: string;
  clinicName: string;
  room: string;
  date: string;
  time: string;
  feeLkr: number;
  paymentStatus: string;
  status: string;
  arriveNote: string;
}> = ({ bookingRef, token, patientName, doctorName, doctorTitle, clinicName, room, date, time, feeLkr, paymentStatus, status, arriveNote }) => {
  const matrix = useMemo(() => buildQrMatrix(bookingRef), [bookingRef]);
  const cell = 7;
  return (
    <View style={[styles.pass, shadows.raised]}>
      <View style={styles.passHead}>
        <View>
          <Text style={styles.passBrand}>{clinicName.toUpperCase()} · APPOINTMENT PASS</Text>
          <Text style={styles.passRef}>{bookingRef}</Text>
        </View>
        <View style={styles.passToken}>
          <Text style={styles.passTokenLabel}>TOKEN</Text>
          <Text style={styles.passTokenNum}>{token.toString().padStart(2, '0')}</Text>
        </View>
      </View>

      <View style={styles.passBody}>
        <View style={styles.qrFrame}>
          {matrix.map((row, r) => (
            <View key={r} style={styles.qrRow}>
              {row.map((dark, c) => (
                <View key={c} style={{ width: cell, height: cell, backgroundColor: dark ? colors.ink : colors.white }} />
              ))}
            </View>
          ))}
        </View>
        <AppText variant="caption" tone="muted" align="center">Show this code at reception to check in</AppText>
        <StatusBadge status={status} style={styles.center} />
      </View>

      <View style={styles.passCutRow}>
        <View style={[styles.passNotch, styles.passNotchLeft]} />
        <View style={styles.passDash} />
        <View style={[styles.passNotch, styles.passNotchRight]} />
      </View>

      <View style={styles.passDetails}>
        <View style={styles.passGrid}>
          <PassField label="Patient" value={patientName} />
          <PassField label="Doctor" value={doctorName} sub={doctorTitle} />
          <PassField label="Date" value={formatDateLabel(date)} />
          <PassField label="Time" value={formatTime(time)} />
          <PassField label="Room" value={room} />
          <PassField label={paymentStatus === 'PAID' ? 'Paid online' : 'Pay at clinic'} value={formatLkr(feeLkr)} />
        </View>
        <View style={styles.passNote}>
          <Icon name="info" size={16} color={colors.primary} />
          <AppText variant="caption" tone="secondary" style={styles.flex1}>{arriveNote}</AppText>
        </View>
      </View>
    </View>
  );
};

const PassField: React.FC<{ label: string; value: string; sub?: string }> = ({ label, value, sub }) => (
  <View style={styles.passField}>
    <AppText variant="caption" tone="muted">{label}</AppText>
    <AppText variant="label" numberOfLines={2}>{value}</AppText>
    {sub ? <AppText variant="caption" tone="muted" numberOfLines={1}>{sub}</AppText> : null}
  </View>
);

/* ---------------- Profile ---------------- */

export const ProfileHeaderCard: React.FC<{
  name: string;
  subtitle: string;
  badge: string;
  avatar?: ImageSourcePropType;
}> = ({ name, subtitle, badge, avatar }) => (
  <Card style={styles.profileCard}>
    <Avatar name={name} source={avatar} size={72} verified />
    <View style={styles.flex1}>
      <AppText variant="title" numberOfLines={1}>{name}</AppText>
      <AppText variant="body" tone="muted" numberOfLines={1}>{subtitle}</AppText>
      <Badge label={badge} tone="primary" style={styles.profileBadge} />
    </View>
  </Card>
);

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  center: { alignSelf: 'center' },
  onPrimary: { color: colors.white },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  actionRow: { flexDirection: 'row', gap: spacing.sm },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    backgroundColor: colors.background,
  },

  heroCard: { overflow: 'hidden' },
  heroImage: { width: '100%', height: 150, backgroundColor: colors.divider },
  heroStatus: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15,23,42,0.72)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  heroStatusText: { color: colors.white, fontSize: 12, fontWeight: '600' },
  heroBody: { padding: spacing.lg, gap: spacing.sm },

  docCard: { gap: spacing.md },
  docTop: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  docInfo: { flex: 1, gap: 2 },
  docMetaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 4 },
  dotSep: { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.subtle },
  docFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  feeBlock: { alignItems: 'flex-end' },

  mini: {
    width: 150,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 2,
  },
  miniName: { marginTop: spacing.sm },
  miniFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },

  aptCard: { gap: spacing.md },
  aptMain: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  aptMeta: { marginTop: 4 },
  dateBlock: {
    width: 52,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBlockMuted: { backgroundColor: colors.surfaceAlt },
  dateBlockMonth: { fontSize: 11, fontWeight: '700', color: colors.primary, letterSpacing: 0.6 },
  dateBlockDay: { fontSize: 20, fontWeight: '800', color: colors.primaryDark },
  aptInfoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  aptInfoCell: { gap: 1 },
  aptInfoSep: { width: 1, alignSelf: 'stretch', backgroundColor: colors.border },

  queueCard: { gap: spacing.md, padding: spacing.md },
  queueHighlight: { borderColor: colors.primary, borderWidth: 1.5 },
  queueTop: { flexDirection: 'row', gap: spacing.md },
  token: {
    width: 54,
    height: 58,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenActive: { backgroundColor: colors.primary },
  tokenDone: { backgroundColor: colors.surfaceAlt },
  tokenLabel: { fontSize: 9, fontWeight: '700', color: colors.muted, letterSpacing: 0.6 },
  tokenNum: { fontSize: 20, fontWeight: '800', color: colors.primaryDark },
  queueBadges: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },

  pass: { backgroundColor: colors.surface, borderRadius: radii.xl, overflow: 'hidden' },
  passHead: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passBrand: { color: '#CDEBEE', fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  passRef: { color: colors.white, fontSize: 22, fontWeight: '800', marginTop: 2, letterSpacing: 0.5 },
  passToken: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignItems: 'center',
  },
  passTokenLabel: { color: '#CDEBEE', fontSize: 9, fontWeight: '700', letterSpacing: 0.8 },
  passTokenNum: { color: colors.white, fontSize: 22, fontWeight: '800' },
  passBody: { alignItems: 'center', padding: spacing.xl, gap: spacing.md },
  qrFrame: {
    padding: 12,
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  qrRow: { flexDirection: 'row' },
  passCutRow: { flexDirection: 'row', alignItems: 'center', height: 20 },
  passNotch: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.background },
  passNotchLeft: { marginLeft: -10 },
  passNotchRight: { marginRight: -10 },
  passDash: { flex: 1, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: colors.border, marginHorizontal: 6 },
  passDetails: { padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.md },
  passGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
  passField: { width: '50%', paddingRight: spacing.sm, gap: 1 },
  passNote: { flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.primarySoft, padding: spacing.md, borderRadius: radii.md },

  profileCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  profileBadge: { marginTop: 6 },
});
