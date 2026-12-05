import React from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors } from '../../core/theme/tokens';

/**
 * Dependency-free line icons drawn with Views, so the app needs no native
 * icon/SVG module. Each glyph is laid out on a square `size × size` canvas.
 */
export type IconName =
  | 'home'
  | 'calendar'
  | 'user'
  | 'medical'
  | 'qr'
  | 'grid'
  | 'clock'
  | 'chart'
  | 'list'
  | 'search'
  | 'chevronRight'
  | 'chevronLeft'
  | 'check'
  | 'phone'
  | 'pin'
  | 'star'
  | 'logout'
  | 'globe'
  | 'wallet'
  | 'plus'
  | 'close'
  | 'bell'
  | 'info'
  | 'mail'
  | 'shield';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: ViewStyle;
}

export const Icon: React.FC<IconProps> = ({ name, size = 22, color = colors.ink, style }) => {
  const s = size;
  const w = Math.max(1.6, Math.round((s / 12) * 10) / 10);
  const abs = (st: ViewStyle): ViewStyle => ({ position: 'absolute', ...st });
  const line = (st: ViewStyle): ViewStyle => abs({ backgroundColor: color, borderRadius: w, ...st });
  const outline = (st: ViewStyle): ViewStyle => abs({ borderColor: color, borderWidth: w, ...st });

  let glyph: React.ReactNode = null;

  switch (name) {
    case 'home':
      glyph = (
        <>
          <View
            style={abs({
              left: s * 0.22,
              top: s * 0.16,
              width: s * 0.56,
              height: s * 0.56,
              borderColor: color,
              borderLeftWidth: w,
              borderTopWidth: w,
              borderTopLeftRadius: w,
              transform: [{ rotate: '45deg' }],
            })}
          />
          <View
            style={outline({
              left: s * 0.24,
              top: s * 0.46,
              width: s * 0.52,
              height: s * 0.44,
              borderTopWidth: 0,
              borderBottomLeftRadius: s * 0.08,
              borderBottomRightRadius: s * 0.08,
            })}
          />
          <View style={line({ left: s * 0.43, top: s * 0.66, width: s * 0.14, height: s * 0.24, borderRadius: 1 })} />
        </>
      );
      break;

    case 'calendar':
      glyph = (
        <>
          <View style={outline({ left: s * 0.12, top: s * 0.18, width: s * 0.76, height: s * 0.7, borderRadius: s * 0.14 })} />
          <View style={line({ left: s * 0.12, top: s * 0.4, width: s * 0.76, height: w })} />
          <View style={line({ left: s * 0.32, top: s * 0.08, width: w, height: s * 0.2 })} />
          <View style={line({ left: s * 0.68 - w, top: s * 0.08, width: w, height: s * 0.2 })} />
        </>
      );
      break;

    case 'user':
      glyph = (
        <>
          <View style={outline({ left: s * 0.32, top: s * 0.08, width: s * 0.36, height: s * 0.36, borderRadius: s })} />
          <View
            style={outline({
              left: s * 0.15,
              top: s * 0.56,
              width: s * 0.7,
              height: s * 0.36,
              borderBottomWidth: 0,
              borderTopLeftRadius: s * 0.35,
              borderTopRightRadius: s * 0.35,
            })}
          />
        </>
      );
      break;

    case 'medical':
      glyph = (
        <>
          <View style={outline({ left: s * 0.1, top: s * 0.1, width: s * 0.8, height: s * 0.8, borderRadius: s * 0.24 })} />
          <View style={line({ left: s * 0.5 - w / 2, top: s * 0.3, width: w, height: s * 0.4 })} />
          <View style={line({ left: s * 0.3, top: s * 0.5 - w / 2, width: s * 0.4, height: w })} />
        </>
      );
      break;

    case 'qr': {
      const c = s * 0.3;
      const corner = (st: ViewStyle) =>
        abs({ width: c, height: c, borderColor: color, borderRadius: s * 0.06, ...st });
      glyph = (
        <>
          <View style={corner({ left: s * 0.08, top: s * 0.08, borderTopWidth: w, borderLeftWidth: w })} />
          <View style={corner({ right: s * 0.08, top: s * 0.08, borderTopWidth: w, borderRightWidth: w })} />
          <View style={corner({ left: s * 0.08, bottom: s * 0.08, borderBottomWidth: w, borderLeftWidth: w })} />
          <View style={corner({ right: s * 0.08, bottom: s * 0.08, borderBottomWidth: w, borderRightWidth: w })} />
          <View style={line({ left: s * 0.38, top: s * 0.38, width: s * 0.24, height: s * 0.24, borderRadius: s * 0.04 })} />
        </>
      );
      break;
    }

    case 'grid': {
      const b = s * 0.34;
      const tile = (left: number, top: number) => (
        <View style={outline({ left, top, width: b, height: b, borderRadius: s * 0.1 })} />
      );
      glyph = (
        <>
          {tile(s * 0.1, s * 0.1)}
          {tile(s * 0.56, s * 0.1)}
          {tile(s * 0.1, s * 0.56)}
          {tile(s * 0.56, s * 0.56)}
        </>
      );
      break;
    }

    case 'clock':
      glyph = (
        <>
          <View style={outline({ left: s * 0.08, top: s * 0.08, width: s * 0.84, height: s * 0.84, borderRadius: s })} />
          <View style={line({ left: s * 0.5 - w / 2, top: s * 0.26, width: w, height: s * 0.26 })} />
          <View style={line({ left: s * 0.5 - w / 2, top: s * 0.5 - w / 2, width: s * 0.2, height: w })} />
        </>
      );
      break;

    case 'chart':
      glyph = (
        <>
          <View style={line({ left: s * 0.18, bottom: s * 0.14, width: s * 0.14, height: s * 0.3 })} />
          <View style={line({ left: s * 0.43, bottom: s * 0.14, width: s * 0.14, height: s * 0.56 })} />
          <View style={line({ left: s * 0.68, bottom: s * 0.14, width: s * 0.14, height: s * 0.42 })} />
          <View style={line({ left: s * 0.08, bottom: s * 0.08, width: s * 0.84, height: w })} />
        </>
      );
      break;

    case 'list':
      glyph = (
        <>
          {[0.22, 0.5, 0.78].map((y) => (
            <React.Fragment key={y}>
              <View style={line({ left: s * 0.08, top: s * y - w, width: w * 1.6, height: w * 1.6, borderRadius: s })} />
              <View style={line({ left: s * 0.3, top: s * y - w / 2, width: s * 0.62, height: w })} />
            </React.Fragment>
          ))}
        </>
      );
      break;

    case 'search':
      glyph = (
        <>
          <View style={outline({ left: s * 0.1, top: s * 0.1, width: s * 0.58, height: s * 0.58, borderRadius: s })} />
          <View
            style={line({
              left: s * 0.66,
              top: s * 0.6,
              width: w * 1.1,
              height: s * 0.32,
              transform: [{ rotate: '-45deg' }],
            })}
          />
        </>
      );
      break;

    case 'chevronRight':
    case 'chevronLeft': {
      const c = s * 0.38;
      const base: ViewStyle = {
        width: c,
        height: c,
        borderColor: color,
        transform: [{ rotate: '45deg' }],
      };
      const st: ViewStyle =
        name === 'chevronRight'
          ? { ...base, left: s * 0.22, top: s * 0.31, borderTopWidth: w, borderRightWidth: w }
          : { ...base, left: s * 0.4, top: s * 0.31, borderBottomWidth: w, borderLeftWidth: w };
      glyph = <View style={abs(st)} />;
      break;
    }

    case 'check':
      glyph = (
        <View
          style={abs({
            left: s * 0.36,
            top: s * 0.12,
            width: s * 0.28,
            height: s * 0.56,
            borderColor: color,
            borderRightWidth: w * 1.15,
            borderBottomWidth: w * 1.15,
            transform: [{ rotate: '45deg' }],
          })}
        />
      );
      break;

    case 'phone':
      glyph = (
        <>
          <View style={outline({ left: s * 0.26, top: s * 0.06, width: s * 0.48, height: s * 0.88, borderRadius: s * 0.12 })} />
          <View style={line({ left: s * 0.42, top: s * 0.76, width: s * 0.16, height: w })} />
        </>
      );
      break;

    case 'pin':
      glyph = (
        <>
          <View
            style={outline({
              left: s * 0.21,
              top: s * 0.08,
              width: s * 0.58,
              height: s * 0.58,
              borderTopLeftRadius: s,
              borderTopRightRadius: s,
              borderBottomLeftRadius: s,
              borderBottomRightRadius: 0,
              transform: [{ rotate: '45deg' }],
            })}
          />
          <View style={outline({ left: s * 0.4, top: s * 0.27, width: s * 0.2, height: s * 0.2, borderRadius: s })} />
        </>
      );
      break;

    case 'star':
      glyph = (
        <Text style={[styles.star, { fontSize: s * 0.95, lineHeight: s, color }]}>★</Text>
      );
      break;

    case 'logout':
      glyph = (
        <>
          <View
            style={outline({
              left: s * 0.1,
              top: s * 0.12,
              width: s * 0.46,
              height: s * 0.76,
              borderRightWidth: 0,
              borderTopLeftRadius: s * 0.1,
              borderBottomLeftRadius: s * 0.1,
            })}
          />
          <View style={line({ left: s * 0.36, top: s * 0.5 - w / 2, width: s * 0.52, height: w })} />
          <View
            style={abs({
              left: s * 0.62,
              top: s * 0.37,
              width: s * 0.26,
              height: s * 0.26,
              borderColor: color,
              borderTopWidth: w,
              borderRightWidth: w,
              transform: [{ rotate: '45deg' }],
            })}
          />
        </>
      );
      break;

    case 'globe':
      glyph = (
        <>
          <View style={outline({ left: s * 0.08, top: s * 0.08, width: s * 0.84, height: s * 0.84, borderRadius: s })} />
          <View style={outline({ left: s * 0.32, top: s * 0.08, width: s * 0.36, height: s * 0.84, borderRadius: s })} />
          <View style={line({ left: s * 0.08, top: s * 0.5 - w / 2, width: s * 0.84, height: w })} />
        </>
      );
      break;

    case 'wallet':
      glyph = (
        <>
          <View style={outline({ left: s * 0.08, top: s * 0.2, width: s * 0.84, height: s * 0.62, borderRadius: s * 0.12 })} />
          <View
            style={outline({
              left: s * 0.58,
              top: s * 0.4,
              width: s * 0.34,
              height: s * 0.22,
              borderRightWidth: 0,
              borderTopLeftRadius: s * 0.08,
              borderBottomLeftRadius: s * 0.08,
            })}
          />
        </>
      );
      break;

    case 'plus':
    case 'close':
      glyph = (
        <View style={[StyleSheet.absoluteFill, name === 'close' && { transform: [{ rotate: '45deg' }] }]}>
          <View style={line({ left: s * 0.5 - w / 2, top: s * 0.16, width: w, height: s * 0.68 })} />
          <View style={line({ left: s * 0.16, top: s * 0.5 - w / 2, width: s * 0.68, height: w })} />
        </View>
      );
      break;

    case 'bell':
      glyph = (
        <>
          <View
            style={outline({
              left: s * 0.2,
              top: s * 0.12,
              width: s * 0.6,
              height: s * 0.6,
              borderBottomWidth: 0,
              borderTopLeftRadius: s * 0.3,
              borderTopRightRadius: s * 0.3,
            })}
          />
          <View style={line({ left: s * 0.1, top: s * 0.7, width: s * 0.8, height: w })} />
          <View style={line({ left: s * 0.42, top: s * 0.8, width: s * 0.16, height: s * 0.1, borderRadius: s })} />
        </>
      );
      break;

    case 'info':
      glyph = (
        <>
          <View style={outline({ left: s * 0.08, top: s * 0.08, width: s * 0.84, height: s * 0.84, borderRadius: s })} />
          <View style={line({ left: s * 0.5 - w / 2, top: s * 0.28, width: w, height: w })} />
          <View style={line({ left: s * 0.5 - w / 2, top: s * 0.42, width: w, height: s * 0.3 })} />
        </>
      );
      break;

    case 'mail':
      glyph = (
        <>
          <View style={outline({ left: s * 0.08, top: s * 0.2, width: s * 0.84, height: s * 0.6, borderRadius: s * 0.1 })} />
          <View
            style={abs({
              left: s * 0.27,
              top: s * 0.1,
              width: s * 0.46,
              height: s * 0.46,
              borderColor: color,
              borderRightWidth: w,
              borderBottomWidth: w,
              transform: [{ scaleY: 0.7 }, { rotate: '45deg' }],
            })}
          />
        </>
      );
      break;

    case 'shield':
      glyph = (
        <>
          <View
            style={outline({
              left: s * 0.18,
              top: s * 0.08,
              width: s * 0.64,
              height: s * 0.84,
              borderTopLeftRadius: s * 0.12,
              borderTopRightRadius: s * 0.12,
              borderBottomLeftRadius: s * 0.32,
              borderBottomRightRadius: s * 0.32,
            })}
          />
          <View
            style={abs({
              left: s * 0.42,
              top: s * 0.28,
              width: s * 0.16,
              height: s * 0.3,
              borderColor: color,
              borderRightWidth: w,
              borderBottomWidth: w,
              transform: [{ rotate: '45deg' }],
            })}
          />
        </>
      );
      break;
  }

  return <View style={[{ width: s, height: s }, style]}>{glyph}</View>;
};

const styles = StyleSheet.create({
  star: { textAlign: 'center', includeFontPadding: false },
});
