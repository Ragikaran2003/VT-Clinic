import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, shadows, spacing } from '../../core/theme/tokens';
import { dayNumber, dayShort, formatTime, monthShort } from '../../core/utils/format';
import { AppText, Badge, Button, Icon, TextInput, type BadgeTone, type IconName } from '../atoms';

export type MobileLocale = 'en-LK' | 'ta-LK' | 'si-LK';

/* ---------------- Form ---------------- */

export const FormField: React.FC<{
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}> = ({ label, hint, error, optional, children }) => (
  <View style={styles.field}>
    <View style={styles.fieldLabelRow}>
      <AppText variant="label" tone="secondary">{label}</AppText>
      {optional && <AppText variant="caption" tone="subtle">Optional</AppText>}
    </View>
    {children}
    {error ? (
      <AppText variant="caption" tone="danger">{error}</AppText>
    ) : hint ? (
      <AppText variant="caption" tone="muted">{hint}</AppText>
    ) : null}
  </View>
);

export const SearchBar: React.FC<{
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}> = ({ value, onChangeText, placeholder }) => (
  <TextInput
    value={value}
    onChangeText={onChangeText}
    placeholder={placeholder}
    leftIcon="search"
    returnKeyType="search"
    autoCorrect={false}
    right={
      value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8} accessibilityLabel="Clear search">
          <Icon name="close" size={16} color={colors.muted} />
        </Pressable>
      ) : undefined
    }
  />
);

/* ---------------- Selection ---------------- */

export const Chip: React.FC<{
  label: string;
  selected?: boolean;
  count?: number;
  onPress: () => void;
}> = ({ label, selected, count, onPress }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityState={{ selected }}
    style={({ pressed }) => [styles.chip, selected && styles.chipActive, pressed && { opacity: 0.8 }]}
  >
    <Text style={[styles.chipText, selected && styles.chipTextActive]}>{label}</Text>
    {typeof count === 'number' && (
      <View style={[styles.chipCount, selected && styles.chipCountActive]}>
        <Text style={[styles.chipCountText, selected && styles.chipCountTextActive]}>{count}</Text>
      </View>
    )}
  </Pressable>
);

export const SegmentedControl: React.FC<{
  options: { id: string; label: string; count?: number }[];
  value: string;
  onChange: (id: string) => void;
}> = ({ options, value, onChange }) => (
  <View style={styles.segment}>
    {options.map((o) => {
      const active = o.id === value;
      return (
        <Pressable
          key={o.id}
          onPress={() => onChange(o.id)}
          accessibilityRole="tab"
          accessibilityState={{ selected: active }}
          style={[styles.segmentItem, active && styles.segmentItemActive]}
        >
          <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
            {o.label}
            {typeof o.count === 'number' ? `  ${o.count}` : ''}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

export const DateChip: React.FC<{
  iso: string;
  selected?: boolean;
  disabled?: boolean;
  isToday?: boolean;
  onPress: () => void;
}> = ({ iso, selected, disabled, isToday, onPress }) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityState={{ selected, disabled }}
    style={[styles.dateChip, selected && styles.dateChipActive, disabled && styles.dateChipDisabled]}
  >
    <Text style={[styles.dateDay, selected && styles.onPrimary, disabled && styles.disabledText]}>
      {isToday ? 'Today' : dayShort(iso)}
    </Text>
    <Text style={[styles.dateNum, selected && styles.onPrimary, disabled && styles.disabledText]}>{dayNumber(iso)}</Text>
    <Text style={[styles.dateMonth, selected && styles.onPrimarySoft, disabled && styles.disabledText]}>
      {disabled ? 'Off' : monthShort(iso)}
    </Text>
  </Pressable>
);

export const TimeSlot: React.FC<{
  time: string;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
}> = ({ time, selected, disabled, onPress }) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityState={{ selected, disabled }}
    style={[styles.slot, selected && styles.slotActive, disabled && styles.slotDisabled]}
  >
    <Text style={[styles.slotText, selected && styles.onPrimary, disabled && styles.slotTextDisabled]}>
      {formatTime(time)}
    </Text>
  </Pressable>
);

/* ---------------- Status ---------------- */

const STATUS_MAP: Record<string, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Awaiting approval', tone: 'warning' },
  CONFIRMED: { label: 'Confirmed', tone: 'primary' },
  CHECKED_IN: { label: 'Checked in', tone: 'info' },
  IN_CONSULTATION: { label: 'In consultation', tone: 'success' },
  COMPLETED: { label: 'Completed', tone: 'neutral' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
  NO_SHOW: { label: 'No-show', tone: 'danger' },
  PAID: { label: 'Paid', tone: 'success' },
  UNPAID: { label: 'Unpaid', tone: 'warning' },
  REFUNDED: { label: 'Refunded', tone: 'neutral' },
  INSTANT: { label: 'Instant booking', tone: 'success' },
  APPROVAL_REQUIRED: { label: 'Needs approval', tone: 'warning' },
};

export const StatusBadge: React.FC<{ status: string; style?: ViewStyle }> = ({ status, style }) => {
  const m = STATUS_MAP[status] ?? { label: status.replace(/_/g, ' '), tone: 'neutral' as BadgeTone };
  return <Badge label={m.label} tone={m.tone} dot style={style} />;
};

export const RatingPill: React.FC<{ rating: number; count?: number }> = ({ rating, count }) => (
  <View style={styles.rating}>
    <Icon name="star" size={13} color={colors.star} />
    <Text style={styles.ratingVal}>{rating.toFixed(1)}</Text>
    {typeof count === 'number' && <Text style={styles.ratingCount}>({count})</Text>}
  </View>
);

/* ---------------- Data display ---------------- */

const TONE_COLORS: Record<BadgeTone, { fg: string; bg: string }> = {
  primary: { fg: colors.primary, bg: colors.primarySoft },
  success: { fg: colors.success, bg: colors.successSoft },
  warning: { fg: colors.warning, bg: colors.warningSoft },
  danger: { fg: colors.danger, bg: colors.dangerSoft },
  info: { fg: colors.info, bg: colors.infoSoft },
  neutral: { fg: colors.inkSecondary, bg: '#EEF1F5' },
};

export const IconBox: React.FC<{ icon: IconName; tone?: BadgeTone; size?: number }> = ({
  icon,
  tone = 'primary',
  size = 40,
}) => (
  <View
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.3,
      backgroundColor: TONE_COLORS[tone].bg,
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Icon name={icon} size={size * 0.5} color={TONE_COLORS[tone].fg} />
  </View>
);

export const StatTile: React.FC<{
  label: string;
  value: string | number;
  icon: IconName;
  tone?: BadgeTone;
  hint?: string;
  style?: ViewStyle;
}> = ({ label, value, icon, tone = 'primary', hint, style }) => (
  <View style={[styles.stat, shadows.card, style]}>
    <IconBox icon={icon} tone={tone} size={34} />
    <AppText variant="title" style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
      {value}
    </AppText>
    <AppText variant="caption" tone="muted" numberOfLines={1}>{label}</AppText>
    {hint ? <AppText variant="caption" tone={tone === 'neutral' ? 'muted' : 'secondary'} numberOfLines={1}>{hint}</AppText> : null}
  </View>
);

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, subtitle, actionLabel, onAction }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.flex1}>
      <AppText variant="heading">{title}</AppText>
      {subtitle ? <AppText variant="caption" tone="muted">{subtitle}</AppText> : null}
    </View>
    {actionLabel && onAction && (
      <Pressable onPress={onAction} hitSlop={8} style={styles.sectionAction}>
        <AppText variant="label" tone="primary">{actionLabel}</AppText>
        <Icon name="chevronRight" size={14} color={colors.primary} />
      </Pressable>
    )}
  </View>
);

export const InfoRow: React.FC<{
  icon?: IconName;
  label: string;
  value: string;
  last?: boolean;
}> = ({ icon, label, value, last }) => (
  <View style={[styles.infoRow, !last && styles.rowDivider]}>
    {icon && <Icon name={icon} size={17} color={colors.muted} />}
    <AppText variant="body" tone="muted" style={styles.infoLabel}>{label}</AppText>
    <AppText variant="bodyStrong" style={styles.infoValue}>{value}</AppText>
  </View>
);

export const MenuRow: React.FC<{
  icon: IconName;
  title: string;
  subtitle?: string;
  value?: string;
  tone?: BadgeTone;
  danger?: boolean;
  last?: boolean;
  onPress?: () => void;
}> = ({ icon, title, subtitle, value, tone = 'neutral', danger, last, onPress }) => (
  <Pressable
    onPress={onPress}
    disabled={!onPress}
    style={({ pressed }) => [styles.menuRow, !last && styles.rowDivider, pressed && { opacity: 0.7 }]}
  >
    <IconBox icon={icon} tone={danger ? 'danger' : tone} size={36} />
    <View style={styles.flex1}>
      <AppText variant="bodyStrong" tone={danger ? 'danger' : 'default'}>{title}</AppText>
      {subtitle ? <AppText variant="caption" tone="muted">{subtitle}</AppText> : null}
    </View>
    {value ? <AppText variant="label" tone="muted">{value}</AppText> : null}
    {onPress && !danger && <Icon name="chevronRight" size={16} color={colors.subtle} />}
  </Pressable>
);

export const MetaItem: React.FC<{ icon: IconName; text: string; tone?: 'muted' | 'primary' | 'success' }> = ({
  icon,
  text,
  tone = 'muted',
}) => {
  const c = tone === 'primary' ? colors.primary : tone === 'success' ? colors.success : colors.muted;
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={14} color={c} />
      <AppText variant="caption" style={{ color: c }} numberOfLines={1}>{text}</AppText>
    </View>
  );
};

export const Notice: React.FC<{ tone?: BadgeTone; icon?: IconName; title?: string; message: string }> = ({
  tone = 'info',
  icon = 'info',
  title,
  message,
}) => (
  <View style={[styles.notice, { backgroundColor: TONE_COLORS[tone].bg }]}>
    <Icon name={icon} size={18} color={TONE_COLORS[tone].fg} />
    <View style={styles.flex1}>
      {title ? <AppText variant="label" style={{ color: TONE_COLORS[tone].fg }}>{title}</AppText> : null}
      <AppText variant="caption" tone="secondary">{message}</AppText>
    </View>
  </View>
);

export const EmptyState: React.FC<{
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, message, actionLabel, onAction }) => (
  <View style={styles.empty}>
    <IconBox icon={icon} tone="neutral" size={56} />
    <AppText variant="subheading" align="center">{title}</AppText>
    <AppText variant="body" tone="muted" align="center">{message}</AppText>
    {actionLabel && onAction && <Button label={actionLabel} onPress={onAction} variant="soft" size="sm" />}
  </View>
);

export const QuickAction: React.FC<{
  icon: IconName;
  label: string;
  tone?: BadgeTone;
  onPress: () => void;
}> = ({ icon, label, tone = 'primary', onPress }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.quick, pressed && { opacity: 0.75 }]}>
    <IconBox icon={icon} tone={tone} size={48} />
    <AppText variant="caption" tone="secondary" align="center" numberOfLines={2} weight="600">
      {label}
    </AppText>
  </Pressable>
);

/* ---------------- Navigation ---------------- */

export interface BottomTabItem {
  id: string;
  label: string;
  icon: IconName;
  badge?: number;
}

export const BottomTabBar: React.FC<{
  items: BottomTabItem[];
  activeId: string;
  onChange: (id: string) => void;
}> = ({ items, activeId, onChange }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, shadows.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {items.map((item) => {
        const active = item.id === activeId;
        const color = active ? colors.primary : colors.subtle;
        return (
          <Pressable
            key={item.id}
            onPress={() => onChange(item.id)}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            style={styles.tabItem}
          >
            <View style={[styles.tabIndicator, active && styles.tabIndicatorActive]}>
              <Icon name={item.icon} size={22} color={color} />
              {typeof item.badge === 'number' && item.badge > 0 && (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>{item.badge > 9 ? '9+' : item.badge}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.tabLabel, { color: active ? colors.primary : colors.muted }, active && styles.tabLabelActive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const LOCALES: { id: MobileLocale; label: string }[] = [
  { id: 'en-LK', label: 'English' },
  { id: 'ta-LK', label: 'தமிழ்' },
  { id: 'si-LK', label: 'සිංහල' },
];

export const localeLabel = (locale: MobileLocale) => LOCALES.find((l) => l.id === locale)?.label ?? 'English';

export const LanguageSwitcher: React.FC<{
  locale: MobileLocale;
  onChange: (locale: MobileLocale) => void;
}> = ({ locale, onChange }) => (
  <SegmentedControl
    options={LOCALES.map((l) => ({ id: l.id, label: l.label }))}
    value={locale}
    onChange={(id) => onChange(id as MobileLocale)}
  />
);

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  field: { gap: 6 },
  fieldLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.inkSecondary },
  chipTextActive: { color: colors.white },
  chipCount: { minWidth: 20, paddingHorizontal: 5, height: 18, borderRadius: 9, backgroundColor: colors.divider, alignItems: 'center', justifyContent: 'center' },
  chipCountActive: { backgroundColor: 'rgba(255,255,255,0.2)' },
  chipCountText: { fontSize: 11, fontWeight: '700', color: colors.muted },
  chipCountTextActive: { color: colors.white },

  segment: {
    flexDirection: 'row',
    backgroundColor: '#EBEEF3',
    borderRadius: radii.md,
    padding: 3,
  },
  segmentItem: { flex: 1, height: 36, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center' },
  segmentItemActive: { backgroundColor: colors.surface, ...shadows.card },
  segmentText: { fontSize: 13, fontWeight: '600', color: colors.muted },
  segmentTextActive: { color: colors.ink, fontWeight: '700' },

  dateChip: {
    width: 62,
    paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    gap: 2,
  },
  dateChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  dateChipDisabled: { backgroundColor: colors.surfaceAlt, borderColor: colors.divider },
  dateDay: { fontSize: 11, fontWeight: '600', color: colors.muted },
  dateNum: { fontSize: 18, fontWeight: '700', color: colors.ink },
  dateMonth: { fontSize: 11, fontWeight: '500', color: colors.muted },
  onPrimary: { color: colors.white },
  onPrimarySoft: { color: '#CDEBEE' },
  disabledText: { color: colors.subtle },

  slot: {
    width: '30.8%',
    height: 42,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  slotDisabled: { backgroundColor: colors.surfaceAlt, borderColor: colors.divider },
  slotText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  slotTextDisabled: { color: colors.subtle, textDecorationLine: 'line-through' },

  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingVal: { fontSize: 13, fontWeight: '700', color: colors.ink },
  ratingCount: { fontSize: 12, color: colors.muted },

  stat: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 2,
  },
  statValue: { marginTop: spacing.sm },

  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingBottom: 2 },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 11 },
  infoLabel: { flex: 1 },
  infoValue: { flexShrink: 1, textAlign: 'right', maxWidth: '62%' },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.divider },

  menuRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
  notice: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderRadius: radii.md, alignItems: 'flex-start' },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxxl, paddingHorizontal: spacing.xl },
  quick: { flex: 1, alignItems: 'center', gap: 6 },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: 8,
    paddingHorizontal: spacing.xs,
  },
  tabItem: { flex: 1, alignItems: 'center', gap: 4 },
  tabIndicator: { width: 56, height: 30, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' },
  tabIndicatorActive: { backgroundColor: colors.primarySoft },
  tabLabel: { fontSize: 11, fontWeight: '500' },
  tabLabelActive: { fontWeight: '700' },
  tabBadge: {
    position: 'absolute',
    top: -2,
    right: 6,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.danger,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeText: { color: colors.white, fontSize: 9, fontWeight: '800' },
});
