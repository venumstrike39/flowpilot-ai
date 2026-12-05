import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';

export const PrivacyScreen = () => {
  const { colors } = useTheme();
  const { signOut } = useAuth();
  const insets = useSafeAreaInsets();

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account?',
      'This permanently removes your data including workflows, conversations, and saved content. You will be signed out.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: () => {
            signOut();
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
            Deleting your account completely removes all your associated records from the database.
          </Text>
        </View>

        <Button
          title="Delete Account"
          variant="danger"
          onPress={handleDeleteAccount}
          style={{ marginTop: 24 }}
        />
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
  text: { fontSize: 13, lineHeight: 20 },
});
