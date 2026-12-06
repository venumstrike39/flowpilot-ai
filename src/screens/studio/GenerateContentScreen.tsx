import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Header } from '../../components/common/Header';
import { Toast, useToast } from '../../components/common/Toast';
import { generateAIContent } from '../../lib/ai';
import { saveGeneratedContent, incrementUsage } from '../../lib/db';

type Route = RouteProp<RootStackParamList, 'GenerateContent'>;

const FEATURES = [
  'Social Media Caption', 'Video Script', 'Video Title',
  'Video Description', 'Hashtag Generator', 'Content Ideas',
];
const PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'LinkedIn', 'General'];
const TONES = ['Professional', 'Friendly', 'Educational', 'Promotional', 'Creative'];
const LANGUAGES = ['English', 'Urdu', 'Roman Urdu'];
const LENGTHS = ['Short', 'Medium', 'Long'];

const Chips = ({
  options, selected, onSelect, colors,
}: { options: string[]; selected: string; onSelect: (v: string) => void; colors: any }) => (
  <View style={styles.chips}>
    {options.map(o => (
      <TouchableOpacity
        key={o}
        style={[
          styles.chip,
          {
            backgroundColor: selected === o ? colors.primary : colors.bg2,
            borderColor: selected === o ? colors.primary : colors.line,
          },
        ]}
        onPress={() => onSelect(o)}
      >
        <Text style={[styles.chipText, { color: selected === o ? '#fff' : colors.secondary }]}>{o}</Text>
      </TouchableOpacity>
    ))}
  </View>
);

export const GenerateContentScreen = () => {
  const { colors } = useTheme();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const fi = route.params?.featureIndex ?? 0;
  const currentFeature = FEATURES[fi];

  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('General');
  const [tone, setTone] = useState('Friendly');
  const [language, setLanguage] = useState('English');
  const [length, setLength] = useState('Short');
  const [keywords, setKeywords] = useState('');
  const [topicError, setTopicError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const handleGenerate = async () => {
    if (topic.trim().length < 3) {
      setTopicError('Enter a topic (at least 3 characters).');
      return;
    }
    setTopicError('');
    setLoading(true);
    try {
      const generated = await generateAIContent({
        feature: currentFeature,
        topic: topic.trim(),
        platform,
        tone,
        language,
        length,
        keywords: keywords.trim(),
      });
      setResult(generated);
      setIsEditing(false);
      await incrementUsage('ai_requests');
      showToast('Content generated successfully!');
    } catch {
      showToast('Failed to generate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setTopic('');
    setKeywords('');
    setTopicError('');
    setResult('');
    setIsEditing(false);
    setPlatform('General');
    setTone('Friendly');
    setLanguage('English');
    setLength('Short');
  };

  const handleCopy = async () => {
    if (!result) return;
    await Clipboard.setStringAsync(result);
    showToast('Copied to clipboard!');
  };

  const handleSave = async () => {
    if (!result || saving) return;
    setSaving(true);
    try {
      await saveGeneratedContent({
        featureType: currentFeature,
        topic: topic.trim(),
        platform,
        tone,
        language,
        length,
        keywords: keywords.trim(),
        content: result,
      });
      showToast('Saved to your Supabase library!');
    } catch (err: any) {
      showToast(err?.message || 'Could not save content.');
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    if (!result) return;
    try {
      await Share.share({ message: result });
    } catch {}
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Header title={currentFeature} showBack />

        <Input
          label="Topic or subject"
          placeholder="What is it about?"
          value={topic}
          onChangeText={setTopic}
          error={topicError}
        />

        <Text style={[styles.label, { color: colors.ink }]}>Platform</Text>
        <Chips options={PLATFORMS} selected={platform} onSelect={setPlatform} colors={colors} />

        <Text style={[styles.label, { color: colors.ink }]}>Tone</Text>
        <Chips options={TONES} selected={tone} onSelect={setTone} colors={colors} />

        <Text style={[styles.label, { color: colors.ink }]}>Language</Text>
        <Chips options={LANGUAGES} selected={language} onSelect={setLanguage} colors={colors} />

        <Text style={[styles.label, { color: colors.ink }]}>Desired length</Text>
        <Chips options={LENGTHS} selected={length} onSelect={setLength} colors={colors} />

        <Input
          label="Keywords (optional)"
          placeholder="e.g. study, focus, ai"
          value={keywords}
          onChangeText={setKeywords}
        />

        <Button title={loading ? 'Generating AI Content...' : 'Generate'} onPress={handleGenerate} loading={loading} />
        <Button title="Clear" variant="secondary" onPress={handleClear} style={{ marginTop: 12 }} />

        {result ? (
          <View style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.line }]}>
            <View style={styles.resultHeader}>
              <View style={styles.resultBadge}>
                <Ionicons name="sparkles" size={16} color={colors.cyan} />
                <Text style={[styles.resultBadgeText, { color: colors.cyan }]}>AI Output</Text>
              </View>
              <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
                <Text style={[styles.editText, { color: colors.primary }]}>
                  {isEditing ? 'Done' : 'Edit'}
                </Text>
              </TouchableOpacity>
            </View>

            {isEditing ? (
              <TextInput
                style={[styles.resultInput, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.bg2 }]}
                value={result}
                onChangeText={setResult}
                multiline
              />
            ) : (
              <Text style={[styles.resultBody, { color: colors.ink }]}>{result}</Text>
            )}

            <View style={[styles.actionBar, { borderTopColor: colors.line }]}>
              <TouchableOpacity style={styles.actBtn} onPress={handleCopy}>
                <Ionicons name="copy-outline" size={18} color={colors.secondary} />
                <Text style={[styles.actBtnText, { color: colors.secondary }]}>Copy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actBtn} onPress={handleSave} disabled={saving}>
                <Ionicons name="bookmark-outline" size={18} color={colors.secondary} />
                <Text style={[styles.actBtnText, { color: colors.secondary }]}>
                  {saving ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actBtn} onPress={handleGenerate}>
                <Ionicons name="refresh-outline" size={18} color={colors.secondary} />
                <Text style={[styles.actBtnText, { color: colors.secondary }]}>Regenerate</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actBtn} onPress={handleShare}>
                <Ionicons name="share-outline" size={18} color={colors.secondary} />
                <Text style={[styles.actBtnText, { color: colors.secondary }]}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 64 },
  label: { fontSize: 13, fontWeight: '600', marginTop: 16, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  chipText: { fontSize: 13 },
  resultCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginTop: 24,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resultBadgeText: { fontSize: 13, fontWeight: '700' },
  editText: { fontSize: 14, fontWeight: '600' },
  resultBody: { fontSize: 14, lineHeight: 22 },
  resultInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    minHeight: 120,
    lineHeight: 20,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  actBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  actBtnText: { fontSize: 13, fontWeight: '600' },
});
