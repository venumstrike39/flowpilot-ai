import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Header } from '../../components/common/Header';
import { fetchActivities } from '../../lib/db';

export const HistoryScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [history, setHistory] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      fetchActivities(50).then(setHistory);
    }, [])
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: 90 }]}>
        <Header title="History" showBack />
        {history.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={[styles.emptyText, { color: colors.secondary }]}>
              No activity history yet. Your workflow runs and AI content generations will appear here.
            </Text>
          </Card>
        ) : (
          history.map((h, i) => (
            <Card key={h.id || i} style={styles.card}>
              <View style={[styles.icon, { backgroundColor: colors.el }]}>
                <Ionicons name={(h.icon || 'git-branch-outline') as any} size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.action, { color: colors.ink }]}>{h.title}</Text>
                <Text style={[styles.sub, { color: colors.secondary }]}>{h.subtitle}</Text>
              </View>
              <Badge status={h.status || 'ok'} />
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  emptyCard: { padding: 20, marginTop: 16, alignItems: 'center' },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, padding: 12 },
  icon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  action: { fontSize: 14, fontWeight: '600' },
  sub: { fontSize: 12, marginTop: 2 },
});
