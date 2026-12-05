import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Header } from '../../components/common/Header';

const HISTORY = [
  { icon: 'git-branch-outline', action: 'Workflow created', item: 'Study notes summarizer', time: 'Today', status: 'draft' },
  { icon: 'git-branch-outline', action: 'Run succeeded', item: 'Daily caption generator', time: '2 h ago', status: 'ok' },
  { icon: 'sparkles-outline', action: 'Content generated', item: 'Instagram caption', time: 'Yesterday', status: 'ok' },
  { icon: 'git-branch-outline', action: 'Run failed', item: 'Hashtag batch', time: 'Yesterday', status: 'failed' },
];

export const HistoryScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: 90 }]}>
        <Header title="History" showBack />
        <Text style={[styles.tag, { borderColor: colors.warning, color: colors.warning }]}>Sample data</Text>
        {HISTORY.map((h, i) => (
          <Card key={i} style={styles.card}>
            <View style={[styles.icon, { backgroundColor: colors.el }]}>
              <Ionicons name={h.icon as any} size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.action, { color: colors.ink }]}>{h.action}</Text>
              <Text style={[styles.sub, { color: colors.secondary }]}>{h.item} · {h.time}</Text>
            </View>
            <Badge status={h.status} />
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  tag: { fontSize: 11, fontWeight: '500', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 1, alignSelf: 'flex-start', marginBottom: 4 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, padding: 12 },
  icon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  action: { fontSize: 14, fontWeight: '600' },
  sub: { fontSize: 12, marginTop: 2 },
});
