import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Header } from '../../components/common/Header';

export const HelpScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Help & Support" showBack />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}>
          <Text style={[styles.title, { color: colors.ink }]}>Need help?</Text>
          <Text style={[styles.text, { color: colors.secondary }]}>
            Have questions about FlowPilot AI workflows, AI prompts, or account setup?
          </Text>
          <Text style={[styles.text, { color: colors.secondary, marginTop: 8 }]}>
            Contact support at: support@flowpilot.ai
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
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
  },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 6 },
  text: { fontSize: 13, lineHeight: 20 },
});
