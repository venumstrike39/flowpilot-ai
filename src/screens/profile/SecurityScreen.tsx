import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Toast, useToast } from '../../components/common/Toast';
import { resetUserPassword } from '../../lib/supabase';

export const SecurityScreen = () => {
  const { colors } = useTheme();
  const { user, signOut } = useAuth();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();
  const [sending, setSending] = useState(false);

  const handleResetPassword = async () => {
    if (!user?.email) {
      showToast('Password reset is only available for email accounts.');
      return;
    }
    setSending(true);
    try {
      await resetUserPassword(user.email);
      showToast('Password reset link sent to your email.');
    } catch (err: any) {
      showToast(err?.message || 'Could not send reset email.');
    } finally {
      setSending(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out?',
      'You will return to the login screen.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title="Security" showBack />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}>
          <Text style={[styles.sub, { color: colors.secondary }]}>Account email / identifier</Text>
          <Text style={[styles.val, { color: colors.ink }]}>
            {user?.email || user?.phone || 'Signed in'}
          </Text>
        </View>

        <Button
          title="Send password reset email"
          variant="secondary"
          onPress={handleResetPassword}
          loading={sending}
          style={{ marginTop: 16 }}
        />

        <Button
          title="Sign out"
          variant="secondary"
          onPress={handleSignOut}
          style={{ marginTop: 12 }}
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
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
  },
  sub: { fontSize: 12 },
  val: { fontSize: 16, fontWeight: '600', marginTop: 4 },
});
