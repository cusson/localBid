import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { NotificationItem } from '@/components/notifications/NotificationItem';
import { EmptyState } from '@/components/ui/EmptyState';
import { useNotificationStore } from '@/store/notification.store';

export default function CustomerNotificationsScreen() {
  const { notifications, markAsRead } = useNotificationStore((state) => ({
    notifications: state.notifications,
    markAsRead: state.markAsRead,
  }));

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={notifications.length === 0 ? styles.empty : styles.list}
        data={notifications}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<EmptyState title="No notifications yet" description="Important updates will appear here." />}
        renderItem={({ item }) => (
          <NotificationItem
            notification={item}
            onPress={() => {
              markAsRead(item.id);
              if (item.type === 'offer' && item.data?.offer_id) {
                router.push(`/offer/${item.data.offer_id}`);
              }
            }}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  list: {
    gap: 12,
    paddingBottom: 100,
  },
  empty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});
