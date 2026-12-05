import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { Header } from '../../components/common/Header';
import { ThemeMode } from '../../types';

export const AppearanceScreen = () => {
  const { colors, theme, setTheme } = useTheme();
  const insets = useSafeAreaInsets();

  const themes: { key: ThemeMode; label: string }[] = [
    { key: 'dark', label: 'Dark' },
    { key: 'light', label: 'Light' },
    { key: 'system', label: 'System' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <View style={styles.content}>
        <Header title="Appearance" showBack />

        <Text style={[styles.label, { color: colors.ink }]}>Theme</Text>
        <View style={styles.segment}>
          {themes.map(t => {
            const active = theme === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                style={[
                  styles.segBtn,
                  {
                    backgroundColor: active ? colors.primary : colors.bg2,
                    borderColor: active ? colors.primary : colors.line,
                  },
                ]}
                onPress={() => setTheme(t.key)}
              >
                <Text style={[styles.segText, { color: active ? '#fff' : colors.ink }]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20 },
  label: { fontSize: 13, fontWeight: '600', marginTop: 24, marginBottom: 12 },
  segment: { flexDirection: 'row', gap: 10 },
  segBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: { fontSize: 14, fontWeight: '600' },
});
