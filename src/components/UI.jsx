import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  avatarGradientFor,
  colors,
  interactive,
  radius,
  softForAccent,
  spacing,
} from '../theme';

const TONES = {
  live: { bg: colors.neonSoft, fg: colors.neon, dot: colors.neon },
  offline: { bg: colors.bgAlt, fg: colors.ink4, dot: colors.ink5 },
  amber: { bg: colors.amberSoft, fg: colors.amber, dot: colors.amber },
  indigo: { bg: colors.neonSoft, fg: colors.neon, dot: colors.neon },
  neon: { bg: colors.neonSoft, fg: colors.neon, dot: colors.neon },
  cyan: { bg: colors.cyanSoft, fg: colors.cyan, dot: colors.cyan },
  violet: { bg: colors.violetSoft, fg: colors.violet, dot: colors.violet },
  pink: { bg: colors.pinkSoft, fg: colors.pink, dot: colors.pink },
  lime: { bg: colors.limeSoft, fg: colors.lime, dot: colors.lime },
  danger: { bg: colors.dangerSoft, fg: colors.danger, dot: colors.danger },
  dark: { bg: 'rgba(255,255,255,0.14)', fg: '#FFFFFF', dot: colors.neon },
};

export function Pill({ label, tone = 'indigo', icon, style }) {
  const cores = TONES[tone] || TONES.indigo;

  return (
    <View style={[styles.pill, { backgroundColor: cores.bg }, style]}>
      {icon ? (
        <Ionicons name={icon} size={12} color={cores.fg} />
      ) : (
        <View style={[styles.pillDot, { backgroundColor: cores.dot }]} />
      )}
      <Text style={[styles.pillText, { color: cores.fg }]}>{label}</Text>
    </View>
  );
}

export function Avatar({ nome, size = 40 }) {
  const iniciais =
    String(nome || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0])
      .join('')
      .toUpperCase() || 'B';

  return (
    <LinearGradient
      colors={avatarGradientFor(nome)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text
        style={[
          styles.avatarText,
          { fontSize: size * 0.36, color: colors.navy },
        ]}
      >
        {iniciais}
      </Text>
    </LinearGradient>
  );
}

export function SectionHeader({ title, subtitle, right, style, accent = colors.neon }) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={styles.sectionCopy}>
        <View style={[styles.sectionAccent, { backgroundColor: accent }]} />
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View>{right}</View> : null}
    </View>
  );
}

export function PrimaryButton({
  label,
  icon,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}) {
  const [hovered, setHovered] = useState(false);
  const variantes = {
    primary: { bg: colors.neon, fg: colors.navy, border: 'transparent' },
    cyan: { bg: colors.cyan, fg: colors.navy, border: 'transparent' },
    violet: { bg: colors.violet, fg: colors.navy, border: 'transparent' },
    dark: { bg: colors.navy, fg: '#FFFFFF', border: 'transparent' },
    ghost: { bg: colors.surfaceAlt, fg: colors.ink2, border: colors.borderStrong },
    danger: { bg: colors.dangerSoft, fg: colors.danger, border: 'rgba(251,113,133,0.32)' },
  };
  const cor = variantes[variant] || variantes.primary;

  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[
        styles.button,
        {
          backgroundColor: cor.bg,
          borderColor: cor.border,
          opacity: disabled ? 0.55 : 1,
          transform: hovered && !disabled ? [{ translateY: -1 }] : [{ translateY: 0 }],
        },
        style,
      ]}
    >
      {loading ? (
        <Ionicons name="sync" size={17} color={cor.fg} />
      ) : icon ? (
        <Ionicons name={icon} size={17} color={cor.fg} />
      ) : null}
      <Text style={[styles.buttonText, { color: cor.fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Toggle({ value, onChange }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      style={[styles.toggle, value && styles.toggleOn]}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
    >
      <View style={[styles.knob, value && styles.knobOn]} />
    </Pressable>
  );
}

export function StatBlock({ value, label, suffix, light = false, tone }) {
  const corValor = tone || (light ? '#FFFFFF' : colors.ink);

  return (
    <View style={styles.statBlock}>
      <View style={styles.statValueRow}>
        <Text style={[styles.statValue, { color: corValor }]}>{value}</Text>
        {suffix ? (
          <Text style={[styles.statSuffix, light && styles.statSuffixLight]}>
            {suffix}
          </Text>
        ) : null}
      </View>
      <Text style={[styles.statLabel, light && styles.statLabelLight]}>
        {label}
      </Text>
    </View>
  );
}

export function EmptyState({
  icon = 'search',
  title,
  message,
  actionLabel,
  onAction,
  accent = colors.neon,
}) {
  return (
    <View style={styles.empty}>
      <View
        style={[
          styles.emptyIcon,
          { backgroundColor: softForAccent(accent), borderColor: `${accent}33` },
        ]}
      >
        <Ionicons name={icon} size={26} color={accent} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyMessage}>{message}</Text> : null}
      {actionLabel ? (
        <PrimaryButton
          label={actionLabel}
          variant="ghost"
          onPress={onAction}
          style={styles.emptyAction}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
    flexWrap: 'wrap',
  },
  sectionCopy: {
    flex: 1,
    minWidth: 180,
  },
  sectionAccent: {
    width: 30,
    height: 3,
    borderRadius: 2,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.ink4,
    marginTop: 3,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    height: 46,
    ...interactive,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  toggle: {
    width: 46,
    height: 27,
    borderRadius: 14,
    backgroundColor: colors.borderStrong,
    padding: 3,
    justifyContent: 'center',
    ...interactive,
  },
  toggleOn: {
    backgroundColor: colors.primary2,
  },
  knob: {
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },
  knobOn: {
    alignSelf: 'flex-end',
  },
  statBlock: {
    minWidth: 84,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  statValue: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -1,
    lineHeight: 34,
  },
  statValueLight: {
    color: '#FFFFFF',
  },
  statSuffix: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink4,
    marginBottom: 5,
  },
  statSuffixLight: {
    color: 'rgba(255,255,255,0.65)',
  },
  statLabel: {
    fontSize: 12,
    color: colors.ink4,
    marginTop: 2,
  },
  statLabelLight: {
    color: 'rgba(255,255,255,0.62)',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 13,
    color: colors.ink4,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 340,
    lineHeight: 19,
  },
  emptyAction: {
    marginTop: 18,
  },
});
