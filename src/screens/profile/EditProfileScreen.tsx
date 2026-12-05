import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Header } from '../../components/common/Header';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Toast, useToast } from '../../components/common/Toast';

export const EditProfileScreen = () => {
  const { colors } = useTheme();
  const { user, signIn } = useAuth();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    if (name.trim().length < 2) {
      showToast('Name must be at least 2 characters.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      if (user) {
        signIn({ ...user, name: name.trim() });
      }
      setLoading(false);
      showToast('Profile saved successfully.');
    }, 400);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Account Information" showBack />

        <Input
          label="Full name"
          placeholder="Your Name"
          value={name}
          onChangeText={setName}
        />

        <Text style={[styles.label, { color: colors.ink }]}>Email / Identifier</Text>
        <View style={[styles.staticCard, { backgroundColor: colors.card, borderColor: colors.line }]}>
          <Text style={[styles.staticText, { color: colors.ink }]}>
            {user?.email || user?.phone || 'you@example.com'}
          </Text>
        </View>

        <Button title="Save" onPress={handleSave} loading={loading} style={{ marginTop: 24 }} />
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', marginTop: 16, marginBottom: 8 },
  staticCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  staticText: { fontSize: 15 },
});
