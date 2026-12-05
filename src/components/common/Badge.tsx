import React from 'react';
import { Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { BadgeStatus } from '../../types';

interface BadgeProps {
  status: BadgeStatus | string;
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({ status, style }) => {
  const { colors } = useTheme();

  const color =
    status === 'active' || status === 'ok'
      ? colors.success
      : status === 'paused'
      ? colors.warning
      : status === 'failed'
      ? colors.error
      : status === 'draft'
      ? colors.cyan
      : colors.secondary;

  const label =
    status === 'ok' ? 'Success' : status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <Text
      style={[
        styles.badge,
        { backgroundColor: colors.el, color },
        style,
      ]}
    >
      {label}
    </Text>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontSize: 11,
    fontWeight: '500',
    overflow: 'hidden',
  },
});
