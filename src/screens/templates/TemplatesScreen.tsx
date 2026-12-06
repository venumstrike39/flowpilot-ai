import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Toast, useToast } from '../../components/common/Toast';
import { createWorkflow } from '../../lib/db';

type Nav = StackNavigationProp<RootStackParamList>;

const TEMPLATES = [
  { id: '0', name: 'Daily Caption Writer', desc: 'Generate a caption each day and save it.', category: 'Content Creation', steps: 3 },
  { id: '1', name: 'Study Summary', desc: 'Summarize notes into key points.', category: 'Study', steps: 2 },
  { id: '2', name: 'Blog Outline Builder', desc: 'Turn a topic into an outline.', category: 'AI Writing', steps: 3 },
  { id: '3', name: 'Task Digest', desc: 'Create an internal activity record from a prompt.', category: 'Productivity', steps: 2 },
];

const CATEGORIES = ['All', 'Content Creation', 'Productivity', 'AI Writing', 'Study', 'General'];

export const TemplatesScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const [cat, setCat] = useState('All');

  const filtered = TEMPLATES.filter(t => cat === 'All' || t.category === cat);

  const handleUseTemplate = async (item: typeof TEMPLATES[0]) => {
    try {
      const steps = [
        { type: 'gen' as const, label: 'Generate AI content', description: 'Uses the AI provider to write text' },
        { type: 'save' as const, label: 'Save generated content', description: 'Stores the result in your library' },
        { type: 'act' as const, label: 'Create activity record', description: 'Adds an internal activity entry' },
      ].slice(0, item.steps);

      await createWorkflow(`${item.name} (copy)`, item.desc, 'Manual trigger', steps);
      showToast('Copied to your workflows as a draft.');
    } catch (err: any) {
      showToast(err?.message || 'Could not copy template.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={[styles.title, { color: colors.ink }]}>Templates</Text>
      </View>

      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={c => c}
        showsHorizontalScrollIndicator={false}
        style={{ maxHeight: 50 }}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingVertical: 4 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.chip,
              { backgroundColor: cat === item ? colors.primary : colors.card, borderColor: colors.line },
            ]}
            onPress={() => setCat(item)}
          >
            <Text style={[styles.chipText, { color: cat === item ? '#fff' : colors.secondary }]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={t => t.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 100, gap: 12 }}
        renderItem={({ item }) => (
          <Card>
            <TouchableOpacity onPress={() => navigation.navigate('TemplateDetail', { id: item.id })}>
              <Text style={[styles.tplName, { color: colors.ink }]}>{item.name}</Text>
            </TouchableOpacity>
            <Text style={[styles.tplDesc, { color: colors.secondary }]}>{item.desc}</Text>
            <View style={styles.tplMeta}>
              <Badge status="draft" />
              <Text style={[styles.tplSteps, { color: colors.secondary }]}>{item.steps} steps</Text>
            </View>
            <TouchableOpacity
              style={[styles.useBtn, { backgroundColor: colors.el, borderColor: colors.line }]}
              onPress={() => handleUseTemplate(item)}
            >
              <Text style={[styles.useBtnText, { color: colors.ink }]}>Use Template</Text>
            </TouchableOpacity>
          </Card>
        )}
      />
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, marginBottom: 8 },
  title: { fontSize: 26, fontWeight: '700' },
  chip: { height: 36, borderRadius: 18, paddingHorizontal: 14, justifyContent: 'center', borderWidth: 1 },
  chipText: { fontSize: 13 },
  tplName: { fontSize: 16, fontWeight: '600' },
  tplDesc: { fontSize: 13, marginTop: 4 },
  tplMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  tplSteps: { fontSize: 12 },
  useBtn: { marginTop: 12, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  useBtnText: { fontSize: 14, fontWeight: '600' },
});
