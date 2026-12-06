import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Header } from '../../components/common/Header';
import { Toast, useToast } from '../../components/common/Toast';
import { Workflow } from '../../types';
import {
  fetchWorkflowById,
  fetchWorkflowRuns,
  runWorkflowWithAI,
  updateWorkflowStatus,
  deleteWorkflow,
  createWorkflow,
} from '../../lib/db';

type Nav = StackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'WorkflowDetail'>;

export const WorkflowDetailScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const wfId = route.params?.id;
  const [wf, setWf] = useState<Workflow | null>(null);
  const [counts, setCounts] = useState({ succeeded: 0, failed: 0 });
  const [running, setRunning] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!wfId) return;
      fetchWorkflowById(wfId).then(setWf);
      fetchWorkflowRuns(wfId).then(runs => {
        setCounts({
          succeeded: runs.filter((r: any) => r.status === 'ok').length,
          failed: runs.filter((r: any) => r.status === 'failed').length,
        });
      });
    }, [wfId])
  );

  const handleRunNow = async () => {
    if (!wf) return;
    setRunning(true);
    try {
      await runWorkflowWithAI(wf);
      setWf({ ...wf, status: 'active', lastRun: 'Just now' });
      setCounts(c => ({ ...c, succeeded: c.succeeded + 1 }));
      showToast('Workflow executed successfully!');
    } catch {
      setCounts(c => ({ ...c, failed: c.failed + 1 }));
      showToast('Workflow execution failed.');
    } finally {
      setRunning(false);
    }
  };

  const handleTogglePause = async () => {
    if (!wf) return;
    const next = wf.status === 'paused' ? 'active' : 'paused';
    await updateWorkflowStatus(wf.id, next);
    setWf({ ...wf, status: next });
    showToast(next === 'paused' ? 'Workflow paused.' : 'Workflow resumed.');
  };

  const handleDuplicate = async () => {
    if (!wf) return;
    await createWorkflow(`${wf.name} (copy)`, wf.description, 'Manual trigger', wf.steps);
    showToast('Duplicated as a draft.');
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!wf) return;
    Alert.alert('Delete workflow?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteWorkflow(wf.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Workflow" showBack />

        {wf ? (
          <>
            <Card style={styles.infoCard}>
              <View style={styles.infoTop}>
                <Text style={[styles.wfName, { color: colors.ink }]}>{wf.name}</Text>
                <Badge status={wf.status} />
              </View>
              <Text style={[styles.wfDesc, { color: colors.secondary }]}>{wf.description || 'No description'}</Text>
              <Text style={[styles.lastRun, { color: colors.muted }]}>Last run: {wf.lastRun}</Text>
            </Card>

            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <Text style={[styles.statNum, { color: colors.ink }]}>{counts.succeeded}</Text>
                <Text style={[styles.statLabel, { color: colors.secondary }]}>Succeeded</Text>
              </Card>
              <Card style={styles.statCard}>
                <Text style={[styles.statNum, { color: colors.ink }]}>{counts.failed}</Text>
                <Text style={[styles.statLabel, { color: colors.secondary }]}>Failed</Text>
              </Card>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.ink }]}>Steps</Text>
            {wf.steps.length === 0 ? (
              <Text style={[styles.wfDesc, { color: colors.secondary }]}>No steps configured.</Text>
            ) : (
              wf.steps.map((step, i) => (
                <View key={i} style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.line }]}>
                  <View style={[styles.stepNum, { backgroundColor: colors.primarySubtle }]}>
                    <Text style={[styles.stepNumText, { color: colors.primary }]}>{i + 1}</Text>
                  </View>
                  <Text style={[styles.stepLabel, { color: colors.ink }]}>{step.label}</Text>
                </View>
              ))
            )}

            <Button title={running ? 'Running Workflow...' : 'Run Now'} onPress={handleRunNow} loading={running} />

            <View style={styles.grid}>
              {[
                { label: wf.status === 'paused' ? 'Resume' : 'Pause', onPress: handleTogglePause },
                { label: 'View Logs', onPress: () => navigation.navigate('ExecutionLogs', { id: wf.id }) },
                { label: 'Duplicate', onPress: handleDuplicate },
                { label: 'Edit', onPress: () => navigation.navigate('CreateWorkflow', { editId: wf.id }) },
              ].map((btn, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.gridBtn, { backgroundColor: colors.el, borderColor: colors.line }]}
                  onPress={btn.onPress}
                >
                  <Text style={[styles.gridBtnText, { color: colors.ink }]}>{btn.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.deleteBtn, { backgroundColor: colors.error }]}
              onPress={handleDelete}
            >
              <Text style={styles.deleteBtnText}>Delete Workflow</Text>
            </TouchableOpacity>
          </>
        ) : (
          <Card style={{ marginTop: 16, padding: 20 }}>
            <Text style={{ color: colors.secondary, textAlign: 'center' }}>Loading workflow...</Text>
          </Card>
        )}
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 48 },
  infoCard: { marginTop: 8 },
  infoTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  wfName: { flex: 1, fontSize: 16, fontWeight: '600' },
  wfDesc: { fontSize: 13, marginTop: 6 },
  lastRun: { fontSize: 12, marginTop: 8 },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  statCard: { flex: 1, padding: 12 },
  statNum: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 12, marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginTop: 24, marginBottom: 12 },
  stepCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 8, minHeight: 64,
  },
  stepNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontSize: 12, fontWeight: '700' },
  stepLabel: { fontSize: 14, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  gridBtn: { width: '47%', height: 48, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  gridBtnText: { fontSize: 14, fontWeight: '600' },
  deleteBtn: { marginTop: 16, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  deleteBtnText: { color: '#0B1020', fontSize: 15, fontWeight: '600' },
});
