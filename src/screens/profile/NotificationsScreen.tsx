import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Header } from '../../components/common/Header';

interface NotifItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

const INITIAL_NOTIFICATIONS: NotifItem[] = [
  { id: '1', title: 'Workflow succeeded', body: 'Daily caption generator finished', time: '2 h ago', unread: true },
  { id: '2', title: 'Workflow failed', body: 'Hashtag batch hit a provider timeout', time: 'Yesterday', unread: true },
  { id: '3', title: 'Content saved', body: 'Video script saved to your library', time: '2 days ago', unread: false },
];

export const NotificationsScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [notifications] = useState(INITIAL_NOTIFICATIONS);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <View style={styles.pad}>
        <Header title="Notifications" showBack />
        <View style={styles.tagRow}>
          <Text style={[styles.tag, { borderColor: colors.warning, color: colors.warning }]}>
            Sample data
          </Text>
        </View>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}>
            {item.unread && <View style={[styles.dot, { backgroundColor: colors.cyan }]} />}
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: colors.ink }]}>{item.title}</Text>
              <Text style={[styles.cardBody, { color: colors.secondary }]}>{item.body}</Text>
            </View>
            <Text style={[styles.cardTime, { color: colors.muted }]}>{item.time}</Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  pad: { paddingHorizontal: 20 },
  tagRow: { marginTop: 4, marginBottom: 8 },
  tag: {
    fontSize: 11,
    fontWeight: '500',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 1,
    alignSelf: 'flex-start',
  },
  list: { paddingHorizontal: 20, paddingBottom: 40 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 12,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  cardTitle: { fontSize: 14, fontWeight: '600' },
  cardBody: { fontSize: 12, marginTop: 2 },
  cardTime: { fontSize: 12 },
});
