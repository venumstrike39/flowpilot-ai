import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Header } from '../../components/common/Header';
import { fetchWorkflowRuns } from '../../lib/db';

type Route = RouteProp<RootStackParamList, 'ExecutionLogs'>;

export const ExecutionLogsScreen = () => {
  const { colors } = useTheme();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const [logs, setLogs] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (route.params?.id) {
        fetchWorkflowRuns(route.params.id).then(setLogs);
      }
    }, [route.params?.id])
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Execution Logs" showBack />
        {logs.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={[styles.emptyText, { color: colors.secondary }]}>
              No execution logs yet. Run this workflow to see live execution details.
            </Text>
          </Card>
        ) : (
          logs.map(log => (
            <Card key={log.id} style={styles.logCard}>
              <View style={styles.logTop}>
                <Text style={[styles.logId, { color: colors.ink }]}>{log.run_code}</Text>
                <Badge status={log.status} />
              </View>
              <Text style={[styles.time, { color: colors.secondary }]}>
                {log.started_at} → {log.finished_at || '—'}
              </Text>
              {(log.step_logs || []).map((s: string, i: number) => (
                <Text key={i} style={[styles.step, { color: colors.ink }]}>{s}</Text>
              ))}
              {log.error_message ? (
                <Text style={[styles.errorText, { color: colors.error }]}>{log.error_message}</Text>
              ) : null}
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 48 },
  emptyCard: { marginTop: 16, padding: 20, alignItems: 'center' },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  logCard: { marginTop: 12 },
  logTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logId: { fontSize: 14, fontWeight: '600' },
  time: { fontSize: 12, marginTop: 4 },
  step: { fontSize: 13, marginTop: 4 },
  errorText: { fontSize: 12, marginTop: 6 },
});
