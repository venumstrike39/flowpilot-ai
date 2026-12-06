import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Toast, useToast } from '../../components/common/Toast';
import { createWorkflow } from '../../lib/db';

type Route = RouteProp<RootStackParamList, 'TemplateDetail'>;

interface TemplateData {
  id: string;
  name: string;
  description: string;
  category: string;
  stepsCount: number;
  steps: { type: 'gen' | 'save' | 'act'; label: string; description: string }[];
}

const TEMPLATES: Record<string, TemplateData> = {
  '0': {
    id: '0',
    name: 'Daily Caption Writer',
    description: 'Generate a caption each day and save it to your library.',
    category: 'Content Creation',
    stepsCount: 3,
    steps: [
      { type: 'gen', label: 'Generate AI content', description: 'Uses the AI provider to write text' },
      { type: 'save', label: 'Save generated content', description: 'Stores the result in your library' },
      { type: 'act', label: 'Create activity record', description: 'Adds an internal activity entry' },
    ],
  },
  '1': {
    id: '1',
    name: 'Study Summary',
    description: 'Summarize notes into key points and bullet insights.',
    category: 'Study',
    stepsCount: 2,
    steps: [
      { type: 'gen', label: 'Generate AI content', description: 'Uses the AI provider to write text' },
      { type: 'save', label: 'Save generated content', description: 'Stores the result in your library' },
    ],
  },
  '2': {
    id: '2',
    name: 'Blog Outline Builder',
    description: 'Turn a topic into an outline with headings, hooks, and conclusions.',
    category: 'AI Writing',
    stepsCount: 3,
    steps: [
      { type: 'gen', label: 'Generate AI content', description: 'Uses the AI provider to write text' },
      { type: 'save', label: 'Save generated content', description: 'Stores the result in your library' },
      { type: 'act', label: 'Create activity record', description: 'Adds an internal activity entry' },
    ],
  },
  '3': {
    id: '3',
    name: 'Task Digest',
    description: 'Create an internal activity record from an AI prompt and save summary.',
    category: 'Productivity',
    stepsCount: 2,
    steps: [
      { type: 'gen', label: 'Generate AI content', description: 'Uses the AI provider to write text' },
      { type: 'act', label: 'Create activity record', description: 'Adds an internal activity entry' },
    ],
  },
};

export const TemplateDetailScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();
  const [saving, setSaving] = useState(false);

  const id = route.params?.id || '0';
  const tpl = TEMPLATES[id] || TEMPLATES['0'];

  const handleUseTemplate = async () => {
    setSaving(true);
    try {
      await createWorkflow(`${tpl.name} (copy)`, tpl.description, 'Manual trigger', tpl.steps);
      showToast('Copied to your workflows as a draft.');
      setTimeout(() => {
        navigation.navigate('MainTabs', { screen: 'Workflows' });
      }, 600);
    } catch (err: any) {
      showToast(err?.message || 'Could not copy template.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title={tpl.name} showBack />

        <Text style={[styles.sub, { color: colors.secondary }]}>{tpl.description}</Text>
        <View style={styles.badgeRow}>
          <Badge status="draft" />
          <Text style={[styles.metaText, { color: colors.secondary }]}>
            Trigger: Manual · {tpl.stepsCount} steps
          </Text>
        </View>

        <Text style={[styles.secTitle, { color: colors.ink }]}>Steps</Text>
        {tpl.steps.map((s, i) => (
          <View
            key={i}
            style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.line }]}
          >
            <View style={[styles.stepNum, { backgroundColor: colors.primarySubtle }]}>
              <Text style={[styles.stepNumText, { color: colors.primary }]}>{i + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, { color: colors.ink }]}>{s.label}</Text>
          </View>
        ))}

        <Text style={[styles.configNote, { color: colors.secondary }]}>
          Required configuration: a prompt for the AI step.
        </Text>

        <Button
          title={saving ? 'Creating...' : 'Use Template'}
          onPress={handleUseTemplate}
          loading={saving}
          style={{ marginTop: 24 }}
        />
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  sub: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  metaText: { fontSize: 12 },
  secTitle: { fontSize: 18, fontWeight: '600', marginTop: 28, marginBottom: 12 },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { fontSize: 12, fontWeight: '700' },
  stepLabel: { fontSize: 14, fontWeight: '600' },
  configNote: { fontSize: 12, marginTop: 12 },
});
