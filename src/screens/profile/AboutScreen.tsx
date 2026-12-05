import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Header } from '../../components/common/Header';

export const AboutScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="About FlowPilot AI" showBack />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Ionicons name="git-branch" size={32} color="#fff" />
          </View>
          <Text style={[styles.title, { color: colors.ink }]}>FlowPilot AI</Text>
          <Text style={[styles.tagline, { color: colors.secondary }]}>
            Automate Smarter. Work Faster.
          </Text>
          <Text style={[styles.version, { color: colors.muted }]}>
            Version 1.0.0 — Production Ready
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line, marginTop: 12 }]}>
          <Text style={[styles.subTitle, { color: colors.ink }]}>About the Platform</Text>
          <Text style={[styles.desc, { color: colors.secondary }]}>
            FlowPilot AI empowers creators, developers, and businesses to build powerful AI automated workflows, generate top-tier social media content, and chat with cutting-edge AI models directly on mobile.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  card: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
    alignItems: 'center',
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 22, fontWeight: '700' },
  tagline: { fontSize: 13, marginTop: 4 },
  version: { fontSize: 12, marginTop: 8 },
  subTitle: { fontSize: 15, fontWeight: '600', alignSelf: 'flex-start', marginBottom: 8 },
  desc: { fontSize: 13, lineHeight: 20, alignSelf: 'flex-start' },
});
