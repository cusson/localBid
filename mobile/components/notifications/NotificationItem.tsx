import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { colors } from '@/constants/colors';
import type { AppNotification } from '@/types';

const ICONS = {
  offer: '💰',
  search_match: '📍',
  image_search: '🖼️',
  system: '🔔',
};

interface NotificationItemProps {
  notification: AppNotification;
  onPress: () => void;
}

export const NotificationItem = ({ notification, onPress }: NotificationItemProps) => (
  <Pressable onPress={onPress}>
    <Card>
      <View style={styles.row}>
        <Text style={styles.icon}>{ICONS[notification.type]}</Text>
        <View style={styles.content}>
          <Text style={styles.title}>{notification.title}</Text>
          <Text style={styles.body}>{notification.body}</Text>
          <Text style={styles.meta}>{new Date(notification.createdAt).toLocaleString()}</Text>
        </View>
        {!notification.read ? <View style={styles.unreadDot} /> : null}
      </View>
    </Card>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  icon: {
    fontSize: 26,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  body: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  meta: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  unreadDot: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: 10,
    width: 10,
  },
});
