import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { Toast, useToast } from '../../components/common/Toast';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Workflow } from '../../types';
import { fetchWorkflows, deleteWorkflow, runWorkflowWithAI } from '../../lib/db';

type Nav = StackNavigationProp<RootStackParamList>;

const FILTERS = ['All', 'active', 'paused', 'draft', 'failed'];

export const WorkflowsScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [runningId, setRunningId] = useState<string | null>(null);

  const loadWorkflows = useCallback(async () => {
    const data = await fetchWorkflows();
    setWorkflows(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWorkflows();
    }, [loadWorkflows])
  );

  const filtered = workflows.filter(w =>
    (filter === 'All' || w.status === filter) &&
    w.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleDelete = (id: string) => {
    Alert.alert('Delete workflow?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteWorkflow(id);
          setWorkflows(w => w.filter(x => x.id !== id));
          showToast('Workflow deleted.');
        },
      },
    ]);
  };

  const handleRun = async (item: Workflow) => {
    setRunningId(item.id);
    try {
      await runWorkflowWithAI(item);
      setWorkflows(prev =>
        prev.map(w => (w.id === item.id ? { ...w, status: 'active', lastRun: 'Just now' } : w))
      );
      showToast('Workflow executed and saved to library!');
    } catch {
      showToast('Workflow execution failed.');
    } finally {
      setRunningId(null);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.bg }]}>
        <Text style={[styles.title, { color: colors.ink }]}>Workflows</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('CreateWorkflow', {})}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={[styles.searchWrap, { paddingHorizontal: 20 }]}>
        <View style={[styles.searchBox, { backgroundColor: colors.bg2, borderColor: colors.line }]}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            style={[styles.searchInput, { color: colors.ink }]}
            placeholder="Search workflows"
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
          />
        </View>

        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={f => f}
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: 10 }}
          contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.chip,
                { backgroundColor: filter === item ? colors.primary : colors.card, borderColor: colors.line },
              ]}
              onPress={() => setFilter(item)}
            >
              <Text style={[styles.chipText, { color: filter === item ? '#fff' : colors.secondary }]}>
                {item === 'All' ? 'All' : item.charAt(0).toUpperCase() + item.slice(1)}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={w => w.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 100, gap: 12 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptySub, { color: colors.secondary }]}>
              {query ? 'No workflows match your search.' : "You haven't created any workflows yet."}
            </Text>
            <TouchableOpacity
              style={[styles.createBtn, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate('CreateWorkflow', {})}
            >
              <Text style={styles.createBtnText}>Create Your First Workflow</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.wfCard}>
            <View style={styles.wfTop}>
              <View style={[styles.wfIcon, { backgroundColor: colors.el }]}>
                <Ionicons name="git-branch-outline" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <TouchableOpacity onPress={() => navigation.navigate('WorkflowDetail', { id: item.id })}>
                  <Text style={[styles.wfName, { color: colors.ink }]}>{item.name}</Text>
                </TouchableOpacity>
                <Text style={[styles.wfDesc, { color: colors.secondary }]}>{item.description || 'No description'}</Text>
              </View>
              <Badge status={item.status} />
            </View>
            <View style={styles.wfBottom}>
              <Text style={[styles.wfLast, { color: colors.muted }]}>Last run: {item.lastRun}</Text>
              <View style={styles.wfActions}>
                <TouchableOpacity onPress={() => handleRun(item)} disabled={runningId === item.id}>
                  <Text style={[styles.wfActionText, { color: colors.primary }]}>
                    {runningId === item.id ? 'Running...' : 'Run'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <Text style={[styles.wfActionText, { color: colors.error }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        )}
      />
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 8 },
  title: { flex: 1, fontSize: 26, fontWeight: '700' },
  addBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  searchWrap: {},
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 48,
  },
  searchInput: { flex: 1, fontSize: 15 },
  chip: {
    height: 36, borderRadius: 18, paddingHorizontal: 14,
    justifyContent: 'center', borderWidth: 1,
  },
  chipText: { fontSize: 13 },
  empty: { alignItems: 'center', paddingTop: 32 },
  emptySub: { fontSize: 14, textAlign: 'center' },
  createBtn: { marginTop: 16, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14 },
  createBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  wfCard: { padding: 14 },
  wfTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  wfIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  wfName: { fontSize: 15, fontWeight: '600' },
  wfDesc: { fontSize: 12, marginTop: 2 },
  wfBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  wfLast: { fontSize: 12 },
  wfActions: { flexDirection: 'row', gap: 16 },
  wfActionText: { fontSize: 14, fontWeight: '600' },
});
