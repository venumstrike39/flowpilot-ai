import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Header } from '../../components/common/Header';
import { Toast, useToast } from '../../components/common/Toast';

const LOGS = [
  {
    id: 'run_a41f',
    status: 'ok' as const,
    start: 'Today 09:00',
    end: 'Today 09:01',
    steps: ['Generate AI content: succeeded', 'Save content: succeeded'],
    error: '',
  },
  {
    id: 'run_9c20',
    status: 'failed' as const,
    start: 'Yesterday 09:00',
    end: 'Yesterday 09:01',
    steps: ['Generate AI content: failed', 'Save content: skipped'],
    error: 'Provider timed out. Try again later.',
  },
];

export const ExecutionLogsScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Execution Logs" showBack />
        <Text style={[styles.tag, { color: colors.warning, borderColor: colors.warning }]}>Sample data</Text>
        {LOGS.map(log => (
          <Card key={log.id} style={styles.logCard}>
            <View style={styles.logTop}>
              <Text style={[styles.logId, { color: colors.ink }]}>{log.id}</Text>
              <Badge status={log.status} />
            </View>
            <Text style={[styles.time, { color: colors.secondary }]}>{log.start} → {log.end}</Text>
            {log.steps.map((s, i) => (
              <Text key={i} style={[styles.step, { color: colors.ink }]}>{s}</Text>
            ))}
            {log.error ? (
              <>
                <Text style={[styles.errorText, { color: colors.error }]}>{log.error}</Text>
                <TouchableOpacity onPress={() => showToast('Needs the execute-workflow backend.')}>
                  <Text style={[styles.retryText, { color: colors.primary }]}>Retry</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </Card>
        ))}
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 48 },
  tag: { fontSize: 11, borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 1, alignSelf: 'flex-start', marginBottom: 4 },
  logCard: { marginTop: 12 },
  logTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logId: { fontSize: 14, fontWeight: '600' },
  time: { fontSize: 12, marginTop: 4 },
  step: { fontSize: 13, marginTop: 4 },
  errorText: { fontSize: 12, marginTop: 6 },
  retryText: { fontSize: 14, fontWeight: '600', marginTop: 4 },
});
