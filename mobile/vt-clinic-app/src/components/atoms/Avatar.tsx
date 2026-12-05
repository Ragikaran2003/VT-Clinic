import React from 'react';
import { Image, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { colors } from '../../core/theme/tokens';
import { initialsOf } from '../../core/utils/format';
import { Icon } from './Icon';

export const Avatar: React.FC<{
  name: string;
  source?: ImageSourcePropType;
  size?: number;
  verified?: boolean;
  rounded?: 'full' | 'squircle';
}> = ({ name, source, size = 48, verified = false, rounded = 'full' }) => {
  const radius = rounded === 'full' ? size / 2 : size * 0.3;
  const badge = Math.max(14, size * 0.3);

  return (
    <View style={{ width: size, height: size }}>
      {source ? (
        <Image source={source} style={[styles.image, { width: size, height: size, borderRadius: radius }]} />
      ) : (
        <View style={[styles.fallback, { width: size, height: size, borderRadius: radius }]}>
          <Text style={[styles.initials, { fontSize: Math.max(12, size * 0.36) }]}>{initialsOf(name) || 'VT'}</Text>
        </View>
      )}
      {verified && (
        <View style={[styles.verified, { width: badge, height: badge, borderRadius: badge / 2 }]}>
          <Icon name="check" size={badge * 0.62} color={colors.white} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  image: { backgroundColor: colors.divider },
  fallback: {
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontWeight: '700', color: colors.primaryDark },
  verified: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
