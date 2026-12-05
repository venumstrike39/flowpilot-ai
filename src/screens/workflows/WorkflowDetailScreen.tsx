import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Header } from '../../components/common/Header';
import { Toast, useToast } from '../../components/common/Toast';

type Nav = StackNavigationProp<RootStackParamList>;

const SAMPLE_WF = {
  name: 'Daily caption generator',
  description: 'Creates an Instagram caption every morning.',
  status: 'active' as const,
  lastRun: '2 h ago',
  stats: { succeeded: 9, failed: 1 },
  steps: ['Trigger: Manual', 'Generate AI content', 'Save generated content'],
};

export const WorkflowDetailScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();
  const [paused, setPaused] = useState(false);
  const [lastRun, setLastRun] = useState(SAMPLE_WF.lastRun);
  const [running, setRunning] = useState(false);

  const handleRunNow = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      setLastRun('Just now');
      showToast('Workflow executed successfully!');
    }, 800);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Workflow" showBack />

        <Card style={styles.infoCard}>
          <View style={styles.infoTop}>
            <Text style={[styles.wfName, { color: colors.ink }]}>{SAMPLE_WF.name}</Text>
            <Badge status={paused ? 'paused' : SAMPLE_WF.status} />
          </View>
          <Text style={[styles.wfDesc, { color: colors.secondary }]}>{SAMPLE_WF.description}</Text>
          <Text style={[styles.lastRun, { color: colors.muted }]}>Last run: {lastRun}</Text>
        </Card>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={[styles.statNum, { color: colors.ink }]}>{SAMPLE_WF.stats.succeeded}</Text>
            <Text style={[styles.statLabel, { color: colors.secondary }]}>Succeeded</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statNum, { color: colors.ink }]}>{SAMPLE_WF.stats.failed}</Text>
            <Text style={[styles.statLabel, { color: colors.secondary }]}>Failed</Text>
          </Card>
        </View>
        <Text style={[styles.sampleTag, { color: colors.warning, borderColor: colors.warning }]}>Sample counts</Text>

        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Steps</Text>
        {SAMPLE_WF.steps.map((step, i) => (
          <View key={i} style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.line }]}>
            <View style={[styles.stepNum, { backgroundColor: colors.primarySubtle }]}>
              <Text style={[styles.stepNumText, { color: colors.primary }]}>{i + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, { color: colors.ink }]}>{step}</Text>
          </View>
        ))}

        <Button title={running ? 'Running Workflow...' : 'Run Now'} onPress={handleRunNow} loading={running} />

        <View style={styles.grid}>
          {[
            {
              label: paused ? 'Resume' : 'Pause',
              onPress: () => {
                setPaused(p => !p);
                showToast(paused ? 'Workflow resumed.' : 'Workflow paused.');
              },
            },
            { label: 'View Logs', onPress: () => navigation.navigate('ExecutionLogs', { id: '1' }) },
            {
              label: 'Duplicate',
              onPress: () => {
                showToast('Duplicated as a draft.');
                navigation.goBack();
              },
            },
            { label: 'Edit', onPress: () => navigation.navigate('CreateWorkflow', { editId: '1' }) },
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
          onPress={() => Alert.alert('Delete workflow?', 'This cannot be undone.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => navigation.goBack() },
          ])}
        >
          <Text style={styles.deleteBtnText}>Delete Workflow</Text>
        </TouchableOpacity>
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
  sampleTag: { fontSize: 11, borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 1, alignSelf: 'flex-start', marginTop: 8 },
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
