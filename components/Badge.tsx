import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from '@/constants/Colors';

interface BadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  size?: 'small' | 'medium';
  style?: ViewStyle;
  icon?: React.ReactNode;
}

export function Badge({ label, variant = 'neutral', size = 'medium', style, icon }: BadgeProps) {
  return (
    <View style={[styles.badge, styles[`${variant}Badge`], styles[`${size}Badge`], style]}>
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text style={[styles.text, styles[`${variant}Text`], styles[`${size}Text`]]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: BorderRadius.full,
  },
  smallBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  mediumBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  successBadge: {
    backgroundColor: '#DCFCE7',
  },
  warningBadge: {
    backgroundColor: '#FEF3C7',
  },
  errorBadge: {
    backgroundColor: '#FEE2E2',
  },
  infoBadge: {
    backgroundColor: '#DBEAFE',
  },
  neutralBadge: {
    backgroundColor: '#F3F4F6',
  },
  text: {
    fontWeight: FontWeight.medium,
  },
  smallText: {
    fontSize: FontSize.xs,
  },
  mediumText: {
    fontSize: FontSize.sm,
  },
  successText: {
    color: Colors.success,
  },
  warningText: {
    color: Colors.warning,
  },
  errorText: {
    color: Colors.error,
  },
  infoText: {
    color: Colors.info,
  },
  neutralText: {
    color: Colors.textSecondary,
  },
  icon: {
    marginRight: Spacing.xs,
  },
});
