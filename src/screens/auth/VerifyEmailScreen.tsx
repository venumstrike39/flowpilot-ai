import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/common/Button';
import { Toast, useToast } from '../../components/common/Toast';
import { supabase, mapSupabaseUser, resendVerificationEmail } from '../../lib/supabase';

type Route = RouteProp<AuthStackParamList, 'VerifyEmail'>;

export const VerifyEmailScreen = () => {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const navigation = useNavigation<any>();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const email = route.params?.email || '';
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleCheckVerified = async () => {
    setChecking(true);
    try {
      const { data, error } = await supabase.auth.refreshSession();
      if (!error && data.session?.user?.email_confirmed_at) {
        signIn(mapSupabaseUser(data.session.user));
        navigation.replace('MainTabs');
        return;
      }
      showToast('Email not verified yet. Please click the link in your inbox.');
    } catch {
      showToast('Please open the verification link in your email first.');
    } finally {
      setChecking(false);
    }
  };

  const handleResend = async () => {
    if (!email || cooldown > 0) return;
    setResending(true);
    try {
      await resendVerificationEmail(email);
      setCooldown(30);
      showToast('Verification email resent!');
    } catch (err: any) {
      showToast(err?.message || 'Could not resend verification email.');
    } finally {
      setResending(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.card }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </TouchableOpacity>

        <Text style={[styles.title, { color: colors.ink }]}>Verify your email</Text>
        <Text style={[styles.body, { color: colors.secondary }]}>
          We sent a verification link to{' '}
          <Text style={{ fontWeight: '700', color: colors.ink }}>{email || 'your email'}</Text>.
          {' '}Open it, then come back and tap the button below.
        </Text>

        <Button
          title="I've verified, continue"
          onPress={handleCheckVerified}
          loading={checking}
        />
        <Button
          title={cooldown > 0 ? `Resend email (${cooldown}s)` : 'Resend email'}
          variant="secondary"
          disabled={cooldown > 0 || resending}
          loading={resending}
          onPress={handleResend}
          style={{ marginTop: 12 }}
        />
        <TouchableOpacity style={styles.backLink} onPress={() => navigation.navigate('Login')}>
          <Text style={[styles.backText, { color: colors.secondary }]}>Back to login</Text>
        </TouchableOpacity>
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 48 },
  backBtn: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 28, fontWeight: '700', marginTop: 24 },
  body: { fontSize: 15, lineHeight: 23, marginTop: 8 },
  backLink: { alignItems: 'center', marginTop: 12, paddingVertical: 8 },
  backText: { fontSize: 14 },
});
