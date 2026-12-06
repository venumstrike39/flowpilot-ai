import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Header } from '../../components/common/Header';
import { fetchUsage } from '../../lib/db';

export const UsageLimitsScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [usage, setUsage] = useState({
    ai_requests: 0,
    max_ai_requests: 100,
    workflow_executions: 0,
    max_workflow_executions: 50,
    content_generations: 0,
    max_content_generations: 100,
  });

  useFocusEffect(
    useCallback(() => {
      fetchUsage().then(setUsage);
    }, [])
  );

  const stats = [
    { label: 'AI requests', current: usage.ai_requests, max: usage.max_ai_requests },
    { label: 'Workflow executions', current: usage.workflow_executions, max: usage.max_workflow_executions },
    { label: 'Content generations', current: usage.content_generations, max: usage.max_content_generations },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Usage & Limits" showBack />

        {stats.map((stat, i) => {
          const pct = Math.min(100, Math.round((stat.current / Math.max(1, stat.max)) * 100));
          return (
            <View
              key={i}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: colors.ink }]}>{stat.label}</Text>
                <Text style={[styles.cardRatio, { color: colors.secondary }]}>
                  {stat.current} / {stat.max}
                </Text>
              </View>
              <View style={[styles.barBg, { backgroundColor: colors.el }]}>
                <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: colors.cyan }]} />
              </View>
            </View>
          );
        })}

        <Text style={[styles.note, { color: colors.secondary }]}>
          Usage counters are protected by server-side Row Level Security and updated automatically.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 14, fontWeight: '600' },
  cardRatio: { fontSize: 12 },
  barBg: {
    height: 8,
    borderRadius: 6,
    marginTop: 10,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 6 },
  note: { fontSize: 12, lineHeight: 18, marginTop: 16 },
});
