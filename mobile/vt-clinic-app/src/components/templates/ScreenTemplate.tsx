import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, shadows, spacing } from '../../core/theme/tokens';
import { AppText, IconButton } from '../atoms';
import { BottomTabBar, type BottomTabItem } from '../molecules';
import { AppHeader } from '../organisms';

export const AuthTemplate: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <SafeAreaView style={styles.authSafe} edges={['top', 'bottom']}>
    <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

/**
 * Role app shell: greeting header, scrollable tab content and the bottom tab bar.
 * New features plug in as another tab item + content block.
 */
export const AppShell: React.FC<{
  header: {
    eyebrow: string;
    title: string;
    avatarName: string;
    avatar?: ImageSourcePropType;
    onAvatarPress?: () => void;
    onBellPress?: () => void;
    hasNotifications?: boolean;
  };
  tabs: BottomTabItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: React.ReactNode;
}> = ({ header, tabs, activeTab, onTabChange, children }) => (
  <View style={styles.shell}>
    <SafeAreaView edges={['top']} style={styles.headerSafe}>
      <AppHeader {...header} />
    </SafeAreaView>
    <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        key={activeTab}
        style={styles.flex1}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
    <BottomTabBar items={tabs} activeId={activeTab} onChange={onTabChange} />
  </View>
);

export const PageTitle: React.FC<{ title: string; subtitle?: string; right?: React.ReactNode }> = ({
  title,
  subtitle,
  right,
}) => (
  <View style={styles.pageTitle}>
    <View style={styles.flex1}>
      <AppText variant="display">{title}</AppText>
      {subtitle ? <AppText variant="body" tone="muted">{subtitle}</AppText> : null}
    </View>
    {right}
  </View>
);

/** Full-screen sheet with a top bar, scroll body and optional sticky footer. */
export const FullScreenSheet: React.FC<{
  visible: boolean;
  title: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ visible, title, onClose, footer, children }) => (
  <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
    <SafeAreaView style={styles.sheet} edges={['top', 'bottom']}>
      <View style={styles.sheetBar}>
        <IconButton icon="chevronLeft" onPress={onClose} accessibilityLabel="Back" background={colors.surface} />
        <AppText variant="subheading" style={styles.sheetTitle} numberOfLines={1}>{title}</AppText>
        <View style={styles.sheetBarSpacer} />
      </View>
      <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex1}
          contentContainerStyle={styles.sheetContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
        {footer ? <View style={[styles.sheetFooter, shadows.bar]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>
);

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  authSafe: { flex: 1, backgroundColor: colors.background },
  authContent: { flexGrow: 1, padding: spacing.xl, gap: spacing.xl },

  shell: { flex: 1, backgroundColor: colors.background },
  headerSafe: { backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xxxl, gap: spacing.lg },
  pageTitle: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md, marginBottom: -spacing.xs },

  sheet: { flex: 1, backgroundColor: colors.background },
  sheetBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  sheetTitle: { flex: 1, textAlign: 'center' },
  sheetBarSpacer: { width: 40 },
  sheetContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl, gap: spacing.lg },
  sheetFooter: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
