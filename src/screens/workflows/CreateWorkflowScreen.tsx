import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { BottomSheet } from '../../components/common/BottomSheet';
import { Toast, useToast } from '../../components/common/Toast';
import { Header } from '../../components/common/Header';
import { createWorkflow } from '../../lib/db';
import { generateAIContent } from '../../lib/ai';

type Nav = StackNavigationProp<RootStackParamList>;

const STEP_TYPES = [
  { key: 'gen' as const, label: 'Generate AI content', desc: 'Uses the AI provider to write text' },
  { key: 'save' as const, label: 'Save generated content', desc: 'Stores the result in your library' },
  { key: 'act' as const, label: 'Create activity record', desc: 'Adds an internal activity entry' },
];

export const CreateWorkflowScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState<('gen' | 'save' | 'act')[]>([]);
  const [showSheet, setShowSheet] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Workflow name is required.';
    else if (name.trim().length > 80) e.name = 'Keep the name under 80 characters.';
    if (!steps.length) e.steps = 'Add at least one step.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate() || saving) return;
    setSaving(true);
    try {
      const mappedSteps = steps.map(k => {
        const meta = STEP_TYPES.find(s => s.key === k)!;
        return { type: k, label: meta.label, description: meta.desc };
      });
      await createWorkflow(name.trim(), description.trim(), 'Manual trigger', mappedSteps);
      showToast('Workflow saved!');
      setTimeout(() => navigation.goBack(), 600);
    } catch (err: any) {
      showToast(err?.message || 'Failed to save workflow.');
    } finally {
      setSaving(false);
    }
  };

  const handleTestRun = async () => {
    if (!validate() || testing) return;
    setTesting(true);
    try {
      await generateAIContent({
        feature: 'Social Media Caption',
        topic: name.trim(),
        platform: 'General',
        tone: 'Friendly',
        language: 'English',
        length: 'Short',
      });
      showToast('Test execution succeeded! AI output generated.');
    } catch {
      showToast('Test failed. Check your connection.');
    } finally {
      setTesting(false);
    }
  };

  const moveStep = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= steps.length) return;
    const arr = [...steps];
    [arr[i], arr[j]] = [arr[j], arr[i]];
    setSteps(arr);
  };

  const stepLabel = (key: string) => STEP_TYPES.find(s => s.key === key)?.label || key;
  const stepDesc = (key: string) => STEP_TYPES.find(s => s.key === key)?.desc || '';

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <Header title="Create Workflow" showBack />
          <TouchableOpacity onPress={handleSave} disabled={saving}>
            <Text style={[styles.saveText, { color: colors.primary }]}>
              {saving ? 'Saving...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>

        <Input
          label="Workflow name (max 80)"
          placeholder="e.g. Daily caption generator"
          value={name}
          onChangeText={setName}
          error={errors.name}
        />

        <Text style={[styles.label, { color: colors.ink }]}>Description (max 500)</Text>
        <TextInput
          style={[styles.textArea, { backgroundColor: colors.bg2, borderColor: colors.line, color: colors.ink }]}
          placeholder="Describe what this workflow does..."
          placeholderTextColor={colors.muted}
          multiline
          numberOfLines={3}
          value={description}
          onChangeText={setDescription}
          maxLength={500}
        />

        <Text style={[styles.label, { color: colors.ink }]}>Trigger</Text>
        <View style={[styles.pickerWrap, { backgroundColor: colors.bg2, borderColor: colors.line }]}>
          <Text style={[styles.pickerText, { color: colors.ink }]}>Manual trigger</Text>
          <Ionicons name="chevron-down" size={18} color={colors.muted} />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Steps</Text>
        {steps.length === 0 && (
          <Text style={[styles.noSteps, { color: colors.secondary }]}>No steps yet.</Text>
        )}
        {steps.map((key, i) => (
          <View key={i} style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.line }]}>
            <View style={[styles.stepNum, { backgroundColor: colors.primarySubtle }]}>
              <Text style={[styles.stepNumText, { color: colors.primary }]}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.stepLabel, { color: colors.ink }]}>{stepLabel(key)}</Text>
              <Text style={[styles.stepDesc, { color: colors.secondary }]}>{stepDesc(key)}</Text>
            </View>
            <View style={styles.stepActions}>
              <TouchableOpacity onPress={() => moveStep(i, -1)}>
                <Ionicons name="chevron-up" size={20} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => moveStep(i, 1)}>
                <Ionicons name="chevron-down" size={20} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setSteps(s => s.filter((_, j) => j !== i))}>
                <Ionicons name="close" size={20} color={colors.error} />
              </TouchableOpacity>
            </View>
          </View>
        ))}
        {errors.steps ? <Text style={[styles.error, { color: colors.error }]}>{errors.steps}</Text> : null}

        <TouchableOpacity
          style={[styles.addStep, { borderColor: colors.line, backgroundColor: colors.el }]}
          onPress={() => setShowSheet(true)}
        >
          <Ionicons name="add" size={18} color={colors.ink} />
          <Text style={[styles.addStepText, { color: colors.ink }]}>Add Step</Text>
        </TouchableOpacity>

        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.halfBtn, { borderColor: colors.line, backgroundColor: colors.el }]}
            onPress={() => { if (validate()) showToast('Workflow is valid.'); }}
          >
            <Text style={[styles.halfBtnText, { color: colors.ink }]}>Validate</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.halfBtn, { borderColor: colors.line, backgroundColor: colors.el }]}
            onPress={handleTestRun}
          >
            <Text style={[styles.halfBtnText, { color: colors.ink }]}>
              {testing ? 'Testing...' : 'Test'}
            </Text>
          </TouchableOpacity>
        </View>

        <Button title="Save Workflow" onPress={handleSave} loading={saving} />
      </ScrollView>

      <BottomSheet visible={showSheet} onClose={() => setShowSheet(false)} title="Add Step">
        {STEP_TYPES.map(s => (
          <TouchableOpacity
            key={s.key}
            style={[styles.sheetRow, { borderBottomColor: colors.line }]}
            onPress={() => { setSteps(prev => [...prev, s.key]); setShowSheet(false); }}
          >
            <Ionicons name="sparkles-outline" size={20} color={colors.cyan} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.sheetLabel, { color: colors.ink }]}>{s.label}</Text>
              <Text style={[styles.sheetDesc, { color: colors.secondary }]}>{s.desc}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </BottomSheet>

      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 48 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  saveText: { fontSize: 15, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '600', marginTop: 16, marginBottom: 8 },
  textArea: {
    borderWidth: 1, borderRadius: 12, padding: 12,
    fontSize: 15, minHeight: 80, textAlignVertical: 'top',
  },
  pickerWrap: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderRadius: 12, padding: 14, minHeight: 52,
  },
  pickerText: { fontSize: 15 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginTop: 28, marginBottom: 12 },
  noSteps: { fontSize: 14 },
  stepCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 8,
  },
  stepNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontSize: 12, fontWeight: '700' },
  stepLabel: { fontSize: 14, fontWeight: '600' },
  stepDesc: { fontSize: 12, marginTop: 2 },
  stepActions: { flexDirection: 'row', gap: 4 },
  error: { fontSize: 12, marginTop: 4 },
  addStep: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, height: 48, borderRadius: 14, borderWidth: 1, marginTop: 8,
  },
  addStepText: { fontSize: 15, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12, marginTop: 12 },
  halfBtn: {
    flex: 1, height: 48, borderRadius: 14, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  halfBtnText: { fontSize: 14, fontWeight: '600' },
  sheetRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, borderBottomWidth: 1,
  },
  sheetLabel: { fontSize: 14, fontWeight: '600' },
  sheetDesc: { fontSize: 12, marginTop: 2 },
});
