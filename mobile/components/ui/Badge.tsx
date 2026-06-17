import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';

interface BadgeProps {
  text: string;
  variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

export const Badge = ({ text, variant }: BadgeProps) => (
  <View style={[styles.badge, variantStyles[variant]]}>
    <Text style={styles.text}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  text: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '700',
  },
});

const variantStyles = StyleSheet.create({
  success: { backgroundColor: colors.success },
  warning: { backgroundColor: colors.warning },
  danger: { backgroundColor: colors.danger },
  info: { backgroundColor: colors.info },
  neutral: { backgroundColor: colors.neutral },
});
