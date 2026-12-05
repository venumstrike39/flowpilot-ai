import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Header } from '../../components/common/Header';

interface UsageStat {
  label: string;
  current: number;
  max: number;
}

const STATS: UsageStat[] = [
  { label: 'AI requests', current: 38, max: 100 },
  { label: 'Workflow executions', current: 12, max: 50 },
  { label: 'Content generations', current: 28, max: 100 },
];

export const UsageLimitsScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Usage & Limits" showBack />

        <View style={styles.tagRow}>
          <Text style={[styles.tag, { borderColor: colors.warning, color: colors.warning }]}>
            Sample data
          </Text>
        </View>

        {STATS.map((stat, i) => {
          const pct = Math.min(100, Math.round((stat.current / stat.max) * 100));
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
          Real limits come from trusted backend data and cannot be changed in the app.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  tagRow: { marginTop: 4, marginBottom: 12 },
  tag: {
    fontSize: 11,
    fontWeight: '500',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 1,
    alignSelf: 'flex-start',
  },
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
