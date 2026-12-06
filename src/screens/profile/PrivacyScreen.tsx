import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Toast, useToast } from '../../components/common/Toast';
import { deleteOwnAccount } from '../../lib/supabase';

export const PrivacyScreen = () => {
  const { colors } = useTheme();
  const { signOut } = useAuth();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account?',
      'This permanently removes your data including workflows, conversations, and saved content. You will be signed out.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteOwnAccount();
              await signOut();
              navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
            } catch (err: any) {
              showToast(err?.message || 'Could not delete account.');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Privacy" showBack />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}>
          <Text style={[styles.text, { color: colors.secondary }]}>
            Your data is protected by Supabase Row-Level Security (RLS). Only you can view or modify your workflows, conversations, and generated content.
          </Text>
          <Text style={[styles.text, { color: colors.secondary, marginTop: 12 }]}>
            Deleting your account permanently removes all your associated records from the database.
          </Text>
        </View>

        <Button
          title={deleting ? 'Deleting Account...' : 'Delete Account'}
          variant="danger"
          loading={deleting}
          onPress={handleDeleteAccount}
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
  card: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
  },
  text: { fontSize: 13, lineHeight: 20 },
});
